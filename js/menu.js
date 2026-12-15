/* ============================================================
   Menu commun et pied de page — injectés sur toutes les pages
   ACC-5 : menu identique et toujours visible sur toutes les pages
   ============================================================ */

(function () {
  "use strict";

  /* Détection de la page courante pour surligner le lien actif */
  const chemin = window.location.pathname.split("/").pop() || "index.html";

  const LIENS = [
    { href: "index.html", label: "Accueil" },
    { href: "carte.html", label: "Carte" },
    { href: "calendrier.html", label: "Calendrier" },
    { href: "asso.html", label: "Association" },
    { href: "forum.html", label: "Forum" }
  ];

  /* ---------- En-tête ---------- */
  const entete = document.getElementById("entete");
  if (entete) {
    const header = document.createElement("header");
    header.className = "entete";

    const navItems = LIENS.map((lien) => {
      const actif = chemin === lien.href ? " actif" : "";
      return `<li><a href="${lien.href}" class="${actif.trim()}"${actif ? ' aria-current="page"' : ""}>${lien.label}</a></li>`;
    }).join("");

    header.innerHTML = `
      <div class="entete-interieur">
        <a class="logo" href="index.html">
          <svg width="34" height="42" viewBox="0 0 34 42" aria-hidden="true">
            <path d="M17 2 9 14h16z" fill="#13263b"/>
            <rect x="9" y="16" width="16" height="8" fill="#e2571c"/>
            <rect x="9" y="24" width="16" height="8" fill="#13263b"/>
            <path d="M1 38q4-4 8 0t8 0 8 0 8 0" stroke="#13263b" stroke-width="2.5" fill="none"/>
          </svg>
          <span>Zéro Déchets<small>en rade de Brest</small></span>
        </a>
        <nav class="nav-principal" aria-label="Menu principal">
          <ul>${navItems}</ul>
        </nav>
      </div>`;

    entete.appendChild(header);
  }

  /* ---------- Pied de page ---------- */
  const pied = document.getElementById("pied");
  if (pied) {
    const footer = document.createElement("footer");
    footer.className = "pied";
    footer.innerHTML = `
      <div class="pied-interieur">
        <div>
          <h3>Zéro Déchets en Rade de Brest</h3>
          <p>Association de ramassage des déchets marins.<br>
          ${ASSOCIATION.contact.adresse}</p>
        </div>
        <div>
          <h3>Contact</h3>
          <p><a href="mailto:${ASSOCIATION.contact.email}">${ASSOCIATION.contact.email}</a><br>
          ${ASSOCIATION.contact.telephone}</p>
        </div>
        <div>
          <h3>Site réalisé par</h3>
          <p>KODA — Nous nous adapterons à tous vos besoins !</p>
        </div>
      </div>`;

    pied.appendChild(footer);
  }
})();
