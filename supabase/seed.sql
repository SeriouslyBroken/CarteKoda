-- ============================================================
-- Données de démonstration (reprises de js/data.js, PB-03)
-- À exécuter après schema.sql. Ces données sont fictives :
-- à supprimer quand l'association saisira ses vraies collectes.
-- ============================================================

do $$
declare
  v_id bigint;
  v_role_id bigint;
  c jsonb;
  r jsonb;
  n integer;
  ordre integer;
begin
  for c in select * from jsonb_array_elements('[
    {"titre": "Nettoyage de la plage de la Balizen", "date": "2027-01-16", "debut": "09:00", "fin": "12:00",
     "lieu": "Plage de la Balizen — Plouzané", "lat": 48.3624, "lng": -4.5182,
     "maree": "Marée haute à 10h14 — arrivée conseillée : 8h30",
     "materiel": "Gants, sacs, pinces et fourches fournis par l''association",
     "roles": [["Chef ou cheffe de groupe", 2, 1], ["Ramasseur ou ramasseuse", 10, 7], ["Aide après la collecte", 3, 1]]},
    {"titre": "Collecte à la pointe de Trébabu", "date": "2027-01-30", "debut": "14:00", "fin": "17:00",
     "lieu": "Pointe de Trébabu — Plouzané", "lat": 48.3678, "lng": -4.5021,
     "maree": "Marée basse à 15h02 — passage facile à marée descendante",
     "materiel": "Gants, sacs et gilets fournis par l''association",
     "roles": [["Chef ou cheffe de groupe", 2, 2], ["Ramasseur ou ramasseuse", 8, 8], ["Aide après la collecte", 2, 2]]},
    {"titre": "Anse de Kervilahouen", "date": "2027-02-06", "debut": "09:30", "fin": "12:30",
     "lieu": "Anse de Kervilahouen — Plougastel-Daoulas", "lat": 48.3751, "lng": -4.4235,
     "maree": "Marée haute à 11h47 — prévoir l''arrivée avant la pleine mer",
     "materiel": "Gants et sacs fournis — point de rendez-vous : parking de l''anse",
     "roles": [["Chef ou cheffe de groupe", 1, 0], ["Ramasseur ou ramasseuse", 7, 3], ["Aide après la collecte", 2, 1]]},
    {"titre": "Bords du port de Plouzané", "date": "2027-02-20", "debut": "10:00", "fin": "13:00",
     "lieu": "Quai du port — Plouzané", "lat": 48.3589, "lng": -4.5298,
     "maree": "Marée basse à 9h58 — attention aux zones rocheuses",
     "materiel": "Gants, sacs et seaux fournis par l''association",
     "roles": [["Chef ou cheffe de groupe", 1, 1], ["Ramasseur ou ramasseuse", 5, 3], ["Aide après la collecte", 2, 1]]},
    {"titre": "Grande collecte du début de printemps", "date": "2027-03-13", "debut": "09:00", "fin": "13:00",
     "lieu": "Plage de la Balizen — Plouzané", "lat": 48.3624, "lng": -4.5182,
     "maree": "Marée haute à 10h31 — accueil dès 8h30 avec un café",
     "materiel": "Petit-déjeuner offert aux bénévoles — participation ouverte à tous",
     "roles": [["Chef ou cheffe de groupe", 3, 1], ["Ramasseur ou ramasseuse", 18, 8], ["Aide après la collecte", 4, 2]]}
  ]'::jsonb)
  loop
    insert into public.collectes (titre, date, heure_debut, heure_fin, lieu, lat, lng, maree, materiel)
    values (c->>'titre', (c->>'date')::date, (c->>'debut')::time, (c->>'fin')::time, c->>'lieu',
            (c->>'lat')::float8, (c->>'lng')::float8, c->>'maree', c->>'materiel')
    returning id into v_id;

    ordre := 0;
    for r in select * from jsonb_array_elements(c->'roles') loop
      insert into public.roles_collecte (collecte_id, nom, places, inscrits, ordre)
      values (v_id, r->>0, (r->>1)::int, (r->>2)::int, ordre)
      returning id into v_role_id;

      -- Inscrits fictifs, pour que l'espace organisateur montre des noms cohérents avec les compteurs
      for n in 1 .. (r->>2)::int loop
        insert into public.inscriptions (collecte_id, role_id, nom, email)
        values (v_id, v_role_id, 'Bénévole ' || (ordre + 1) || '-' || n,
                'benevole-' || v_id || '-' || (ordre + 1) || '-' || n || '@exemple.org');
      end loop;
      ordre := ordre + 1;
    end loop;
  end loop;
end $$;

insert into public.signalements (lat, lng, description, statut, signale_le) values
  (48.3612, -4.5155, 'Accumulation de plastiques et de filets près de l''anse, côté rochers.', 'à traiter', '2026-12-02'),
  (48.3698, -4.5060, 'Bouteilles et emballages le long du sentier de la pointe.', 'collecte planifiée', '2026-12-05'),
  (48.3745, -4.4188, 'Déchets plastiques sur le sable à marée basse, côté est de l''anse.', 'à traiter', '2026-11-28'),
  (48.3570, -4.5330, 'Ficelles et élastiques près du quai, probablement des déchets de pêche.', 'collecte planifiée', '2026-12-08'),
  (48.3650, -4.4920, 'Zone nettoyée lors de la dernière collecte.', 'traitée', '2026-12-10');
