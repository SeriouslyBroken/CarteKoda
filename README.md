# Zéro Déchets en Rade de Brest — Site KODA

Site vitrine et participatif de l'association de ramassage des déchets marins
en rade de Brest (Plouzané → Plougastel-Daoulas).

Projet réalisé par l'équipe **KODA** dans le cadre du M2 Gestion de projet.

## Stack

- HTML5 / CSS3 / JavaScript vanilla (pas de build)
- [Leaflet.js](https://leafletjs.com/) + OpenStreetMap pour la carte
- [Supabase](https://supabase.com) (Postgres + authentification) pour les collectes, les inscriptions,
  les signalements et l'espace organisateur : schéma et règles d'accès dans `supabase/schema.sql`
- Sans configuration Supabase, le site tourne en **mode démonstration** : ce qui est saisi reste dans le navigateur
- Idées et demandes d'adhésion encore conservées en `localStorage`
- En ligne (PB-13) : GitHub Pages, https://seriouslybroken.github.io/CarteKoda/ (mis à jour à chaque commit sur `main`).
  Netlify (`netlify.toml`) ou Vercel restent possibles : voir [docs/mise-en-ligne.md](docs/mise-en-ligne.md)

## Pages

| Page | Fichier | Contenu |
|---|---|---|
| Accueil | `index.html` | Statistiques (PB-04), compteur public de déchets mis à jour par les bilans validés (PB-16), aperçu collectes et signalements |
| Carte | `carte.html` | Carte interactive (PB-06), collectes (PB-07), signalements (PB-08/09) |
| Calendrier | `calendrier.html` | Liste des collectes (PB-11), inscription avec rôle (PB-12), espace organisateur : connexion (PB-19), publication d'une collecte (PB-10), inscrits (PB-14), marée mise en avant (PB-17), déclaration d'un ramassage validée par un organisateur et points (PB-15) |
| Association | `asso.html` | Présentation (PB-05), sensibilisation (PB-18), adhésion (PB-25), dons (PB-26/27) |
| Forum | `forum.html` | FAQ (PB-21), boîte à idées (PB-22) |

## Accessibilité (ACC-1 à ACC-6)

- Texte ≥ 18 px, fort contraste (`css/style.css`)
- Boutons larges avec texte explicite
- Menu identique sur toutes les pages, injecté par `js/menu.js` (ACC-5)
- Message de confirmation après chaque action (ACC-6)
- Vocabulaire simple, formulaires courts

## Lancer le site en local

```bash
# avec Python
python -m http.server 8000

# ou avec Node
npx serve .
```

Puis ouvrir http://localhost:8000

## Structure

```
CarteKoda/
├── index.html          # Accueil
├── carte.html          # Carte interactive
├── calendrier.html     # Calendrier + inscriptions
├── asso.html           # Association + dons
├── forum.html          # FAQ + boîte à idées
├── css/
│   └── style.css       # Charte accessible
├── js/
│   ├── config.js       # Adresse et clé publique Supabase (vide = mode démonstration)
│   ├── api.js          # Accès aux données : Supabase ou mode démonstration
│   ├── data.js         # Données fictives (collectes, signalements, stats, FAQ)
│   ├── menu.js         # Menu + pied de page communs
│   ├── index.js        # Logique page accueil
│   ├── carte.js        # Logique carte Leaflet
│   ├── calendrier.js   # Logique calendrier + inscriptions
│   ├── forum.js        # Logique FAQ + idées
│   └── asso.js         # Logique association + dons
├── supabase/
│   └── schema.sql      # Tables, fonctions et règles d'accès (RLS)
├── docs/mise-en-ligne.md  # Brancher Supabase et publier le site
├── netlify.toml        # Configuration Netlify
└── assets/             # Images à venir
```

## Équipe

- **Célian** — Product Owner
- **Cécilia** — Scrum Master
- **Xavier, Baudouin, Hugo, Tom** — Développeurs
