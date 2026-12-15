-- ============================================================
-- Zéro Déchets en Rade de Brest — schéma Supabase (Postgres)
-- Couvre PB-08 à PB-12 et l'accès organisateur (PB-19).
--
-- À exécuter une fois dans Supabase : SQL Editor > New query > coller > Run.
-- Puis exécuter seed.sql pour charger les données de démonstration.
--
-- Principe de sécurité (RLS) :
--   - les visiteurs (rôle "anon") lisent les collectes et les signalements,
--     créent un signalement, et s'inscrivent via la fonction inscrire() ;
--   - les noms et e-mails des inscrits ne sont lisibles que par les organisateurs ;
--   - seuls les organisateurs (table organisateurs) créent des collectes.
-- ============================================================

-- ---------- Organisateurs (PB-19) ----------
-- Un organisateur est un compte Supabase Auth ajouté dans cette table.
create table if not exists public.organisateurs (
  user_id uuid primary key references auth.users (id) on delete cascade,
  nom     text not null,
  ajoute_le timestamptz not null default now()
);

create or replace function public.est_organisateur()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.organisateurs where user_id = auth.uid());
$$;

-- ---------- Collectes (PB-07, PB-10, PB-11) ----------
create table if not exists public.collectes (
  id          bigint generated always as identity primary key,
  titre       text not null check (char_length(titre) between 3 and 120),
  date        date not null,
  heure_debut time not null,
  heure_fin   time not null,
  lieu        text not null check (char_length(lieu) between 3 and 160),
  lat         double precision not null check (lat between 48.25 and 48.45),
  lng         double precision not null check (lng between -4.65 and -4.25),
  maree       text not null default '' check (char_length(maree) <= 200),
  materiel    text not null default '' check (char_length(materiel) <= 300),
  cree_par    uuid references auth.users (id) default auth.uid(),
  cree_le     timestamptz not null default now(),
  check (heure_fin > heure_debut)
);

-- ---------- Rôles proposés pour une collecte (PB-10, PB-12) ----------
-- "inscrits" est un compteur public, tenu à jour uniquement par inscrire().
create table if not exists public.roles_collecte (
  id          bigint generated always as identity primary key,
  collecte_id bigint not null references public.collectes (id) on delete cascade,
  nom         text not null check (char_length(nom) between 2 and 60),
  places      integer not null check (places between 0 and 200),
  inscrits    integer not null default 0 check (inscrits >= 0),
  ordre       integer not null default 0,
  check (inscrits <= places)
);
create index if not exists roles_collecte_collecte_idx on public.roles_collecte (collecte_id);

-- ---------- Inscriptions (PB-12) : données personnelles ----------
create table if not exists public.inscriptions (
  id          bigint generated always as identity primary key,
  collecte_id bigint not null references public.collectes (id) on delete cascade,
  role_id     bigint not null references public.roles_collecte (id) on delete cascade,
  nom         text not null check (char_length(nom) between 1 and 100),
  email       text not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$' and char_length(email) <= 200),
  message     text not null default '' check (char_length(message) <= 1000),
  inscrit_le  timestamptz not null default now(),
  unique (collecte_id, email)
);
create index if not exists inscriptions_collecte_idx on public.inscriptions (collecte_id);

-- ---------- Signalements de zones sales (PB-08, PB-09) ----------
create table if not exists public.signalements (
  id          bigint generated always as identity primary key,
  lat         double precision not null check (lat between 48.25 and 48.45),
  lng         double precision not null check (lng between -4.65 and -4.25),
  description text not null check (char_length(description) between 3 and 1000),
  nom         text not null default '' check (char_length(nom) <= 100),
  statut      text not null default 'à traiter'
              check (statut in ('à traiter', 'collecte planifiée', 'traitée')),
  signale_le  timestamptz not null default now()
);

-- ============================================================
-- Fonctions appelées par le site
-- ============================================================

-- Inscription (PB-12) : vérifie les places et inscrit en une seule opération,
-- pour éviter que deux personnes prennent la dernière place en même temps.
create or replace function public.inscrire(
  p_collecte_id bigint,
  p_role_id     bigint,
  p_nom         text,
  p_email       text,
  p_message     text default ''
)
returns json
language plpgsql
security definer
set search_path = public
as $$
declare
  v_role     public.roles_collecte%rowtype;
  v_collecte public.collectes%rowtype;
