/* ============================================================
   Accès aux données — KodaAPI
   Une seule porte d'entrée pour les pages, quel que soit le mode :
   - "supabase" : base partagée (si js/config.js est rempli) ;
   - "demo"     : données fictives de js/data.js + localStorage.
   Toutes les fonctions renvoient des Promesses.
   ============================================================ */

window.KodaAPI = (function () {
  "use strict";

  const cfg = window.KODA_CONFIG || {};
  const enLigne = Boolean(cfg.supabaseUrl && cfg.supabaseAnonKey && window.supabase);
  const client = enLigne ? window.supabase.createClient(cfg.supabaseUrl, cfg.supabaseAnonKey) : null;
  if (cfg.supabaseUrl && !window.supabase) {
    console.warn("KodaAPI : la bibliothèque Supabase n'a pas pu être chargée, passage en mode démonstration.");
  }

  const aujourdhui = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  /* Messages d'erreur compréhensibles (ACC-4 : vocabulaire simple) */
  const MESSAGES = {
    ROLE_COMPLET: "Désolé, ce rôle n'a plus de place disponible pour cette collecte.",
    DEJA_INSCRIT: "Cette adresse e-mail est déjà inscrite à cette collecte.",
    COLLECTE_PASSEE: "Cette collecte est déjà passée.",
    COLLECTE_INTROUVABLE: "Cette collecte n'existe plus.",
    ROLE_INTROUVABLE: "Ce rôle n'existe pas pour cette collecte.",
    NON_AUTORISE: "Votre compte n'a pas l'accès organisateur. Demandez-le à l'association.",
    DATE_PASSEE: "La date de la collecte doit être aujourd'hui ou plus tard.",
    ROLES_MANQUANTS: "Indiquez au moins une place pour un des rôles.",
    DATE_FUTURE: "La date du ramassage ne peut pas être dans le futur.",
    "Invalid login credentials": "Adresse e-mail ou mot de passe incorrect.",
    "Email not confirmed": "Votre adresse e-mail n'est pas encore confirmée."
  };
  function erreurLisible(err) {
    const brut = (err && (err.message || err.error_description || String(err))) || "";
    for (const cle of Object.keys(MESSAGES)) {
      if (brut.includes(cle)) return new Error(MESSAGES[cle]);
    }
    if (brut.includes("check constraint")) return new Error("Certaines informations ne sont pas valides. Vérifiez le formulaire.");
    if (brut.includes("Failed to fetch") || brut.includes("NetworkError")) {
      return new Error("Impossible de joindre le serveur. Vérifiez votre connexion internet puis réessayez.");
    }
    return new Error("Une erreur est survenue. Merci de réessayer dans quelques instants.");
  }
  async function verifier(promesse) {
    const { data, error } = await promesse;
    if (error) throw erreurLisible(error);
    return data;
  }

  /* ---------- Mise en forme commune ---------- */
  function totaux(collecte) {
    collecte.places = collecte.roles.reduce((s, r) => s + r.places, 0);
    collecte.inscrits = collecte.roles.reduce((s, r) => s + Math.min(r.inscrits, r.places), 0);
    return collecte;
  }

  /* ============================================================
     Mode Supabase
     ============================================================ */
  const supabaseAPI = {
    async collectes() {
      const lignes = await verifier(client
        .from("collectes")
        .select("id, titre, date, heure_debut, heure_fin, lieu, lat, lng, maree, materiel, roles_collecte(id, nom, places, inscrits, ordre)")
        .gte("date", aujourdhui())
        .order("date", { ascending: true }));
      return lignes.map((l) => totaux({
        id: l.id,
        titre: l.titre,
        date: l.date,
        heureDebut: l.heure_debut.slice(0, 5),
        heureFin: l.heure_fin.slice(0, 5),
        lieu: l.lieu,
        lat: l.lat,
        lng: l.lng,
        maree: l.maree,
        materiel: l.materiel,
        roles: (l.roles_collecte || [])
          .sort((a, b) => a.ordre - b.ordre)
          .map((r) => ({ id: r.id, nom: r.nom, places: r.places, inscrits: r.inscrits }))
      }));
    },

    async signalements() {
      const lignes = await verifier(client
        .from("signalements")
        .select("id, lat, lng, description, statut, signale_le")
        .order("signale_le", { ascending: false }));
      return lignes.map((s) => ({
        id: s.id, lat: s.lat, lng: s.lng, description: s.description,
        statut: s.statut, date: s.signale_le.slice(0, 10)
      }));
    },

    async signaler({ lat, lng, description, nom }) {
      await verifier(client.from("signalements").insert({ lat, lng, description, nom: nom || "" }));
    },

    async inscrire({ collecteId, roleId, nom, email, message }) {
      return verifier(client.rpc("inscrire", {
        p_collecte_id: collecteId, p_role_id: roleId, p_nom: nom, p_email: email, p_message: message || ""
      }));
    },

    /* ---------- Organisateurs (PB-19) ---------- */
    async session() {
      const { data } = await client.auth.getSession();
      if (!data.session) return null;
      const organisateur = await verifier(client.rpc("est_organisateur"));
      return { email: data.session.user.email, organisateur: Boolean(organisateur) };
    },

    async connexion(email, motDePasse) {
      await verifier(client.auth.signInWithPassword({ email, password: motDePasse }));
      return supabaseAPI.session();
    },

    async deconnexion() {
      await client.auth.signOut();
    },

    async creerCollecte(c) {
      return verifier(client.rpc("creer_collecte", {
        p_titre: c.titre, p_date: c.date, p_heure_debut: c.heureDebut, p_heure_fin: c.heureFin,
        p_lieu: c.lieu, p_lat: c.lat, p_lng: c.lng, p_maree: c.maree, p_materiel: c.materiel,
        p_roles: c.roles
      }));
    },

    /* ---------- Bilan, compteur et points (PB-15, PB-16) ---------- */
    async declarer(d) {
      return verifier(client.rpc("declarer", {
        p_nom: d.nom, p_email: d.email, p_date: d.date, p_lieu: d.lieu, p_kg: d.kg, p_types: d.types
      }));
    },

    async totalDeclare() {
      return Number(await verifier(client.rpc("total_declare"))) || 0;
    },

    async mesPoints(email) {
      const lignes = await verifier(client.rpc("mes_points", { p_email: email }));
      const l = (lignes && lignes[0]) || { points: 0, en_attente: 0 };
      return { points: l.points, enAttente: l.en_attente };
    },

    async declarations() {
      const lignes = await verifier(client
        .from("declarations")
        .select("id, nom, email, date, lieu, kg, types, statut")
        .order("declare_le", { ascending: false }));
      return lignes.map((d) => ({ ...d, kg: Number(d.kg) }));
    },

    async changerStatutDeclaration(id, statut) {
      await verifier(client.from("declarations").update({ statut }).eq("id", id));
    },

    async inscriptions() {
      const lignes = await verifier(client
        .from("inscriptions")
        .select("collecte_id, nom, email, message, inscrit_le, roles_collecte(nom)")
        .order("inscrit_le", { ascending: true }));
      return lignes.map((i) => ({
        collecteId: i.collecte_id, nom: i.nom, email: i.email, message: i.message,
        role: i.roles_collecte ? i.roles_collecte.nom : ""
      }));
    }
  };

  /* ============================================================
     Mode démonstration (sans serveur)
     Les données saisies restent dans le navigateur du visiteur.
     ============================================================ */
  const CLES = {
    inscriptions: "koda_demo_inscriptions",
    signalements: "koda_demo_signalements",
    collectes: "koda_demo_collectes",
    declarations: "koda_demo_declarations",
    session: "koda_demo_session"
  };
  const lire = (cle) => { try { return JSON.parse(localStorage.getItem(cle)) || []; } catch { return []; } };
  const ecrire = (cle, valeur) => localStorage.setItem(cle, JSON.stringify(valeur));

  function collectesDemo() {
    const base = (typeof COLLECTES !== "undefined" ? COLLECTES : []).map((c) => ({
      ...c,
      roles: c.roles.map((r, i) => ({ id: c.id * 100 + i, nom: r.nom, places: r.places, inscrits: r.inscrits }))
    }));
    const toutes = base.concat(lire(CLES.collectes));
    lire(CLES.inscriptions).forEach((ins) => {
      const role = toutes.flatMap((c) => c.roles).find((r) => r.id === ins.roleId);
      if (role) role.inscrits += 1;
    });
    return toutes
      .filter((c) => c.date >= aujourdhui())
      .sort((a, b) => a.date.localeCompare(b.date))
      .map(totaux);
  }

  const demoAPI = {
    async collectes() { return collectesDemo(); },

    async signalements() {
      const base = typeof SIGNALEMENTS !== "undefined" ? SIGNALEMENTS : [];
      return base.concat(lire(CLES.signalements)).sort((a, b) => b.date.localeCompare(a.date));
    },

    async signaler({ lat, lng, description }) {
      const liste = lire(CLES.signalements);
      liste.push({ id: Date.now(), lat, lng, description, date: aujourdhui(), statut: "à traiter" });
      ecrire(CLES.signalements, liste);
    },

    async inscrire({ collecteId, roleId, nom, email, message }) {
      const collecte = collectesDemo().find((c) => c.id === collecteId);
      if (!collecte) throw new Error(MESSAGES.COLLECTE_INTROUVABLE);
      const role = collecte.roles.find((r) => r.id === roleId);
      if (!role) throw new Error(MESSAGES.ROLE_INTROUVABLE);
      if (role.inscrits >= role.places) throw new Error(MESSAGES.ROLE_COMPLET);
      const liste = lire(CLES.inscriptions);
      const mail = email.trim().toLowerCase();
      if (liste.some((i) => i.collecteId === collecteId && i.email === mail)) throw new Error(MESSAGES.DEJA_INSCRIT);
      liste.push({ collecteId, roleId, nom, email: mail, message: message || "", role: role.nom });
      ecrire(CLES.inscriptions, liste);
      return { collecte: collecte.titre, role: role.nom };
    },

    async session() { return lire(CLES.session)[0] || null; },

    async connexion(email) {
      const session = { email, organisateur: true };
      ecrire(CLES.session, [session]);
      return session;
    },

    async deconnexion() { localStorage.removeItem(CLES.session); },

    async creerCollecte(c) {
      if (c.date < aujourdhui()) throw new Error(MESSAGES.DATE_PASSEE);
      const roles = c.roles.filter((r) => r.places > 0);
      if (!roles.length) throw new Error(MESSAGES.ROLES_MANQUANTS);
      const id = Date.now();
      const liste = lire(CLES.collectes);
      liste.push({
        id, titre: c.titre, date: c.date, heureDebut: c.heureDebut, heureFin: c.heureFin,
        lieu: c.lieu, lat: c.lat, lng: c.lng, maree: c.maree, materiel: c.materiel,
        roles: roles.map((r, i) => ({ id: id + i + 1, nom: r.nom, places: r.places, inscrits: 0 }))
      });
      ecrire(CLES.collectes, liste);
      return id;
    },

    async inscriptions() { return lire(CLES.inscriptions); },

    async declarer(d) {
      if (d.date > aujourdhui()) throw new Error(MESSAGES.DATE_FUTURE);
      const session = lire(CLES.session)[0];
      const statut = session && session.organisateur ? "validée" : "en attente";
      const liste = lire(CLES.declarations);
      liste.unshift({ id: Date.now(), nom: d.nom, email: d.email.trim().toLowerCase(), date: d.date,
        lieu: d.lieu, kg: d.kg, types: d.types, statut });
      ecrire(CLES.declarations, liste);
      return statut;
    },

    async totalDeclare() {
      return lire(CLES.declarations).filter((d) => d.statut === "validée").reduce((s, d) => s + d.kg, 0);
    },

    async mesPoints(email) {
      const mail = email.trim().toLowerCase();
      const miennes = lire(CLES.declarations).filter((d) => d.email === mail);
      return {
        points: miennes.filter((d) => d.statut === "validée").reduce((s, d) => s + Math.round(d.kg * 10), 0),
        enAttente: miennes.filter((d) => d.statut === "en attente").length
      };
    },

    async declarations() { return lire(CLES.declarations); },

    async changerStatutDeclaration(id, statut) {
      const liste = lire(CLES.declarations);
      const d = liste.find((x) => x.id === id);
      if (d) d.statut = statut;
      ecrire(CLES.declarations, liste);
    }
  };

  /* ---------- Outils partagés par les pages ---------- */
  function echapper(texte) {
    return String(texte == null ? "" : texte)
      .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }

  function formaterDate(iso, avecAnnee) {
    const d = new Date(iso + "T00:00:00");
    const options = { weekday: "long", day: "numeric", month: "long" };
    if (avecAnnee) options.year = "numeric";
    return d.toLocaleDateString("fr-FR", options);
  }

  /* Bandeau discret qui signale le mode démonstration */
  function bandeauDemo(conteneur) {
    if (enLigne || !conteneur) return;
    const div = document.createElement("div");
    div.className = "message message-info";
    div.textContent = "Mode démonstration : le site n'est pas encore relié à la base de données. " +
      "Ce que vous saisissez reste uniquement dans ce navigateur.";
    conteneur.prepend(div);
  }

  return Object.assign({}, enLigne ? supabaseAPI : demoAPI, {
    mode: enLigne ? "supabase" : "demo",
    aujourdhui,
    echapper,
    formaterDate,
    bandeauDemo
  });
})();
