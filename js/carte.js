/* ============================================================
   Page Carte — Leaflet + OpenStreetMap (PB-06 à PB-09)
   - affichage des collectes prévues (PB-07)
   - affichage des zones signalées (PB-09)
   - signalement d'une zone sale (PB-08)
   ============================================================ */

(function () {
  "use strict";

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
      html: `<div style="background:#e08a00;width:28px;height:28px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:3px solid #0b3d5c;"></div>`,
      iconSize: [28, 28],
      iconAnchor: [14, 28],
      popupAnchor: [0, -28]
    });
  }

  function iconeSignalement(statut) {
    const couleur = statut === "traitée" ? "#1e7a4f" : "#b3261e";
    return L.divIcon({
      className: "",
      html: `<div style="background:${couleur};width:22px;height:22px;border-radius:50%;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4);"></div>`,
      iconSize: [22, 22],
      iconAnchor: [11, 11],
      popupAnchor: [0, -11]
    });
  }

  /* ---------- Collectes prévues (PB-07) ---------- */
  COLLECTES.filter((c) => c.statut !== "terminée").forEach((c) => {
    const roles = c.roles.map((r) => `${r.nom} : ${r.inscrits}/${r.places}`).join("<br>");
    L.marker([c.lat, c.lng], { icon: iconeCollecte() })
      .addTo(CARTE)
      .bindPopup(`
        <strong>${c.titre}</strong><br>
        ${formaterDate(c.date)} · ${c.heureDebut} – ${c.heureFin}<br>
        ${c.lieu}<br>
        Places : ${c.inscrits}/${c.places}<br>
        ${roles}<br>
        ${c.maree}<br>
        <a href="calendrier.html">S'inscrire à cette collecte</a>`);
  });

  /* ---------- Zones signalées (PB-09) ---------- */
  SIGNALEMENTS.forEach((s) => {
    L.marker([s.lat, s.lng], { icon: iconeSignalement(s.statut) })
      .addTo(CARTE)
      .bindPopup(`
        <strong>Zone signalée le ${formaterDate(s.date)}</strong><br>
        ${s.description}<br>
        <em>Statut : ${s.statut}</em>`);
  });

  /* ---------- Signalement (PB-08) ---------- */
  const form = document.getElementById("form-signalement");
  const zoneMessage = document.getElementById("message-signalement");
  const champLat = document.getElementById("sig-lat");
  const champLng = document.getElementById("sig-lng");
  let marqueurTmp = null;

  CARTE.on("click", (e) => {
    const { lat, lng } = e.latlng;
    champLat.value = lat.toFixed(5);
    champLng.value = lng.toFixed(5);

    if (marqueurTmp) CARTE.removeLayer(marqueurTmp);
    marqueurTmp = L.marker([lat, lng], { icon: iconeSignalement("à traiter") })
      .addTo(CARTE)
      .bindPopup("Position du signalement")
      .openPopup();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();

    if (!champLat.value || !champLng.value) {
      afficherMessage(
        "Merci de cliquer d'abord sur la carte pour indiquer la position de la zone sale.",
        "erreur"
      );
      return;
    }

    const description = document.getElementById("sig-description").value.trim();
    if (!description) {
      afficherMessage("Merci de décrire les déchets que vous avez repérés.", "erreur");
      return;
    }

    /* Pour le MVP : données fictives, pas de backend.
       Le signalement est ajouté à la carte en attendant Supabase. */
    const nouveau = {
      id: SIGNALEMENTS.length + 1,
      lat: parseFloat(champLat.value),
      lng: parseFloat(champLng.value),
      description,
      date: new Date().toISOString().slice(0, 10),
      statut: "à traiter"
    };
    SIGNALEMENTS.push(nouveau);

    if (marqueurTmp) CARTE.removeLayer(marqueurTmp);
    L.marker([nouveau.lat, nouveau.lng], { icon: iconeSignalement("à traiter") })
      .addTo(CARTE)
      .bindPopup(`<strong>Nouveau signalement</strong><br>${nouveau.description}`);

    form.reset();
    afficherMessage(
      "Merci ! Votre signalement a bien été envoyé. Les bénévoles le prendront en compte pour organiser les prochaines collectes.",
      "succes"
    );
  });

  function afficherMessage(texte, type) {
    zoneMessage.innerHTML = `<div class="message message-${type === "succes" ? "succes" : "erreur"}">${texte}</div>`;
  }

  function formaterDate(iso) {
    const d = new Date(iso + "T00:00:00");
    return d.toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long" });
  }
})();
