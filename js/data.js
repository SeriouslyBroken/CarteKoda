/* ============================================================
   Données fictives — Association « Zéro Déchets en Rade de Brest »
   PB-03 : jeu de données fictives réalistes (Plouzané → Plougastel-Daoulas)
   ============================================================ */

const ASSOCIATION = {
  nom: "Zéro Déchets en Rade de Brest",
  slogan: "Protéger la rade, ensemble.",
  annees: 25,
  membres: 20,
  histoire:
    "Depuis 25 ans, notre association ramasse les déchets sur le littoral de la rade de Brest, " +
    "de Plouzané à Plougastel-Daoulas. Une vingtaine de bénévoles organise des collectes " +
    "chaque semaine pour rendre nos plages et notre océan plus propres.",
  contact: {
    email: "contact@zerodechets-rade.fr",
    telephone: "02 98 00 00 00",
    adresse: "Mairie de Plouzané, 29220 Plouzané"
  }
};

/* Statistiques clés affichées sur l'accueil (PB-04) et le compteur (PB-16) */
const STATISTIQUES = {
  dechetsRamassesKg: 12850,      // ~12,85 tonnes depuis le début
  collectesOrganisees: 356,
  benevolesActifs: 92,
  zonesSignalees: 134,
  plagesNettoyees: 16
};

/* Collectes à venir (PB-07, PB-10, PB-11, PB-12)
   roles : liste des rôles proposés avec le nombre de places et d'inscrits */
const COLLECTES = [
  {
    id: 1,
    titre: "Nettoyage de la plage de la Balizen",
    date: "2027-01-16",
    heureDebut: "09:00",
    heureFin: "12:00",
    lieu: "Plage de la Balizen — Plouzané",
    lat: 48.3624,
    lng: -4.5182,
    places: 15,
    inscrits: 9,
    roles: [
      { nom: "Chef ou cheffe de groupe", places: 2, inscrits: 1 },
      { nom: "Ramasseur ou ramasseuse", places: 10, inscrits: 7 },
      { nom: "Aide après la collecte", places: 3, inscrits: 1 }
    ],
    maree: "Marée haute à 10h14 — arrivée conseillée : 8h30",
    materiel: "Gants, sacs, pinces et fourches fournis par l'association",
    statut: "à venir"
  },
  {
    id: 2,
    titre: "Collecte à la pointe de Trébabu",
    date: "2027-01-30",
    heureDebut: "14:00",
    heureFin: "17:00",
    lieu: "Pointe de Trébabu — Plouzané",
    lat: 48.3678,
    lng: -4.5021,
    places: 12,
    inscrits: 12,
    roles: [
      { nom: "Chef ou cheffe de groupe", places: 2, inscrits: 2 },
      { nom: "Ramasseur ou ramasseuse", places: 8, inscrits: 8 },
      { nom: "Aide après la collecte", places: 2, inscrits: 2 }
    ],
    maree: "Marée basse à 15h02 — passage facile à marée descendante",
    materiel: "Gants, sacs et gilets fournis par l'association",
    statut: "complète"
  },
  {
    id: 3,
    titre: "Anse de Kervilahouen",
    date: "2027-02-06",
    heureDebut: "09:30",
    heureFin: "12:30",
    lieu: "Anse de Kervilahouen — Plougastel-Daoulas",
    lat: 48.3751,
    lng: -4.4235,
    places: 10,
    inscrits: 4,
    roles: [
      { nom: "Chef ou cheffe de groupe", places: 1, inscrits: 0 },
      { nom: "Ramasseur ou ramasseuse", places: 7, inscrits: 3 },
      { nom: "Aide après la collecte", places: 2, inscrits: 1 }
    ],
    maree: "Marée haute à 11h47 — prévoir l'arrivée avant la pleine mer",
    materiel: "Gants et sacs fournis — point de rendez-vous : parking de l'anse",
    statut: "à venir"
  },
  {
    id: 4,
    titre: "Bords du port de Plouzané",
    date: "2027-02-20",
    heureDebut: "10:00",
    heureFin: "13:00",
    lieu: "Quai du port — Plouzané",
    lat: 48.3589,
    lng: -4.5298,
    places: 8,
    inscrits: 5,
    roles: [
      { nom: "Chef ou cheffe de groupe", places: 1, inscrits: 1 },
      { nom: "Ramasseur ou ramasseuse", places: 5, inscrits: 3 },
      { nom: "Aide après la collecte", places: 2, inscrits: 1 }
    ],
    maree: "Marée basse à 9h58 — attention aux zones rocheuses",
    materiel: "Gants, sacs et seaux fournis par l'association",
    statut: "à venir"
  },
  {
    id: 5,
    titre: "Grande collecte du début de printemps",
    date: "2027-03-13",
    heureDebut: "09:00",
    heureFin: "13:00",
    lieu: "Plage de la Balizen — Plouzané",
    lat: 48.3624,
    lng: -4.5182,
    places: 25,
    inscrits: 11,
    roles: [
      { nom: "Chef ou cheffe de groupe", places: 3, inscrits: 1 },
      { nom: "Ramasseur ou ramasseuse", places: 18, inscrits: 8 },
      { nom: "Aide après la collecte", places: 4, inscrits: 2 }
    ],
    maree: "Marée haute à 10h31 — accueil dès 8h30 avec un café",
    materiel: "Petit-déjeuner offert aux bénévoles — participation ouverte à tous",
    statut: "à venir"
  }
];

