# Sprint 2 · [date] · [heure de début] → [heure de fin]

## Objectif du sprint
> Qu'un organisateur puisse publier une collecte, qu'un habitant puisse s'y inscrire avec son rôle ou signaler une zone sale, et que tout le monde voie les mêmes informations.

Pour y arriver, il fallait un vrai backend : nous avons retenu **Supabase** (base Postgres, comptes et règles d'accès), comme décidé au TD2, branché sur le front existant en JavaScript.

## Sprint backlog
Vélocité constatée au sprint 1 : 7 points (2 points par développeur prévus).

| ID | Élément | Points (TD1) | Responsable | Statut |
|---|---|---|---|---|
| — | Backend Supabase : tables, règles d'accès, couche d'accès aux données (`js/api.js`) | [à estimer] | [à compléter] | Terminé |
| PB-08 | Signaler une zone sale sur la carte | 8 | [à compléter] | Terminé |
| PB-09 | Voir sur la carte les zones signalées par les habitants | 5 | [à compléter] | Terminé |
| PB-10 | Créer et publier une collecte (date, lieu, horaire, places, rôles) | 8 | [à compléter] | Terminé |
| PB-11 | Consulter la liste des collectes à venir | 3 | [à compléter] | Terminé |
| PB-12 | S'inscrire à une collecte en choisissant son rôle | 3 | [à compléter] | Terminé |
| PB-19 | Accès organisateur (connexion par e-mail et mot de passe) | 8 | [à compléter] | Terminé |
| PB-14 | Liste des inscrits et de leurs rôles | 2 | [à compléter] | Terminé (ajouté en cours de sprint) |
| PB-13 | Mettre le site en ligne (URL de démonstration) | 8 | [à compléter] | En cours : configuration prête, projet Supabase et site Netlify à créer |

**Réalisé : [à compléter] points sur [à compléter].**

> ⚠️ À discuter : ce backlog représente 45 points d'après les estimations du TD1, soit bien plus que notre vélocité de 7. Soit les estimations du TD1 étaient trop hautes, soit ce périmètre couvre plusieurs sprints. À recalibrer pour le sprint 3.

Retouches faites pendant le sprint :
- PB-06 : la légende de la carte reprend les vraies formes et couleurs des repères (les emojis induisaient en erreur).
- PB-03 : les collectes et signalements fictifs, placés en mer, ont été retirés. La base démarre vide.
- Les textes saisis par les visiteurs sont échappés à l'affichage, pour qu'aucun code ne puisse être injecté dans le site.

## Incrément livré
- **Carte (PB-08, PB-09)** : un habitant clique sur le littoral, décrit les déchets et envoie. Le signalement apparaît pour tout le monde. Les points hors de la rade sont refusés.
- **Calendrier (PB-11, PB-12)** : liste des collectes à venir et inscription avec choix du rôle. Les places sont contrôlées côté serveur : deux personnes ne peuvent pas prendre la dernière place, et une même adresse e-mail ne peut pas s'inscrire deux fois.
- **Espace organisateur (PB-19, PB-10, PB-14)** : connexion par e-mail et mot de passe, publication d'une collecte avec le lieu choisi sur une carte, liste des inscrits par collecte.
- **Sécurité** : les e-mails des inscrits et le nom des personnes qui signalent ne sont lisibles que par les organisateurs. Seuls les comptes de la table `organisateurs` peuvent publier.
- **Tests** : 24 tests des règles d'accès sur un moteur Postgres. Parcours complet testé dans le navigateur, en mode démonstration.
- **Limite** : tant que le projet Supabase n'est pas créé, le site tourne en mode démonstration (données gardées dans le navigateur de chacun). Voir [docs/mise-en-ligne.md](../../mise-en-ligne.md).
- Fichiers : `supabase/schema.sql`, `js/api.js`, `js/config.js`, `js/carte.js`, `js/calendrier.js`, `js/index.js`, `carte.html`, `calendrier.html`, `css/style.css`, `netlify.toml`.

## Sprint review (revue croisée avec l'équipe jumelle)
*À compléter après la revue.*

**Démonstration ([durée]) :** [qui présente, sur quel support, quel parcours]

Parcours proposé : Marc publie une collecte → Jeannine la trouve sur la carte et s'y inscrit comme ramasseuse → Alexis signale une zone sale → Marc voit l'inscription de Jeannine dans l'espace organisateur.

**Retours de l'équipe jumelle**

| Type | Retour | Suite donnée |
|---|---|---|
| 👍 Positif | | |
| ❓ Question | | |
| ⚠️ À améliorer | | |
| 💡 Idée | | |

**Décision du PO (Célian) :** [incrément accepté ou non, objectif atteint ou non]

## Sprint rétrospective
*À compléter après la rétrospective.*

**Suivi des actions du sprint 1**

| # | Action | Résultat |
|---|---|---|
| Action 1 | Un commit par élément du backlog (« PB-xx : … ») | [à compléter] (historique : `026b3a4` PB-08/09, `19d6a0e` PB-10/11/12/19, `f99959d` PB-04, `34651e9` PB-13, `7fdc814` PB-06, `003fabe` PB-03) |
| Action 2 | Point de 2 minutes avec le PO à mi-sprint | [à compléter] |

Format utilisé : [à compléter]

**Ce qui a marché**
- [à compléter]

**Ce qui a coincé**
- [à compléter]

**Actions pour le sprint 3**

| # | Action | Responsable | Comment on vérifie |
|---|---|---|---|
| Action 1 | | | |
| Action 2 | | | |

## Captures de l'incrément
*Prises en mode démonstration, avec une collecte et un signalement saisis pour l'exemple.*

**Carte : une collecte publiée et une zone sale signalée au Moulin Blanc**
![Carte avec une collecte et un signalement](increment-carte.jpg)

**Calendrier : confirmation d'inscription (ACC-6)**
![Confirmation d'inscription](increment-inscription.jpg)

**Espace organisateur : publier une collecte (PB-10)**
![Formulaire de publication d'une collecte](increment-publier-collecte.jpg)

**Espace organisateur : inscrits par collecte (PB-14)**
![Liste des inscrits](increment-inscrits.jpg)

**Démo en ligne :** [URL Netlify, à ajouter quand PB-13 sera terminé]
