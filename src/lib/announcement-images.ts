const ANNOUNCEMENTS_FOLDER = "annonces/";
const PUBLIC_STORAGE_PREFIX = "/storage/v1/object/public/galerie/";
const MAX_IMAGE_SIZE_BYTES = 8 * 1024 * 1024;

const IMAGE_EXTENSIONS: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

interface ImageCandidate {
  size: number;
  type: string;
}

/** Valide une image sélectionnée avant son envoi.
 * Quoi : contrôle le format et la taille maximale d'une image d'annonce.
 * Input : un objet contenant le type MIME et la taille en octets.
 * Output : un message d'erreur en français, ou null si l'image est valide.
 * Effets de bord : aucun (fonction pure).
 */
export function getAnnouncementImageError(image: ImageCandidate): string | null {
  if (!IMAGE_EXTENSIONS[image.type]) {
    return "Format non accepté. Utilisez une image JPG, PNG ou WEBP.";
  }

  if (image.size <= 0) return "Cette image est vide.";
  if (image.size > MAX_IMAGE_SIZE_BYTES) return "L’image dépasse la taille maximale de 8 Mo.";

  return null;
}

/** Construit un chemin de stockage sûr et indépendant du nom du fichier.
 * Quoi : génère le chemin Supabase d'une nouvelle image d'annonce.
 * Input : le type MIME validé de l'image.
 * Output : un chemin situé dans le dossier annonces/.
 * Effets de bord : utilise crypto.randomUUID pour générer un identifiant unique.
 */
export function createAnnouncementImagePath(mimeType: string): string {
  const extension = IMAGE_EXTENSIONS[mimeType];
  if (!extension) throw new Error("Format d’image non accepté.");

  return `${ANNOUNCEMENTS_FOLDER}${crypto.randomUUID()}.${extension}`;
}

/** Vérifie qu'une URL pointe vers une image d'annonce du projet Supabase.
 * Quoi : protège les actions serveur contre une URL externe ou un chemin détourné.
 * Input : l'URL candidate et l'URL publique du projet Supabase.
 * Output : l'URL normalisée, ou null si elle n'est pas autorisée.
 * Effets de bord : aucun (fonction pure).
 */
export function getValidAnnouncementImageUrl(
  imageUrl: string | null | undefined,
  supabaseUrl: string,
): string | null {
  const candidate = imageUrl?.trim();
  if (!candidate) return null;

  try {
    const parsedUrl = new URL(candidate);
    const projectUrl = new URL(supabaseUrl);
    if (parsedUrl.origin !== projectUrl.origin) return null;
    if (!parsedUrl.pathname.startsWith(`${PUBLIC_STORAGE_PREFIX}${ANNOUNCEMENTS_FOLDER}`)) {
      return null;
    }

    const relativePath = decodeURIComponent(parsedUrl.pathname.slice(PUBLIC_STORAGE_PREFIX.length));
    const segments = relativePath.split("/");
    if (segments.some((segment) => segment === "." || segment === ".." || segment === "")) {
      return null;
    }

    return parsedUrl.toString();
  } catch {
    return null;
  }
}

/** Extrait le chemin Supabase d'une image d'annonce autorisée.
 * Quoi : convertit une URL publique validée en chemin utilisable pour la suppression Storage.
 * Input : l'URL candidate et l'URL publique du projet Supabase.
 * Output : un chemin annonces/..., ou null si l'URL est invalide.
 * Effets de bord : aucun (fonction pure).
 */
export function getAnnouncementImagePath(
  imageUrl: string | null | undefined,
  supabaseUrl: string,
): string | null {
  const validUrl = getValidAnnouncementImageUrl(imageUrl, supabaseUrl);
  if (!validUrl) return null;

  return decodeURIComponent(new URL(validUrl).pathname.slice(PUBLIC_STORAGE_PREFIX.length));
}
