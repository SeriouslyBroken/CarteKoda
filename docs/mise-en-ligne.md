# Mettre le site en ligne avec sa base de données

Ce guide relie le site à Supabase (PB-08 à PB-12, PB-19) puis le publie sur Netlify (PB-13).
Compter environ 20 minutes la première fois.

## 1. Créer la base Supabase

1. Créer un compte sur https://supabase.com, puis un projet (région : Europe, par exemple Paris ou Francfort).
2. Dans **SQL Editor > New query**, coller tout le contenu de `supabase/schema.sql`, puis cliquer sur **Run**.
   La base démarre vide : les collectes sont publiées par les organisateurs depuis le site.

## 2. Créer les comptes organisateurs (PB-19)

1. **Authentication > Sign In / Providers > Email** : décocher **Allow new users to sign up**.
   Seule l'association crée les comptes.
2. **Authentication > Users > Add user > Create new user** : saisir l'e-mail et un mot de passe
   pour chaque organisateur (par exemple Marc), en cochant **Auto Confirm User**.
3. Copier l'identifiant (UID) de l'utilisateur créé, puis dans **SQL Editor** :

   ```sql
   insert into public.organisateurs (user_id, nom)
   values ('UID-copié-ici', 'Marc');
   ```

   Sans cette ligne, le compte peut se connecter mais n'a pas accès à l'espace organisateur.

## 3. Relier le site à Supabase

Dans **Project Settings > API**, copier **Project URL** et la clé **anon public**, puis les coller dans `js/config.js` :

```js
window.KODA_CONFIG = {
  supabaseUrl: "https://xxxxxxxx.supabase.co",
  supabaseAnonKey: "eyJ..."
};
```

La clé « anon » peut être publique : ce sont les règles d'accès de `schema.sql` qui protègent les données
(les e-mails des inscrits ne sont lisibles que par les organisateurs). **Ne jamais mettre la clé `service_role` dans le site.**

Vérifier en local (`python -m http.server 8000`) : le bandeau « Mode démonstration » ne doit plus s'afficher.

## 4. Publier sur Netlify (PB-13)

1. Pousser le dépôt sur GitHub.
2. Sur https://app.netlify.com : **Add new site > Import an existing project > GitHub**, choisir le dépôt `CarteKoda`.
3. Laisser la commande de build vide et le dossier de publication à `.` (le fichier `netlify.toml` s'en charge).
4. Cliquer sur **Deploy**. Netlify donne une URL du type `https://carte-koda.netlify.app` : c'est l'URL de démonstration.

Chaque `git push` sur `main` redéploie automatiquement le site.

Vercel fonctionne aussi : **Add New > Project**, importer le dépôt, preset **Other**, sans commande de build.

## Ce qui reste hors de ce lot

- Pas d'e-mail de confirmation d'inscription (demandé au TD2) : à faire avec une Edge Function Supabase et un service d'envoi d'e-mails.
- Pas de protection contre l'envoi massif de faux signalements (captcha ou limite par adresse IP).
- L'historique du carnet de bord (avant le site) reste saisi à la main dans `js/data.js` ; les ramassages déclarés et validés depuis le site (PB-15) s'y ajoutent automatiquement.
- Les récompenses liées aux points sont des exemples : la liste des commerces partenaires est à fixer avec l'association.