begin
  select * into v_collecte from public.collectes where id = p_collecte_id;
  if not found then
    raise exception 'COLLECTE_INTROUVABLE';
  end if;
  if v_collecte.date < current_date then
    raise exception 'COLLECTE_PASSEE';
  end if;

  select * into v_role from public.roles_collecte
   where id = p_role_id and collecte_id = p_collecte_id
   for update;
  if not found then
    raise exception 'ROLE_INTROUVABLE';
  end if;
  if v_role.inscrits >= v_role.places then
    raise exception 'ROLE_COMPLET';
  end if;

  begin
    insert into public.inscriptions (collecte_id, role_id, nom, email, message)
    values (p_collecte_id, p_role_id, trim(p_nom), lower(trim(p_email)), coalesce(trim(p_message), ''));
  exception when unique_violation then
    raise exception 'DEJA_INSCRIT';
  end;

  update public.roles_collecte set inscrits = inscrits + 1 where id = p_role_id;

  return json_build_object('collecte', v_collecte.titre, 'role', v_role.nom);
end;
$$;

-- Création d'une collecte et de ses rôles (PB-10), réservée aux organisateurs.
-- p_roles : [{"nom": "Ramasseur ou ramasseuse", "places": 10}, ...]
create or replace function public.creer_collecte(
  p_titre       text,
  p_date        date,
  p_heure_debut time,
  p_heure_fin   time,
  p_lieu        text,
  p_lat         double precision,
  p_lng         double precision,
  p_maree       text,
  p_materiel    text,
  p_roles       jsonb
)
returns bigint
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_id   bigint;
  v_role jsonb;
  v_ordre integer := 0;
begin
  if not public.est_organisateur() then
    raise exception 'NON_AUTORISE';
  end if;
  if p_date < current_date then
    raise exception 'DATE_PASSEE';
  end if;
  if jsonb_typeof(p_roles) <> 'array' or jsonb_array_length(p_roles) = 0 then
    raise exception 'ROLES_MANQUANTS';
  end if;

  insert into public.collectes (titre, date, heure_debut, heure_fin, lieu, lat, lng, maree, materiel)
  values (trim(p_titre), p_date, p_heure_debut, p_heure_fin, trim(p_lieu), p_lat, p_lng,
          coalesce(trim(p_maree), ''), coalesce(trim(p_materiel), ''))
  returning id into v_id;

  for v_role in select * from jsonb_array_elements(p_roles) loop
    if (v_role->>'places')::integer > 0 then
      insert into public.roles_collecte (collecte_id, nom, places, ordre)
      values (v_id, v_role->>'nom', (v_role->>'places')::integer, v_ordre);
      v_ordre := v_ordre + 1;
    end if;
  end loop;

  if v_ordre = 0 then
    raise exception 'ROLES_MANQUANTS';
  end if;

  return v_id;
end;
$$;

-- ============================================================
-- Règles d'accès (Row Level Security)
-- ============================================================
alter table public.organisateurs  enable row level security;
alter table public.collectes      enable row level security;
alter table public.roles_collecte enable row level security;
alter table public.inscriptions   enable row level security;
alter table public.signalements   enable row level security;

