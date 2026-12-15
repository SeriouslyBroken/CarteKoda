/* ============================================================
   Connexion à Supabase
   Remplir avec les valeurs de Supabase : Project Settings > API
   (« Project URL » et clé « anon public »).

   La clé « anon » est faite pour être publique : ce sont les règles
   d'accès (RLS) de supabase/schema.sql qui protègent les données.
   Ne jamais mettre ici la clé « service_role ».

   Laissé vide : le site tourne en mode démonstration, avec les
   données fictives de js/data.js gardées dans le navigateur.
   ============================================================ */

window.KODA_CONFIG = {
  supabaseUrl: "",
  supabaseAnonKey: ""
};
