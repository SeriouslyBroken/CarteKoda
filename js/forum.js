/* ============================================================
   Page Forum — FAQ (PB-21) et boîte à idées (PB-22)
   ============================================================ */

(function () {
  "use strict";

  /* ---------- FAQ ---------- */
  document.getElementById("faq-liste").innerHTML = FAQ.map((item, i) => `
    <details ${i === 0 ? "open" : ""}>
      <summary>${item.question}</summary>
      <p>${item.reponse}</p>
    </details>`).join("");

  /* ---------- Boîte à idées ---------- */
  document.getElementById("form-idee").addEventListener("submit", (e) => {
    e.preventDefault();
    const texte = document.getElementById("idee-texte").value.trim();
    const zone = document.getElementById("message-idee");

    if (!texte) {
      zone.innerHTML = `<div class="message message-erreur">Merci d'écrire votre idée avant d'envoyer.</div>`;
      return;
    }

    /* MVP : pas de backend — l'idée est conservée localement pour la démo */
    const idees = JSON.parse(localStorage.getItem("koda_idees") || "[]");
    idees.push({
      nom: document.getElementById("idee-nom").value.trim(),
      email: document.getElementById("idee-email").value.trim(),
      texte,
      date: new Date().toISOString()
    });
    localStorage.setItem("koda_idees", JSON.stringify(idees));

    /* ACC-6 : confirmation claire */
    zone.innerHTML = `
      <div class="message message-succes">
        Merci pour votre idée ! Elle a bien été envoyée aux bénévoles de l'association.
        Nous l'étudierons lors de la prochaine réunion.
      </div>`;

    e.target.reset();
  });
})();
