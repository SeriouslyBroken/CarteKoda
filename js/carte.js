/* ============================================================
   Page Carte — Leaflet + OpenStreetMap (PB-06 à PB-09)
   - affichage des collectes prévues (PB-07)
   - affichage des zones signalées (PB-09)
   - signalement d'une zone sale (PB-08), enregistré via KodaAPI
   ============================================================ */

(function () {
  "use strict";

  const API = window.KodaAPI;
  const e = API.echapper;

  /* Centre de la rade de Brest */
  const CARTE = L.map("carte").setView([48.365, -4.49], 12);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    maxZoom: 19
  }).addTo(CARTE);

  /* Icônes simples (couleurs de la charte) */
  function iconeCollecte() {
    return L.divIcon({
      className: "",
      html: `<div style="background:#e2571c;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #13263b;"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -28]
    });
  }

  function iconeSignalement(statut) {
    const couleur = statut === "traitée" ? "#2d6a4c" : statut === "collecte planifiée" ? "#1f5675" : "#a5281b";
    return L.divIcon({
      className: "",
      html: `<div style="background:${couleur};width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -11]
    });
  }

  const zoneMessage = document.getElementById("message-signalement");
  function afficherMessage(texte, type) {
    zoneMessage.innerHTML = `<div class="message message-${type}">${e(texte)}</div>`;
  }

  API.bandeauDemo(document.querySelector("main"));

  /* ---------- Collectes prévues (PB-07) ---------- */
  API.collectes().then((collectes) => {
    collectes.forEach((c) => {
      const roles = c.roles.map((r) => `${e(r.nom)} : ${r.inscrits}/${r.places}`).join("<br>");
      const pleine = c.inscrits >= c.places;
      L.marker([c.lat, c.lng], { icon: iconeCollecte() })
        .addTo(CARTE)
        .bindPopup(`
          <strong>${e(c.titre)}</strong><br>
          ${API.formaterDate(c.date)} · ${e(c.heureDebut)} – ${e(c.heureFin)}<br>
          ${e(c.lieu)}<br>
          Places : ${c.inscrits}/${c.places}<br>
          ${roles}<br>
          ${e(c.maree)}<br>
          ${pleine ? "<em>Collecte complète</em>" : `<a href="calendrier.html?collecte=${c.id}">S'inscrire à cette collecte</a>`}`);
    });
  }).catch((err) => afficherMessage(err.message, "erreur"));

  /* ---------- Zones signalées (PB-09) ---------- */
  function ajouterSignalement(s) {
    L.marker([s.lat, s.lng], { icon: iconeSignalement(s.statut) })
      .addTo(CARTE)
      .bindPopup(`
        <strong>Zone signalée le ${API.formaterDate(s.date)}</strong><br>
        ${e(s.description)}<br>
        <em>Statut : ${e(s.statut)}</em>`);
  }

  API.signalements()
    .then((liste) => liste.forEach(ajouterSignalement))
    .catch((err) => afficherMessage(err.message, "erreur"));

  /* ---------- Signalement (PB-08) ---------- */
  const form = document.getElementById("form-signalement");
  const champLat = document.getElementById("sig-lat");
  const champLng = document.getElementById("sig-lng");
  const bouton = form.querySelector("button[type=submit]");
  let marqueurTmp = null;

  CARTE.on("click", (ev) => {
    const { lat, lng } = ev.latlng;
    champLat.value = lat.toFixed(5);
    champLng.value = lng.toFixed(5);

    if (marqueurTmp) CARTE.removeLayer(marqueurTmp);
    marqueurTmp = L.marker([lat, lng], { icon: iconeSignalement("à traiter") })
      .addTo(CARTE)
      .bindPopup("Position du signalement")
      .openPopup();
  });

  form.addEventListener("submit", async (ev) => {
    ev.preventDefault();

    if (!champLat.value || !champLng.value) {
      afficherMessage("Merci de cliquer d'abord sur la carte pour indiquer la position de la zone sale.", "erreur");
      return;
    }

    const description = document.getElementById("sig-description").value.trim();
    if (description.length < 3) {
      afficherMessage("Merci de décrire les déchets que vous avez repérés.", "erreur");
      return;
    }

    const lat = parseFloat(champLat.value);
    const lng = parseFloat(champLng.value);
    if (lat < 48.25 || lat > 48.45 || lng < -4.65 || lng > -4.25) {
      afficherMessage("Ce point est en dehors de la rade de Brest. Cliquez sur le littoral, entre Plouzané et Plougastel-Daoulas.", "erreur");
      return;
    }

    bouton.disabled = true;
    try {
      const nom = document.getElementById("sig-votre-nom").value.trim();
      await API.signaler({ lat, lng, description, nom });

      if (marqueurTmp) CARTE.removeLayer(marqueurTmp);
      marqueurTmp = null;
      ajouterSignalement({ lat, lng, description, date: API.aujourdhui(), statut: "à traiter" });

      form.reset();
      /* ACC-6 : message de confirmation clair */
      afficherMessage(
        "Merci ! Votre signalement a bien été envoyé. Les bénévoles le prendront en compte pour organiser les prochaines collectes.",
        "succes"
      );
    } catch (err) {
      afficherMessage(err.message, "erreur");
    } finally {
      bouton.disabled = false;
    }
  });
})();