/* Zones sales signalées par les habitants (PB-08, PB-09)
   statut : "à traiter" | "collecte planifiée" | "traitée" */
const SIGNALEMENTS = [
  {
    id: 1,
    lat: 48.3612,
    lng: -4.5155,
    description: "Accumulation de plastiques et de filets près de l'anse, côté rochers.",
    date: "2026-12-02",
    statut: "à traiter"
  },
  {
    id: 2,
    lat: 48.3698,
    lng: -4.5060,
    description: "Bouteilles et emballages le long du sentier de la pointe.",
    date: "2026-12-05",
    statut: "collecte planifiée"
  },
  {
    id: 3,
    lat: 48.3745,
    lng: -4.4188,
    description: "Déchets plastiques sur le sable à marée basse, côté est de l'anse.",
    date: "2026-11-28",
    statut: "à traiter"
  },
  {
    id: 4,
    lat: 48.3570,
    lng: -4.5330,
    description: "Ficelles et élastiques près du quai, probablement des déchets de pêche.",
    date: "2026-12-08",
    statut: "collecte planifiée"
  },
  {
    id: 5,
    lat: 48.3650,
    lng: -4.4920,
    description: "Zone propre — un très beau spot pour pique-niquer. (exemple de signalement positif)",
    date: "2026-12-10",
    statut: "traitée"
  }
];

/* FAQ de la page Forum (PB-21) */
const FAQ = [
  {
    question: "Faut-il être déjà bénévole pour participer à une collecte ?",
    reponse: "Non. Toute personne peut participer à une collecte. Nous recommandons simplement de s'inscrire à l'avance pour que nous puissions prévoir le matériel et les groupes."
  },
  {
    question: "Quel matériel dois-je apporter ?",
    reponse: "Presque rien : gants, sacs et outils de ramassage sont fournis par l'association. Apportez juste de l'eau, des chaussures fermées et de la bonne humeur."
  },
  {
    question: "Que devient le matériel collecté ?",
    reponse: "Après chaque collecte, les déchets sont triés, pesés et comptabilisés. Le plastique est envoyé en filière de recyclage, le reste est éliminé dans les circuits agréés."
  },
  {
    question: "Les collectes ont-elles lieu par tous les temps ?",
    reponse: "Nous adaptons les horaires selon la météo et les marées. En cas d'alerte météo forte, la collecte est reportée et les inscrits sont prévenus par e-mail."
  },
  {
    question: "Comment devenir membre de l'association ?",
    reponse: "Rendez-vous sur la page Association pour découvrir nos actions, puis utilisez le formulaire d'adhésion. Les nouveaux membres sont toujours les bienvenus !"
  },
  {
    question: "Puis-je signaler une zone sale sans m'inscrire à une collecte ?",
    reponse: "Oui. Sur la page Carte, vous pouvez signaler une zone sale en quelques clics, sans créer de compte. Votre signalement aide les bénévoles à choisir les prochaines zones à nettoyer."
  }
];
