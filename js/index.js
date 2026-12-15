/* ============================================================
   Page Accueil — statistiques (PB-04), compteur (PB-16),
   aperçu des collectes et des signalements
   ============================================================ */

(function () {
  "use strict";

  /* ---------- Statistiques clés ---------- */
  const stats = [
    { valeur: ASSOCIATION.annees, label: "ans d'action sur la rade" },
    { valeur: STATISTIQUES.collectesOrganisees, label: "collectes organisées" },
    { valeur: STATISTIQUES.benevolesActifs, label: "bénévoles ont participé" },
    { valeur: STATISTIQUES.zonesSignalees, label: "zones signalées par les habitants" }
  ];

  document.getElementById("stats-grille").innerHTML = stats.map((s) => `
    <div class="carte carte-stat">
      <div class="valeur">${s.valeur}</div>
      <div class="label">${s.label}</div>
    </div>`).join("");

  /* ---------- Compteur de déchets ---------- */
  const kg = STATISTIQUES.dechetsRamassesKg;
  document.getElementById("compteur-poids").textContent =
    (kg / 1000).toLocaleString("fr-FR", { maximumFractionDigits: 2 }) + " t";
  document.getElementById("compteur-collectes").textContent =
    STATISTIQUES.collectesOrganisees;
  document.getElementById("compteur-benevoles").textContent =
    STATISTIQUES.benevolesActifs;

  /* ---------- Prochaines collectes (3 premières) ---------- */
  const prochaines = [...COLLECTES]
    .filter((c) => c.statut !== "terminée")
    .sort((a, b) => a.date.localeCompare(b.date))
    .slice(0, 3);

  document.getElementById("prochaines-liste").innerHTML = prochaines.map((c) => `
    <article class="collecte">
      <div class="collecte-entete">
        <h3>${c.titre}</h3>
        <span class="badge badge-venir">${c.statut === "complète" ? "Complète" : "Places disponibles"}</span>
      </div>
      <p><strong>${formaterDate(c.date)}</strong> · ${c.heureDebut} – ${c.heureFin}<br>
      ${c.lieu}</p>
      <a class="btn btn-secondaire" href="calendrier.html">S'inscrire à cette collecte</a>
    </article>`).join("");

  /* ---------- Signalements récents (3 derniers) ---------- */
  const recents = [...SIGNALEMENTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3);

  document.getElementById("signalements-liste").innerHTML = recents.map((s) => `
    <article class="collecte">
      <div class="collecte-entete">
        <h3>Zone signalée le ${formaterDate(s.date)}</h3>
        <span class="badge">${libelleStatut(s.statut)}</span>
      </div>
      <p>${s.description}</p>
    </article>`).join("");

  /* ---------- Helpers ---------- */
  function formaterDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", year: "numeric" });
  }

  function libelleStatut(statut) {
    if (statut === "à traiter") return "À traiter";
    if (statut === "collecte planifiée") return "Collecte planifiée";
    if (statut === "traitée") return "Traitée";
    return statut;
  }
})();
