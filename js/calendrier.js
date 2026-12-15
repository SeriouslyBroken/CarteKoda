/* ============================================================
   Page Calendrier — liste des collectes (PB-11),
   inscription avec choix de rôle (PB-12),
   accès organisateur simple (PB-19)
   Les inscriptions sont conservées en localStorage (données fictives + inscriptions réelles du visiteur)
   ============================================================ */

(function () {
  "use strict";

  const CLE_INSCRIPTIONS = "koda_inscriptions";
  const selectCollecte = document.getElementById("ins-collecte");
  const selectRole = document.getElementById("ins-role");

  /* ---------- Inscriptions enregistrées localement ---------- */
  function chargerInscriptions() {
    try { return JSON.parse(localStorage.getItem(CLE_INSCRIPTIONS)) || []; }
    catch { return []; }
  }
  function enregistrerInscription(inscription) {
    const liste = chargerInscriptions();
    liste.push(inscription);
    localStorage.setItem(CLE_INSCRIPTIONS, JSON.stringify(liste));
  }
  function appliquerInscriptions() {
    chargerInscriptions().forEach((ins) => {
      const collecte = COLLECTES.find((c) => c.id === ins.collecteId);
      if (!collecte) return;
      const role = collecte.roles[ins.roleIndex];
      if (role && role.inscrits < role.places) {
        role.inscrits += 1;
        collecte.inscrits += 1;
      }
    });
  }
  appliquerInscriptions();

  const collectesDisponibles = () =>
    COLLECTES.filter((c) => c.statut !== "complète" && c.statut !== "terminée" && placesRestantes(c) > 0);

  function placesRestantes(c) { return c.places - c.inscrits; }
  function collecteComplete(c) { return c.statut === "complète" || placesRestantes(c) <= 0; }

  /* ---------- Rendu de la liste des collectes (PB-11) ---------- */
  function rendreListe() {
    document.getElementById("calendrier-liste").innerHTML = COLLECTES
      .slice()
      .sort((a, b) => a.date.localeCompare(b.date))
      .map((c) => {
        const pleine = collecteComplete(c);
        const roles = c.roles.map((r) =>
          `<span class="role-chip">${r.nom} : ${r.inscrits}/${r.places}</span>`).join("");
        return `
        <article class="collecte ${pleine ? "pleine" : ""}">
          <div class="collecte-entete">
            <h3>${c.titre}</h3>
            <span class="badge ${pleine ? "badge-complet" : "badge-venir"}">
              ${pleine ? "Complète" : "Places disponibles"}
            </span>
          </div>
          <dl class="details-collecte">
            <div><dt>Date</dt><dd>${formaterDate(c.date)}</dd></div>
            <div><dt>Horaire</dt><dd>${c.heureDebut} – ${c.heureFin}</dd></div>
            <div><dt>Lieu</dt><dd>${c.lieu}</dd></div>
            <div><dt>Places restantes</dt><dd>${placesRestantes(c)} sur ${c.places}</dd></div>
            <div><dt>Marées</dt><dd>${c.maree}</dd></div>
            <div><dt>Matériel</dt><dd>${c.materiel}</dd></div>
          </dl>
          <div class="roles" aria-label="Rôles proposés">${roles}</div>
          ${pleine ? "" : `<p style="margin-top:1rem;"><button class="btn btn-primaire" data-inscrire="${c.id}">S'inscrire à cette collecte</button></p>`}
        </article>`;
      })
      .join("");
  }
  rendreListe();

  /* Boutons « S'inscrire » → pré-remplissent le formulaire */
  document.getElementById("calendrier-liste").addEventListener("click", (e) => {
    const bouton = e.target.closest("[data-inscrire]");
    if (!bouton) return;
    selectCollecte.value = bouton.dataset.inscrire;
    remplirRoles();
    document.getElementById("inscription-titre").scrollIntoView({ behavior: "smooth" });
    document.getElementById("ins-nom").focus();
  });

  /* ---------- Formulaire d'inscription (PB-12) ---------- */
  function remplirSelects() {
    const dispo = collectesDisponibles();
    selectCollecte.innerHTML = dispo.map((c) =>
      `<option value="${c.id}">${c.titre} — ${formaterDate(c.date)} (${c.lieu})</option>`).join("");
    remplirRoles();
  }

  function remplirRoles() {
    const collecte = COLLECTES.find((c) => c.id === parseInt(selectCollecte.value, 10));
    if (!collecte) { selectRole.innerHTML = ""; return; }
    const rolesDispo = collecte.roles
      .map((r, i) => ({ ...r, index: i }))
      .filter((r) => r.inscrits < r.places);
    selectRole.innerHTML = rolesDispo.length
      ? rolesDispo.map((r) =>
          `<option value="${r.index}">${r.nom} — ${r.places - r.inscrits} place(s) restante(s)</option>`).join("")
      : `<option value="">Aucun rôle disponible pour cette collecte</option>`;
  }

  selectCollecte.addEventListener("change", remplirRoles);
  remplirSelects();

  document.getElementById("form-inscription").addEventListener("submit", (e) => {
    e.preventDefault();
    const zone = document.getElementById("message-inscription");

    const collecte = COLLECTES.find((c) => c.id === parseInt(selectCollecte.value, 10));
    const nom = document.getElementById("ins-nom").value.trim();
    const email = document.getElementById("ins-email").value.trim();
    const indexRole = parseInt(selectRole.value, 10);

    if (!collecte || !nom || !email || Number.isNaN(indexRole)) {
      zone.innerHTML = `<div class="message message-erreur">Merci de remplir tous les champs obligatoires et de choisir un rôle.</div>`;
      return;
    }

    const role = collecte.roles[indexRole];
    if (!role || role.inscrits >= role.places) {
      zone.innerHTML = `<div class="message message-erreur">Désolé, ce rôle n'a plus de place disponible pour cette collecte.</div>`;
      return;
    }

    /* Enregistrement local (localStorage) — simulacre du backend */
    role.inscrits += 1;
    collecte.inscrits += 1;
    enregistrerInscription({ collecteId: collecte.id, roleIndex: indexRole, nom, email, date: new Date().toISOString() });

    /* ACC-6 : message de confirmation clair */
    zone.innerHTML = `
      <div class="message message-succes">
        Inscription confirmée !<br>
        <strong>${nom}</strong> est inscrit·e à la collecte
        « ${collecte.titre} » du ${formaterDate(collecte.date)}
        (${collecte.heureDebut} – ${collecte.heureFin}, ${collecte.lieu})
        en tant que <strong>${role.nom}</strong>.<br>
        Un e-mail de confirmation a été envoyé à ${email}.
      </div>`;

    e.target.reset();
    remplirSelects();
    rendreListe();
  });

  /* ---------- Espace organisateur (PB-19, version simple) ---------- */
  /* Mot de passe fictif pour le MVP — à remplacer par une vraie auth */
  const MDP_ORGANISATEUR = "koda2026";

  document.getElementById("form-organisateur").addEventListener("submit", (e) => {
    e.preventDefault();
    const mdp = document.getElementById("org-mdp").value;
    const zone = document.getElementById("message-organisateur");

    if (mdp === MDP_ORGANISATEUR) {
      const resumes = COLLECTES.map((c) => {
        const roles = c.roles.map((r) => `${r.nom} : ${r.inscrits}/${r.places}`).join(" · ");
        return `<li><strong>${c.titre}</strong> — ${formaterDate(c.date)} (${c.lieu})<br>Inscrits : ${c.inscrits}/${c.places} — ${roles}</li>`;
      }).join("");
      zone.innerHTML = `
        <div class="message message-succes">
          Accès autorisé. Voici les inscrits par collecte (pour prévoir le matériel) :
          <ul>${resumes}</ul>
          <em>Fonctions à venir : saisie du bilan (PB-15), fiche jour J (PB-24), suivi du matériel (PB-28).</em>
        </div>`;
    } else {
      zone.innerHTML = `<div class="message message-erreur">Mot de passe incorrect. Réservé aux membres de l'association.</div>`;
    }
  });

  /* ---------- Helper ---------- */
  function formaterDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }
})();
