/* ============================================================
   Page Accueil : prochaine sortie, carnet de bord (PB-04),
   prochaines sorties et signalements récents.
   Collectes et signalements viennent de KodaAPI.
   ============================================================ */

(function () {
  "use strict";

  const API = window.KodaAPI;
  const e = API.echapper;
  const MOIS = ["janv.", "févr.", "mars", "avril", "mai", "juin", "juil.", "août", "sept.", "oct.", "nov.", "déc."];
  const JOURS = ["dim.", "lun.", "mar.", "mer.", "jeu.", "ven.", "sam."];
  const nombre = (n) => n.toLocaleString("fr-FR");
  const jour = (iso) => new Date(iso + "T00:00:00");
  // "09:00" devient "9 h", "09:30" devient "9 h 30"
  const heure = (h) => { const [hh, mm] = h.split(":"); return `${parseInt(hh, 10)} h${mm !== "00" ? " " + mm : ""}`; };
  const erreur = (id, err) => {
    document.getElementById(id).innerHTML = `<div class="message message-erreur">${e(err.message)}</div>`;
  };

  /* ---------- Compteur public (PB-16) ----------
     Historique de l'association (PB-03) + ramassages déclarés et
     validés par un organisateur depuis la mise en ligne (PB-15). */
  function afficherCompteur(enPlus) {
    const kg = Math.round(STATISTIQUES.dechetsRamassesKg + enPlus);
    document.getElementById("poids-total").innerHTML = `${nombre(kg)} <small>kg</small>`;
    // une bouteille d'eau en plastique de 50 cl pèse environ 20 g
    const bouteilles = Math.round(kg * 1000 / 20 / 1000) * 1000;
    const recent = enPlus > 0
      ? ` Dont <strong>${nombre(Math.round(enPlus * 10) / 10)} kg</strong> déclarés sur ce site depuis son ouverture.` : "";
    document.getElementById("poids-equivalent").innerHTML =
      `ramassés sur la rade depuis 2001, soit le poids de <strong>${nombre(bouteilles)} bouteilles</strong> d'eau en plastique.${recent}`;
  }
  afficherCompteur(0);
  API.totalDeclare().then(afficherCompteur).catch(() => {});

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

  /* ---------- Collectes : ticket et prochaines sorties ---------- */
  API.collectes().then((aVenir) => {
    const prochaine = aVenir.find((c) => c.inscrits < c.places) || aVenir[0];
    if (prochaine) {
      const d = jour(prochaine.date);
      const libres = prochaine.places - prochaine.inscrits;
      const remplissage = prochaine.places ? Math.round((prochaine.inscrits / prochaine.places) * 100) : 100;
      document.getElementById("ticket").innerHTML = `
        <div class="ticket-haut">Prochaine sortie</div>
        <div class="ticket-corps">
          <div class="ticket-date">
            <span class="jour">${d.getDate()}</span>
            <span class="mois">${MOIS[d.getMonth()]} ${d.getFullYear()}</span>
          </div>
          <h2 id="ticket-titre">${e(prochaine.lieu)}</h2>
          <p>${JOURS[d.getDay()]} · de ${heure(prochaine.heureDebut)} à ${heure(prochaine.heureFin)}</p>
          <div class="jauge" aria-hidden="true"><span style="width:${remplissage}%"></span></div>
          <p><strong>${libres} place${libres > 1 ? "s" : ""} libre${libres > 1 ? "s" : ""}</strong> sur ${prochaine.places}</p>
          ${prochaine.maree ? `<p class="maree">${e(prochaine.maree)}</p>` : ""}
          <a class="btn btn-secondaire" href="calendrier.html?collecte=${prochaine.id}">Je m'inscris à cette sortie</a>
        </div>`;
    } else {
      document.getElementById("ticket").innerHTML = `
        <div class="ticket-haut">Prochaine sortie</div>
        <div class="ticket-corps">
          <h2 id="ticket-titre">Bientôt annoncée</h2>
          <p>Aucune collecte n'est prévue pour le moment. Les prochaines dates seront publiées ici.</p>
          <a class="btn btn-secondaire" href="carte.html">Signaler une plage sale</a>
        </div>`;
    }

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
            <h3>${e(c.titre)}</h3>
            <p>${e(c.lieu)} · ${heure(c.heureDebut)} · ${etat}</p>
          </div>
          ${libres > 0 ? `<a class="btn btn-contour" href="calendrier.html?collecte=${c.id}">S'inscrire</a>` : ""}
        </article>`;
    }).join("") || "<p>Aucune sortie n'est prévue pour le moment.</p>";
  }).catch((err) => erreur("sorties", err));

  /* ---------- Signalements récents ---------- */
  const ETATS = { "à traiter": "À nettoyer", "collecte planifiée": "Collecte prévue", "traitée": "Nettoyé" };
  API.signalements().then((liste) => {
    document.getElementById("signalements-liste").innerHTML = liste
      .slice(0, 3)
      .map((s) => {
        const d = jour(s.date);
        return `
          <article class="signalement${s.statut === "traitée" ? " traitee" : ""}">
            <p class="etat">${e(ETATS[s.statut] || s.statut)} · signalé le ${d.getDate()} ${MOIS[d.getMonth()]}</p>
            <p>${e(s.description)}</p>
          </article>`;
      }).join("") || "<p>Aucune zone n'a encore été signalée. Vous avez repéré des déchets ? Signalez-les sur la carte.</p>";
  }).catch((err) => erreur("signalements-liste", err));
})();
