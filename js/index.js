/* ============================================================
   Page Accueil : prochaine sortie, carnet de bord (PB-04),
   prochaines sorties et signalements récents
   ============================================================ */

(function () {
  "use strict";

  const MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  const nombre = (n) => n.toLocaleString("fr-FR");
  const jour = (iso) => new Date(iso + "T00:00:00");
  // "09:00" devient "9 h", "09:30" devient "9 h 30"
  const heure = (h) => { const [hh, mm] = h.split(":"); return `${parseInt(hh, 10)} h${mm !== "00" ? " " + mm : ""}`; };

  const aVenir = [...COLLECTES]
    .filter((c) => c.statut !== "terminée")
    .sort((a, b) => a.date.localeCompare(b.date));

  /* ---------- Ticket : la prochaine sortie avec des places ---------- */
  const prochaine = aVenir.find((c) => c.inscrits < c.places) || aVenir[0];
  if (prochaine) {
    const d = jour(prochaine.date);
    const libres = prochaine.places - prochaine.inscrits;
    const remplissage = Math.round((prochaine.inscrits / prochaine.places) * 100);
    document.getElementById("ticket").innerHTML = `
      <div class="ticket-haut">Prochaine sortie</div>
      <div class="ticket-corps">
        <div class="ticket-date">
          <span class="jour">${d.getDate()}</span>
          <span class="mois">${MOIS[d.getMonth()]} ${d.getFullYear()}</span>
        </div>
        <h2 id="ticket-titre">${prochaine.lieu}</h2>
        <p>${JOURS[d.getDay()]} · de ${heure(prochaine.heureDebut)} à ${heure(prochaine.heureFin)}</p>
        <div class="jauge" aria-hidden="true"><span style="width:${remplissage}%"></span></div>
        <p><strong>${libres} place${libres > 1 ? "s" : ""} libre${libres > 1 ? "s" : ""}</strong> sur ${prochaine.places}</p>
        <p class="maree">${prochaine.maree}</p>
        <a class="btn btn-secondaire" href="calendrier.html">Je m'inscris à cette sortie</a>
      </div>`;
  }

  /* ---------- Carnet de bord ---------- */
  const kg = STATISTIQUES.dechetsRamassesKg;
  document.getElementById("poids-total").innerHTML = `${nombre(kg)} <small>kg</small>`;
  // une bouteille d'eau en plastique de 50 cl pèse environ 20 g
  const bouteilles = Math.round(kg * 1000 / 20 / 1000) * 1000;
  document.getElementById("poids-equivalent").innerHTML =
    `ramassés sur la rade depuis 2001, soit le poids de <strong>${nombre(bouteilles)} bouteilles</strong> d'eau en plastique.`;

  const lignes = [
    ["Collectes organisées", STATISTIQUES.collectesOrganisees],
    ["Bénévoles venus au moins une fois", STATISTIQUES.benevolesActifs],
    ["Zones sales signalées par les habitants", STATISTIQUES.zonesSignalees],
    ["Plages suivies toute l'année", STATISTIQUES.plagesNettoyees],
    ["Années d'action", ASSOCIATION.annees]
  ];
  document.getElementById("releve").innerHTML = lignes.map(([libelle, valeur]) =>
    `<li><span>${libelle}</span><span class="pointilles" aria-hidden="true"></span><span class="nombre">${nombre(valeur)}</span></li>`
  ).join("");

  /* ---------- Prochaines sorties ---------- */
  document.getElementById("sorties").innerHTML = aVenir.slice(0, 4).map((c) => {
    const d = jour(c.date);
    const libres = c.places - c.inscrits;
    const etat = libres > 0
      ? `${libres} place${libres > 1 ? "s" : ""} libre${libres > 1 ? "s" : ""}`
      : `<span class="complet">Complet</span>`;
    return `
      <article class="sortie">
        <div class="quand"><b>${d.getDate()}</b>${MOIS[d.getMonth()]}</div>
        <div>
          <h3>${c.titre}</h3>
          <p>${c.lieu} · ${heure(c.heureDebut)} · ${etat}</p>
        </div>
        ${libres > 0 ? `<a class="btn btn-contour" href="calendrier.html">S'inscrire</a>` : ""}
      </article>`;
  }).join("");

  /* ---------- Signalements récents ---------- */
  const ETATS = { "à traiter": "À nettoyer", "collecte planifiée": "Collecte prévue", "traitée": "Nettoyé" };
  document.getElementById("signalements-liste").innerHTML = [...SIGNALEMENTS]
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 3)
    .map((s) => {
      const d = jour(s.date);
      return `
        <article class="signalement${s.statut === "traitée" ? " traitee" : ""}">
          <p class="etat">${ETATS[s.statut] || s.statut} · signalé le ${d.getDate()} ${MOIS[d.getMonth()]}</p>
          <p>${s.description}</p>
        </article>`;
    }).join("");
})();
