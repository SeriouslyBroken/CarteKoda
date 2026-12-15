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

/* Collectes et signalements : plus de données fictives.
   Ils sont créés depuis le site (espace organisateur, page Carte) et
   stockés dans Supabase, ou dans le navigateur en mode démonstration. */
const COLLECTES = [];
const SIGNALEMENTS = [];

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
