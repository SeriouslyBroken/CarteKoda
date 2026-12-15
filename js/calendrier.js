/* ============================================================
   Page Calendrier
   - liste des collectes à venir (PB-11)
   - inscription avec choix du rôle (PB-12)
   - espace organisateur (PB-19) : connexion, publication d'une
     collecte (PB-10) et liste des inscrits (PB-14)
   Les données passent par KodaAPI (Supabase ou mode démonstration).
   ============================================================ */

(function () {
  "use strict";

  const API = window.KodaAPI;
  const e = API.echapper;
  const selectCollecte = document.getElementById("ins-collecte");
  const selectRole = document.getElementById("ins-role");
  const zoneListe = document.getElementById("calendrier-liste");
  let collectes = [];

  API.bandeauDemo(document.querySelector("main"));

  const placesRestantes = (c) => c.places - c.inscrits;
  const collecteComplete = (c) => placesRestantes(c) <= 0;
  const trouver = (id) => collectes.find((c) => c.id === id);

  function message(zone, texte, type) {
    document.getElementById(zone).innerHTML = `<div class="message message-${type}">${texte}</div>`;
  }

  async function recharger() {
    collectes = await API.collectes();
    rendreListe();
    remplirSelects();
  }

  /* ---------- Liste des collectes (PB-11) ---------- */
  function rendreListe() {
    if (!collectes.length) {
      zoneListe.innerHTML = `<p class="message message-info">Aucune collecte n'est prévue pour le moment. Revenez bientôt !</p>`;
      return;
    }
    zoneListe.innerHTML = collectes.map((c) => {
      const pleine = collecteComplete(c);
      const roles = c.roles.map((r) =>
        `<span class="role-chip">${e(r.nom)} : ${r.inscrits}/${r.places}</span>`).join("");
      return `
        <article class="collecte ${pleine ? "pleine" : ""}">
          <div class="collecte-entete">
            <h3>${e(c.titre)}</h3>
            <span class="badge ${pleine ? "badge-complet" : "badge-venir"}">
              ${pleine ? "Complète" : "Places disponibles"}
            </span>
          </div>
          <dl class="details-collecte">
            <div><dt>Date</dt><dd>${API.formaterDate(c.date, true)}</dd></div>
            <div><dt>Horaire</dt><dd>${e(c.heureDebut)} – ${e(c.heureFin)}</dd></div>
            <div><dt>Lieu</dt><dd>${e(c.lieu)}</dd></div>
            <div><dt>Places restantes</dt><dd>${placesRestantes(c)} sur ${c.places}</dd></div>
            ${c.maree ? `<div class="ligne-maree"><dt>Marée</dt><dd>${e(c.maree)}</dd></div>` : ""}
            ${c.materiel ? `<div><dt>Matériel</dt><dd>${e(c.materiel)}</dd></div>` : ""}
          </dl>
          <div class="roles" aria-label="Rôles proposés">${roles}</div>
          ${pleine ? "" : `<p style="margin-top:1rem;"><button class="btn btn-primaire" data-inscrire="${c.id}">S'inscrire à cette collecte</button></p>`}
        </article>`;
    }).join("");
  }

  /* Boutons « S'inscrire » : pré-remplissent le formulaire */
  function choisirCollecte(id) {
    if (!selectCollecte.querySelector(`option[value="${id}"]`)) return;
    selectCollecte.value = String(id);
    remplirRoles();
    document.getElementById("inscription-titre").scrollIntoView({ behavior: "smooth" });
    document.getElementById("ins-nom").focus({ preventScroll: true });
  }
  zoneListe.addEventListener("click", (ev) => {
    const bouton = ev.target.closest("[data-inscrire]");
    if (bouton) choisirCollecte(Number(bouton.dataset.inscrire));
  });

  /* ---------- Formulaire d'inscription (PB-12) ---------- */
  function remplirSelects() {
    const avant = selectCollecte.value;
    const dispo = collectes.filter((c) => !collecteComplete(c));
    selectCollecte.innerHTML = dispo.length
      ? dispo.map((c) =>
          `<option value="${c.id}">${e(c.titre)} — ${API.formaterDate(c.date)} (${e(c.lieu)})</option>`).join("")
      : `<option value="">Aucune collecte avec des places libres</option>`;
    if (avant && selectCollecte.querySelector(`option[value="${avant}"]`)) selectCollecte.value = avant;
    remplirRoles();
  }

  function remplirRoles() {
    const collecte = trouver(Number(selectCollecte.value));
    const rolesDispo = collecte ? collecte.roles.filter((r) => r.inscrits < r.places) : [];
    selectRole.innerHTML = rolesDispo.length
      ? rolesDispo.map((r) =>
          `<option value="${r.id}">${e(r.nom)} — ${r.places - r.inscrits} place(s) restante(s)</option>`).join("")
      : `<option value="">Aucun rôle disponible pour cette collecte</option>`;
  }
  selectCollecte.addEventListener("change", remplirRoles);

  const formInscription = document.getElementById("form-inscription");
  formInscription.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const collecte = trouver(Number(selectCollecte.value));
    const nom = document.getElementById("ins-nom").value.trim();
    const email = document.getElementById("ins-email").value.trim();
    const roleId = Number(selectRole.value);
    const texte = document.getElementById("ins-message").value.trim();

    if (!collecte || !nom || !email || !roleId) {
      message("message-inscription", "Merci de remplir tous les champs obligatoires et de choisir un rôle.", "erreur");
      return;
    }
    const role = collecte.roles.find((r) => r.id === roleId);

    const bouton = formInscription.querySelector("button[type=submit]");
    bouton.disabled = true;
    try {
      await API.inscrire({ collecteId: collecte.id, roleId, nom, email, message: texte });
      /* ACC-6 : message de confirmation clair */
      message("message-inscription", `
        Inscription confirmée !<br>
        <strong>${e(nom)}</strong> est inscrit·e à la collecte
        « ${e(collecte.titre)} » du ${API.formaterDate(collecte.date, true)}
        (${e(collecte.heureDebut)} – ${e(collecte.heureFin)}, ${e(collecte.lieu)})
        en tant que <strong>${e(role ? role.nom : "")}</strong>.<br>
        Notez bien la date : nous vous écrirons à ${e(email)} en cas de changement.`, "succes");
      formInscription.reset();
    } catch (err) {
      message("message-inscription", e(err.message), "erreur");
    } finally {
      bouton.disabled = false;
      recharger().catch(() => {});
    }
  });

  /* ---------- Espace organisateur (PB-19) ---------- */
  const blocConnexion = document.getElementById("org-connexion");
  const blocEspace = document.getElementById("org-espace");

  if (API.mode === "demo") {
    document.getElementById("org-aide").textContent =
      "Mode démonstration : n'importe quelle adresse et n'importe quel mot de passe ouvrent l'espace.";
  }

  async function afficherEspace(session) {
    if (!session) {
      blocConnexion.hidden = false;
      blocEspace.hidden = true;
      return;
    }
    if (!session.organisateur) {
      message("message-organisateur",
        "Vous êtes connecté·e, mais votre compte n'a pas l'accès organisateur. Demandez-le à l'association.", "erreur");
      blocConnexion.hidden = true;
      blocEspace.hidden = true;
      return;
    }
    document.getElementById("message-organisateur").innerHTML = "";
    blocConnexion.hidden = true;
    blocEspace.hidden = false;
    document.getElementById("org-bonjour").innerHTML = `Vous êtes connecté·e avec <strong>${e(session.email)}</strong>.`;
    preparerMiniCarte();
    await rendreDeclarations();
    await rendreInscrits();
  }

  document.getElementById("form-organisateur").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const bouton = ev.target.querySelector("button[type=submit]");
    bouton.disabled = true;
    try {
      const session = await API.connexion(
        document.getElementById("org-email").value.trim(),
        document.getElementById("org-mdp").value
      );
      ev.target.reset();
      await afficherEspace(session);
    } catch (err) {
      message("message-organisateur", e(err.message), "erreur");
    } finally {
      bouton.disabled = false;
    }
  });

  document.getElementById("org-deconnexion").addEventListener("click", async () => {
    await API.deconnexion();
    await afficherEspace(null);
    message("message-organisateur", "Vous êtes déconnecté·e.", "succes");
  });

  /* Liste des inscrits par collecte (PB-14) */
  async function rendreInscrits() {
    const zone = document.getElementById("org-inscrits");
    try {
      const inscriptions = await API.inscriptions();
      zone.innerHTML = collectes.map((c) => {
        const liste = inscriptions.filter((i) => i.collecteId === c.id);
        const roles = c.roles.map((r) => `${e(r.nom)} : ${r.inscrits}/${r.places}`).join(" · ");
        const lignes = liste.length
          ? `<ul>${liste.map((i) => `<li>${e(i.nom)} — ${e(i.role)} — <a href="mailto:${e(i.email)}">${e(i.email)}</a>${i.message ? `<br><em>« ${e(i.message)} »</em>` : ""}</li>`).join("")}</ul>`
          : `<p>Personne n'est encore inscrit en ligne.</p>`;
        return `
          <details class="org-collecte">
            <summary><strong>${e(c.titre)}</strong> — ${API.formaterDate(c.date, true)} · ${c.inscrits}/${c.places} inscrits</summary>
            <p>${roles}</p>
            ${lignes}
          </details>`;
      }).join("") || "<p>Aucune collecte à venir.</p>";
    } catch (err) {
      zone.innerHTML = `<div class="message message-erreur">${e(err.message)}</div>`;
    }
  }

  /* ---------- Publier une collecte (PB-10) ---------- */
  let miniCarte = null;
  let marqueur = null;
  let position = null;

  function preparerMiniCarte() {
    if (miniCarte) { setTimeout(() => miniCarte.invalidateSize(), 50); return; }
    miniCarte = L.map("carte-collecte").setView([48.365, -4.49], 11);
    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(miniCarte);
    miniCarte.on("click", (ev) => {
      position = { lat: Number(ev.latlng.lat.toFixed(5)), lng: Number(ev.latlng.lng.toFixed(5)) };
      if (marqueur) miniCarte.removeLayer(marqueur);
      marqueur = L.marker([position.lat, position.lng]).addTo(miniCarte);
      document.getElementById("col-position").textContent =
        `Point de rendez-vous placé (${position.lat}, ${position.lng}). Cliquez ailleurs pour le déplacer.`;
    });
    document.getElementById("col-date").min = API.aujourdhui();
  }

  const formCollecte = document.getElementById("form-collecte");
  formCollecte.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const val = (id) => document.getElementById(id).value.trim();
    const nouvelle = {
      titre: val("col-titre"),
      date: val("col-date"),
      heureDebut: val("col-debut"),
      heureFin: val("col-fin"),
      lieu: val("col-lieu"),
      maree: val("col-maree"),
      materiel: val("col-materiel"),
      roles: [
        { nom: "Chef ou cheffe de groupe", places: Number(val("col-chefs")) || 0 },
        { nom: "Ramasseur ou ramasseuse", places: Number(val("col-ramasseurs")) || 0 },
        { nom: "Aide après la collecte", places: Number(val("col-aides")) || 0 }
      ]
    };

    if (!position) {
      message("message-collecte", "Cliquez sur la carte pour placer le point de rendez-vous.", "erreur");
      return;
    }
    if (position.lat < 48.25 || position.lat > 48.45 || position.lng < -4.65 || position.lng > -4.25) {
      message("message-collecte", "Ce point est en dehors de la rade de Brest. Choisissez un lieu entre Plouzané et Plougastel-Daoulas.", "erreur");
      return;
    }
    if (nouvelle.heureFin <= nouvelle.heureDebut) {
      message("message-collecte", "L'heure de fin doit être après l'heure de début.", "erreur");
      return;
    }
    if (!nouvelle.roles.some((r) => r.places > 0)) {
      message("message-collecte", "Indiquez au moins une place pour un des rôles.", "erreur");
      return;
    }

    const bouton = formCollecte.querySelector("button[type=submit]");
    bouton.disabled = true;
    try {
      await API.creerCollecte({ ...nouvelle, lat: position.lat, lng: position.lng });
      message("message-collecte",
        `La collecte « ${e(nouvelle.titre)} » du ${API.formaterDate(nouvelle.date, true)} est publiée.
         Elle apparaît maintenant dans le calendrier et sur la carte.`, "succes");
      formCollecte.reset();
      if (marqueur) miniCarte.removeLayer(marqueur);
      marqueur = null;
      position = null;
      document.getElementById("col-position").textContent = "Cliquez sur la carte pour placer le point de rendez-vous.";
      await recharger();
      await rendreInscrits();
    } catch (err) {
      message("message-collecte", e(err.message), "erreur");
    } finally {
      bouton.disabled = false;
    }
  });

  /* ---------- Déclarer un ramassage (PB-15) et points ---------- */
  const formDeclaration = document.getElementById("form-declaration");
  const nombreFr = (n) => n.toLocaleString("fr-FR", { maximumFractionDigits: 1 });
  document.getElementById("dec-date").max = API.aujourdhui();
  document.getElementById("dec-date").value = API.aujourdhui();

  document.getElementById("liste-paliers").innerHTML = (typeof PALIERS !== "undefined" ? PALIERS : [])
    .map((p) => `<li><strong>${p.points} points</strong> ${e(p.recompense)}</li>`).join("");

  formDeclaration.addEventListener("submit", async (ev) => {
    ev.preventDefault();
    const val = (id) => document.getElementById(id).value.trim();
    const kg = Number(val("dec-kg").replace(",", "."));
    const types = [...formDeclaration.querySelectorAll("input[name=types]:checked")].map((c) => c.value);
    if (!(kg > 0 && kg <= 500)) {
      message("message-declaration", "Indiquez un poids entre 0,1 et 500 kilos.", "erreur");
      return;
    }
    if (!types.length) {
      message("message-declaration", "Cochez au moins un type de déchets.", "erreur");
      return;
    }
    const bouton = formDeclaration.querySelector("button[type=submit]");
    bouton.disabled = true;
    try {
      const statut = await API.declarer({
        nom: val("dec-nom"), email: val("dec-email"), date: val("dec-date"), lieu: val("dec-lieu"), kg, types
      });
      const points = Math.round(kg * 10);
      message("message-declaration", statut === "validée"
        ? `Merci ! ${nombreFr(kg)} kg sont ajoutés au compteur de l'association.`
        : `Merci ! Votre déclaration de ${nombreFr(kg)} kg est bien reçue. Dès qu'un organisateur l'aura vérifiée,
           vous gagnerez ${points} points et le compteur de l'accueil sera mis à jour.`, "succes");
      formDeclaration.reset();
      document.getElementById("dec-date").value = API.aujourdhui();
      if (!blocEspace.hidden) await rendreDeclarations();
    } catch (err) {
      message("message-declaration", e(err.message), "erreur");
    } finally {
      bouton.disabled = false;
    }
  });

  document.getElementById("form-points").addEventListener("submit", async (ev) => {
    ev.preventDefault();
    try {
      const { points, enAttente } = await API.mesPoints(document.getElementById("pts-email").value);
      const prochain = (typeof PALIERS !== "undefined" ? PALIERS : []).find((p) => p.points > points);
      const attente = enAttente ? `<br>${enAttente} déclaration${enAttente > 1 ? "s" : ""} en attente de vérification.` : "";
      const suite = prochain ? `<br>Encore ${prochain.points - points} points pour : ${e(prochain.recompense.toLowerCase())}.` : "<br>Vous avez atteint le dernier palier, bravo !";
      message("message-points", `<span class="points-total">${points}</span> points${attente}${suite}`, "info");
    } catch (err) {
      message("message-points", e(err.message), "erreur");
    }
  });

  /* Organisateur : vérifier les déclarations */
  async function rendreDeclarations() {
    const zone = document.getElementById("org-declarations");
    try {
      const liste = await API.declarations();
      if (!liste.length) { zone.innerHTML = "<p>Aucune déclaration pour le moment.</p>"; return; }
      zone.innerHTML = `<ul class="declarations">${liste.map((d) => `
        <li class="declaration statut-${d.statut === "en attente" ? "attente" : d.statut === "validée" ? "validee" : "refusee"}">
          <div><strong>${nombreFr(d.kg)} kg</strong> — ${e(d.lieu)}, ${API.formaterDate(d.date)}<br>
          ${e((d.types || []).join(", "))} · par ${e(d.nom)}</div>
          ${d.statut === "en attente"
            ? `<div class="declaration-actions">
                 <button type="button" class="btn btn-primaire" data-id="${d.id}" data-statut="validée">Valider</button>
                 <button type="button" class="btn btn-contour" data-id="${d.id}" data-statut="refusée">Refuser</button>
               </div>`
            : `<span class="badge">${e(d.statut)}</span>`}
        </li>`).join("")}</ul>`;
    } catch (err) {
      zone.innerHTML = `<div class="message message-erreur">${e(err.message)}</div>`;
    }
  }

  document.getElementById("org-declarations").addEventListener("click", async (ev) => {
    const bouton = ev.target.closest("button[data-id]");
    if (!bouton) return;
    bouton.disabled = true;
    try {
      await API.changerStatutDeclaration(Number(bouton.dataset.id), bouton.dataset.statut);
      await rendreDeclarations();
    } catch (err) {
      message("message-organisateur", e(err.message), "erreur");
      bouton.disabled = false;
    }
  });

  /* ---------- Démarrage ---------- */
  recharger()
    .then(() => {
      const demande = Number(new URLSearchParams(location.search).get("collecte"));
      if (demande) choisirCollecte(demande);
    })
    .catch((err) => { zoneListe.innerHTML = `<div class="message message-erreur">${e(err.message)}</div>`; })
    .finally(() => API.session().then(afficherEspace).catch(() => afficherEspace(null)));
})();
