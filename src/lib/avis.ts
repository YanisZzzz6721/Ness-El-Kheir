/** Nom affiché publiquement : "Prénom N." (protège la vie privée) */
export function displayName(prenom: string, nom: string): string {
  const initiale = nom.trim().charAt(0).toUpperCase();
  return initiale ? `${prenom.trim()} ${initiale}.` : prenom.trim();
}

/** Date au format français, ex. "8 décembre 2026" */
export function formatAvisDate(iso: string): string {
  return new Date(iso).toLocaleDateString("fr-FR", { day: "numeric", month: "long", year: "numeric" });
}
