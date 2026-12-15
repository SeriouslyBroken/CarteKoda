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
    "Depuis 2001, nous ramassons à la main ce que la mer dépose sur les plages de la rade de Brest, " +
    "de Plouzané à Plougastel-Daoulas : plastiques, filets, verre, mégots. " +
    "Nous organisons environ deux collectes par mois, toujours calées sur les marées.",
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

/* ------------------------------------------------------------
   Collectes et signalements de démonstration (PB-03)
   Coordonnées relevées sur OpenStreetMap : chaque point est sur
   une vraie plage de la rade (et non plus en mer).
   Les dates sont calculées à partir d'aujourd'hui : la démo
   montre toujours des sorties à venir, quel que soit le jour.
   En mode Supabase, ces données ne sont pas utilisées.
   ------------------------------------------------------------ */
function dansJours(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
/* Samedi qui suit dans au moins n jours */
function samediDans(n) {
  const d = new Date();
  d.setDate(d.getDate() + n);
  d.setDate(d.getDate() + ((6 - d.getDay() + 7) % 7));
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

const ROLES = ["Chef ou cheffe de groupe", "Ramasseur ou ramasseuse", "Aide après la collecte"];
const roles = (places, inscrits) => ROLES.map((nom, i) => ({ nom, places: places[i], inscrits: inscrits[i] }));

const COLLECTES = [
  {
    id: 1,
    titre: "Grand nettoyage du Moulin Blanc",
    date: samediDans(3),
    heureDebut: "09:30", heureFin: "12:00",
    lieu: "Plage du Moulin Blanc — Brest",
    lat: 48.39661, lng: -4.43318,
    roles: roles([2, 14, 4], [1, 9, 1]),
    maree: "Basse mer à 11 h 05 : la laisse de mer sera bien découverte",
    materiel: "Gants, sacs et pinces fournis. Café offert au poste de secours."
  },
  {
    id: 2,
    titre: "Sainte-Anne-du-Portzic, côté rochers",
    date: samediDans(10),
    heureDebut: "14:00", heureFin: "16:30",
    lieu: "Plage de Sainte-Anne-du-Portzic — Brest",
    lat: 48.36163, lng: -4.55377,
    roles: roles([1, 8, 2], [1, 8, 2]),
    maree: "Basse mer à 15 h 20 : prévoir des bottes",
    materiel: "Gants et sacs fournis. Chaussures fermées obligatoires sur les rochers."
  },
  {
    id: 3,
    titre: "Filets et cordages au Dellec",
    date: samediDans(17),
    heureDebut: "10:00", heureFin: "12:30",
    lieu: "Plage du Dellec — Plouzané",
    lat: 48.35474, lng: -4.56680,
    roles: roles([2, 10, 3], [0, 4, 1]),
    maree: "Pleine mer à 8 h 40, la mer descend pendant la collecte",
    materiel: "Gants renforcés et cisailles pour les filets fournis."
  },
  {
    id: 4,
    titre: "Les Sables Rouges avec l'école du Relecq",
    date: samediDans(24),
    heureDebut: "09:00", heureFin: "11:30",
    lieu: "Plage des Sables Rouges — Le Relecq-Kerhuon",
    lat: 48.39110, lng: -4.40872,
    roles: roles([3, 12, 3], [2, 5, 0]),
    maree: "Basse mer à 10 h 15",
    materiel: "Gants taille enfant disponibles. Goûter offert."
  },
  {
    id: 5,
    titre: "Port de Lauberlac'h",
    date: samediDans(31),
    heureDebut: "10:00", heureFin: "12:00",
    lieu: "Port de Lauberlac'h — Plougastel-Daoulas",
    lat: 48.33686, lng: -4.41334,
    roles: roles([1, 8, 2], [0, 2, 0]),
    maree: "Basse mer à 11 h 30 : accès à l'estran par la cale",
    materiel: "Gants, sacs et seaux fournis."
  }
];

const SIGNALEMENTS = [
  { id: 1, lat: 48.33947, lng: -4.61576, date: dansJours(-2), statut: "à traiter",
    description: "Beaucoup de petits plastiques et de bouchons dans la laisse de mer, en haut de la plage du Minou." },
  { id: 2, lat: 48.39667, lng: -4.38414, date: dansJours(-4), statut: "à traiter",
    description: "Sacs plastiques coincés dans les rochers à gauche de la cale, plage du Passage." },
  { id: 3, lat: 48.37899, lng: -4.48934, date: dansJours(-6), statut: "collecte planifiée",
    description: "Bouts de cordage et morceaux de polystyrène flottent le long des pontons du port du Château." },
  { id: 4, lat: 48.34734, lng: -4.44314, date: dansJours(-9), statut: "à traiter",
    description: "Canettes et bouteilles en verre au pied de l'escalier de la plage du Corbeau." },
  { id: 5, lat: 48.40638, lng: -4.38259, date: dansJours(-12), statut: "à traiter",
    description: "Pneu et morceaux de bâche dans la vase de l'anse de Kerhuon, visibles à marée basse." },
  { id: 6, lat: 48.39634, lng: -4.43231, date: dansJours(-20), statut: "traitée",
    description: "Mégots et emballages près des jeux du Moulin Blanc. Nettoyé lors de la dernière collecte." }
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

/* ------------------------------------------------------------
   Points des bénévoles (retour de la revue du sprint 2)
   10 points par kilo validé par un organisateur.
   Les récompenses sont des exemples : les vrais partenaires
   seront choisis par l'association.
   ------------------------------------------------------------ */
const PALIERS = [
  { points: 50,  recompense: "Une boisson chaude offerte au stand de l'association" },
  { points: 150, recompense: "5 € de réduction chez un commerce partenaire du port" },
  { points: 400, recompense: "Le tee-shirt de l'association, offert" }
];
