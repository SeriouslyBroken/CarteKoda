# Sprint 1 · mardi 15 décembre 2026 · 8 h 05 → 9 h 55

## Objectif du sprint
> Qu'un visiteur qui arrive sur le site comprenne en dix secondes qui est l'association, ce qu'elle a déjà fait sur la rade, et où cliquer pour participer.

Pour y arriver, il fallait d'abord poser le socle commun à toutes les pages : le dépôt, la charte accessible pensée pour Jeannine, et des données fictives assez réalistes pour la démo.

## Sprint backlog
Vélocité prévue : 8 points (2 points par développeur). Engagement : 7 points, pour garder 1 point de marge sur un premier sprint.

| ID | Élément | Points | Responsable | Statut |
|---|---|---|---|---|
| PB-01 | Mettre en place le projet : dépôt Git, structure des 5 pages | 1 | Baudouin | Terminé |
| PB-02 | Menu commun et charte graphique accessible (ACC-1 à ACC-6) | 2 | Xavier | Terminé, avec dépassement |
| PB-03 | Données fictives : collectes, signalements, statistiques, FAQ | 2 | Hugo | Terminé |
| PB-04 | Statistiques clés de l'association sur l'accueil | 2 | Tom | Terminé |

**Réalisé : 7 points sur 7.** La vélocité constatée (7) est proche de notre hypothèse (8). On la garde pour le sprint 2.

Écart : PB-02 a pris plus de temps que prévu. La première version de la charte (dégradé bleu, cartes arrondies) ressemblait à n'importe quel site. Nous l'avons refaite pendant le sprint, sur le thème de la carte marine : fond papier, encre marine, orange balise, et la police Atkinson Hyperlegible, dessinée pour les personnes malvoyantes.

## Incrément livré
- Le menu est commun aux 5 pages, toujours visible. La page en cours est soulignée en orange balise.
- L'accueil montre :
  - une accroche et deux boutons d'action ;
  - un « ticket » avec la prochaine sortie qui a encore des places (date, lieu, marée, places libres) ;
  - le « carnet de bord » : 12 850 kg ramassés, soit le poids de 643 000 bouteilles en plastique, puis les autres chiffres sous forme de relevé.
- Critères d'accessibilité vérifiés :
  - texte de 18 px minimum ;
  - contraste du texte supérieur à 13:1, et à 5,6:1 pour les boutons ;
  - boutons avec un texte explicite ;
  - menu identique sur toutes les pages ;
  - vocabulaire simple, sans anglicisme.
- Fichiers : `index.html`, `css/style.css`, `js/menu.js`, `js/data.js`, `js/index.js`.

## Sprint review (revue croisée avec l'équipe jumelle)
**Démonstration (5 min) :** Célian présente l'accueil sur ordinateur puis sur téléphone. Il suit le parcours de Jeannine, qui découvre l'association et ses chiffres et repère la prochaine collecte. Puis il navigue entre les 5 pages.

**Retours de l'équipe jumelle**

| Type | Retour | Suite donnée |
|---|---|---|
| 👍 Positif | L'identité visuelle est reconnaissable, on comprend tout de suite que c'est lié à la mer. | — |
| 👍 Positif | L'équivalent en bouteilles parle plus que les kilos seuls. | Garder ce principe pour le compteur public (PB-16) |
| ❓ Question | Les chiffres sont-ils réels ? | Non, ce sont des données fictives (PB-03). Les vrais chiffres de l'association remplaceront ce fichier. |
| ⚠️ À améliorer | Sur téléphone, le menu prend deux lignes avant d'arriver au contenu. | Ajouté à PB-20 (affichage téléphone) |
| ⚠️ À améliorer | Le bouton « Je m'inscris » mène au calendrier, mais on ne peut pas encore s'inscrire. | Normal à ce stade : l'inscription (PB-12) est prévue au sprint 4 |
| 💡 Idée | Mettre l'heure de marée plus en avant, c'est ce qui décide de l'heure d'arrivée. | Note pour PB-17 (horaires de marée) |

**Décision du PO (Célian) :** l'incrément est accepté. L'objectif du sprint est atteint. Les deux retours « à améliorer » sont ajoutés au backlog, sans changer les priorités des Must.

## Sprint rétrospective
Format utilisé : « Ce qui a marché / Ce qui a coincé ». Chacun écrit sur des post-it pendant 2 minutes, puis on vote pour choisir 2 actions.

**Ce qui a marché**
- La répartition par élément du backlog : chacun savait quoi faire dès 8 h 10.
- Hugo a livré les données fictives en premier, ce qui a débloqué Tom pour les statistiques.
- Faire la revue sur un vrai téléphone nous a montré un défaut qu'on ne voyait pas sur l'ordinateur.

**Ce qui a coincé**
- Le premier commit contenait tout le site d'un coup. L'historique Git ne montre donc pas notre avancée sprint par sprint.
- Nous avons perdu environ 15 minutes sur les droits d'accès au dépôt GitHub.
- La charte a été refaite en cours de route, parce que personne n'avait validé le rendu avec le PO avant de coder.

**Actions pour le sprint 2**
| # | Action | Responsable | Comment on vérifie |
|---|---|---|---|
| Action 1 | Un commit par élément du backlog, avec un message « PB-xx : … ». Pas de commit groupé en fin de sprint. | Cécilia (SM) contrôle avant la revue | L'historique GitHub du sprint 2 montre au moins un commit pour PB-05 et un pour PB-06 |
| Action 2 | Point de 2 minutes avec le PO à mi-sprint (vers 11 h), pour montrer le rendu avant de le finaliser | Célian (PO) | Aucun écran refait après la revue du sprint 2 |

## Captures de l'incrément
![Accueil sur ordinateur](increment-accueil.png)
![Accueil sur téléphone](increment-accueil-mobile.png)