-- Organisateurs : chacun voit sa propre ligne (pour savoir s'il a accès).
drop policy if exists "organisateur lit sa ligne" on public.organisateurs;
create policy "organisateur lit sa ligne" on public.organisateurs
  for select to authenticated using (user_id = auth.uid());

-- Collectes : lecture publique, écriture organisateurs.
drop policy if exists "collectes lisibles par tous" on public.collectes;
create policy "collectes lisibles par tous" on public.collectes
  for select to anon, authenticated using (true);

drop policy if exists "organisateurs créent des collectes" on public.collectes;
create policy "organisateurs créent des collectes" on public.collectes
  for insert to authenticated with check (public.est_organisateur());

drop policy if exists "organisateurs modifient des collectes" on public.collectes;
create policy "organisateurs modifient des collectes" on public.collectes
  for update to authenticated using (public.est_organisateur()) with check (public.est_organisateur());

drop policy if exists "organisateurs suppriment des collectes" on public.collectes;
create policy "organisateurs suppriment des collectes" on public.collectes
  for delete to authenticated using (public.est_organisateur());

-- Rôles : lecture publique (avec le compteur), création par les organisateurs.
drop policy if exists "roles lisibles par tous" on public.roles_collecte;
create policy "roles lisibles par tous" on public.roles_collecte
  for select to anon, authenticated using (true);

drop policy if exists "organisateurs créent des roles" on public.roles_collecte;
create policy "organisateurs créent des roles" on public.roles_collecte
  for insert to authenticated with check (public.est_organisateur() and inscrits = 0);

-- Inscriptions : aucune lecture publique. Les visiteurs passent par inscrire().
drop policy if exists "organisateurs lisent les inscriptions" on public.inscriptions;
create policy "organisateurs lisent les inscriptions" on public.inscriptions
  for select to authenticated using (public.est_organisateur());

-- Signalements : lecture et création publiques, changement de statut par les organisateurs.
drop policy if exists "signalements lisibles par tous" on public.signalements;
create policy "signalements lisibles par tous" on public.signalements
  for select to anon, authenticated using (true);

drop policy if exists "tout le monde peut signaler" on public.signalements;
create policy "tout le monde peut signaler" on public.signalements
  for insert to anon, authenticated with check (statut = 'à traiter');

drop policy if exists "organisateurs changent le statut" on public.signalements;
create policy "organisateurs changent le statut" on public.signalements
  for update to authenticated using (public.est_organisateur()) with check (public.est_organisateur());

-- ============================================================
-- Droits sur les tables et les fonctions
-- ============================================================
revoke all on public.organisateurs, public.collectes, public.roles_collecte,
              public.inscriptions, public.signalements from anon, authenticated;

grant select on public.organisateurs to authenticated;
grant select on public.collectes, public.roles_collecte to anon, authenticated;
grant insert, update, delete on public.collectes to authenticated;
grant insert on public.roles_collecte to authenticated;
grant select on public.inscriptions to authenticated;

-- Le nom de la personne qui signale n'est pas public : seules ces colonnes sont lisibles.
grant select (id, lat, lng, description, statut, signale_le) on public.signalements to anon, authenticated;
grant insert (lat, lng, description, nom) on public.signalements to anon, authenticated;
grant update (statut) on public.signalements to authenticated;

revoke all on function public.inscrire(bigint, bigint, text, text, text) from public;
grant execute on function public.inscrire(bigint, bigint, text, text, text) to anon, authenticated;

revoke all on function public.creer_collecte(text, date, time, time, text, double precision, double precision, text, text, jsonb) from public;
grant execute on function public.creer_collecte(text, date, time, time, text, double precision, double precision, text, text, jsonb) to authenticated;

revoke all on function public.est_organisateur() from public;
grant execute on function public.est_organisateur() to anon, authenticated;

-- ============================================================
-- Sprint 4 — Bilan des ramassages (PB-15), compteur (PB-16)
-- et points (retour de la revue du sprint 2 : « déclaratif
-- validé par un administrateur » et « points transformés en
-- réductions »).
-- Un bénévole déclare ce qu'il a ramassé ; un organisateur valide.
-- Seules les déclarations validées comptent dans le compteur
-- public et donnent des points (10 points par kilo).
-- ============================================================
create table if not exists public.declarations (
  id           bigint generated always as identity primary key,
  nom          text    not null check (char_length(nom) between 2 and 80),
  email        text    not null check (email ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$'),
  date         date    not null,
  lieu         text    not null check (char_length(lieu) between 3 and 160),
  kg           numeric(6,1) not null check (kg > 0 and kg <= 500),
  types        text[]  not null default '{}',
  statut       text    not null default 'en attente'
               check (statut in ('en attente', 'validée', 'refusée')),
  declare_le   timestamptz not null default now()
);

alter table public.declarations enable row level security;

create policy "organisateurs lisent les déclarations" on public.declarations
  for select to authenticated using (public.est_organisateur());
create policy "organisateurs valident les déclarations" on public.declarations
  for update to authenticated using (public.est_organisateur()) with check (public.est_organisateur());

grant select on public.declarations to authenticated;
grant update (statut) on public.declarations to authenticated;

-- Déclarer : passe par une fonction pour forcer le statut.
-- Un organisateur connecté qui saisit le bilan d'une collecte
-- est validé tout de suite (PB-15).
create or replace function public.declarer(
  p_nom text, p_email text, p_date date, p_lieu text, p_kg numeric, p_types text[]
) returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_statut text := case when public.est_organisateur() then 'validée' else 'en attente' end;
begin
  if p_date > current_date then
    raise exception 'DATE_FUTURE';
  end if;
  insert into public.declarations (nom, email, date, lieu, kg, types, statut)
  values (trim(p_nom), lower(trim(p_email)), p_date, trim(p_lieu), p_kg, coalesce(p_types, '{}'), v_statut);
  return v_statut;
end;
$$;

-- Compteur public : seulement la somme validée, jamais les noms.
create or replace function public.total_declare()
returns numeric
language sql stable security definer set search_path = public
as $$
  select coalesce(sum(kg), 0) from public.declarations where statut = 'validée';
$$;

-- Points d'un bénévole : renvoie seulement des nombres.
create or replace function public.mes_points(p_email text)
returns table (points integer, en_attente integer)
language sql stable security definer set search_path = public
as $$
  select
    coalesce(sum(round(kg * 10)) filter (where statut = 'validée'), 0)::integer,
    coalesce(count(*) filter (where statut = 'en attente'), 0)::integer
  from public.declarations where email = lower(trim(p_email));
$$;

grant execute on function public.declarer(text, text, date, text, numeric, text[]) to anon, authenticated;
grant execute on function public.total_declare() to anon, authenticated;
grant execute on function public.mes_points(text) to anon, authenticated;
