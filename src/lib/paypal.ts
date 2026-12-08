/**
 * Validation du lien de don PayPal.
 * Utilisé côté serveur (action admin) et côté client (formulaire) pour garder le même comportement.
 */

const PAYPAL_HOSTS = ["paypal.com", "paypal.me"];

export const PAYPAL_URL_ERROR =
  "Lien PayPal invalide : il doit commencer par https:// et pointer vers paypal.com ou paypal.me.";

/** Retourne l'URL PayPal normalisée si elle est valide (https + domaine PayPal), sinon null. */
export function getValidPaypalUrl(input?: string | null): string | null {
  const value = input?.trim();
  if (!value || value.length > 500) return null;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:" || url.username || url.password) return null;
    const host = url.hostname.toLowerCase();
    const ok = PAYPAL_HOSTS.some((h) => host === h || host.endsWith(`.${h}`));
    return ok ? url.toString() : null;
  } catch {
    return null;
  }
}
