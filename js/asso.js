/* ============================================================
   Page Association — présentation (PB-05), sensibilisation (PB-18),
   adhésion (PB-25), dons (PB-26/27)
   ============================================================ */

(function () {
  "use strict";

  const e = (t) => String(t == null ? "" : t)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

  /* ---------- Présentation ---------- */
  document.getElementById("texte-presentation").textContent = ASSOCIATION.histoire;

  /* ---------- Formulaire d'adhésion (PB-25) ---------- */
  document.getElementById("form-adherent").addEventListener("submit", (e) => {
    e.preventDefault();
    const nom = document.getElementById("adh-nom").value.trim();
    const email = document.getElementById("adh-email").value.trim();
    const zone = document.getElementById("message-adherent");

    if (!nom || !email) {
      zone.innerHTML = `<div class="message message-erreur">Merci de renseigner votre nom et votre e-mail.</div>`;
      return;
    }

    const demandes = JSON.parse(localStorage.getItem("koda_demandes_adhesion") || "[]");
    demandes.push({
      nom, email,
      ville: document.getElementById("adh-ville").value.trim(),
      motif: document.getElementById("adh-motif").value.trim(),
      date: new Date().toISOString()
    });
    localStorage.setItem("koda_demandes_adhesion", JSON.stringify(demandes));

    zone.innerHTML = `
      <div class="message message-succes">
        Merci ${e(nom)} ! Votre demande d'adhésion a bien été envoyée.
        Un membre de l'association vous recontactera à l'adresse ${e(email)}.
      </div>`;
    e.target.reset();
  });

  /* ---------- Dons (PB-26 / PB-27) ---------- */
  /* MVP : les liens sont des placeholders en attendant l'intégration HelloAsso */
  document.getElementById("lien-don-argent").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("message-don").innerHTML = `
      <div class="message message-info">
        Le paiement en ligne sera bientôt disponible via notre partenaire HelloAsso.
        En attendant, vous pouvez nous envoyer un don par chèque à l'adresse suivante :<br>
        <strong>${ASSOCIATION.contact.adresse}</strong> — à l'ordre de « ${ASSOCIATION.nom} ».
      </div>`;
  });

  document.getElementById("lien-don-materiel").addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById("message-don").innerHTML = `
      <div class="message message-info">
        Merci de votre générosité ! Pour proposer un don de matériel,
        écrivez-nous à <a href="mailto:${ASSOCIATION.contact.email}">${ASSOCIATION.contact.email}</a>
        ou contactez-nous au <strong>${ASSOCIATION.contact.telephone}</strong> pour organiser le dépôt.
      </div>`;
  });
})();
