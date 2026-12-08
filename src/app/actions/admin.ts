"use server";

import { createAdminClient } from "@/lib/supabase/server";
import { createClient } from "@/lib/supabase/server";
import { revalidatePath } from "next/cache";
import { sanitizeText } from "@/lib/sanitize";
import { getValidPaypalUrl, PAYPAL_URL_ERROR } from "@/lib/paypal";
import {
  getAnnouncementImagePath,
  getValidAnnouncementImageUrl,
} from "@/lib/announcement-images";

/** Vérifie que l'utilisateur est bien authentifié */
async function requireAuth() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) throw new Error("Non autorisé");
  return user;
}

// ─── ANNONCES ───
interface AnnonceInput {
  titre: string;
  contenu: string;
  imageUrl?: string | null;
}

/** Valide l'URL optionnelle d'une image d'annonce.
 * Quoi : n'autorise que les images stockées dans galerie/annonces sur le projet Supabase.
 * Input : l'URL candidate, éventuellement vide.
 * Output : l'URL validée ou null lorsqu'aucune image n'est fournie.
 * Effets de bord : lit la variable d'environnement Supabase et peut lever une erreur explicite.
 */
function getSafeAnnouncementImageUrl(imageUrl?: string | null): string | null {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  if (!supabaseUrl) throw new Error("Configuration Supabase manquante.");

  const validUrl = getValidAnnouncementImageUrl(imageUrl, supabaseUrl);
  if (imageUrl?.trim() && !validUrl) throw new Error("URL d’image non autorisée.");

  return validUrl;
}

/** Crée une annonce publiée avec son image optionnelle.
 * Quoi : valide et enregistre le titre, le contenu et l'URL d'image.
 * Input : les champs du formulaire administrateur.
 * Output : un résultat indiquant le succès ou l'erreur rencontrée.
 * Effets de bord : vérifie la session, écrit dans Supabase et invalide la page publique.
 */
export async function createAnnonce(data: AnnonceInput) {
  await requireAuth();
  const titre   = sanitizeText(data.titre,   200);
  const contenu = sanitizeText(data.contenu, 5000);
  if (!titre || !contenu) return { success: false, error: "Titre et contenu obligatoires." };

  try {
    const imageUrl = getSafeAnnouncementImageUrl(data.imageUrl);
    const supabase = await createAdminClient();
    const { error } = await supabase
      .from("annonces")
      .insert({ titre, contenu, image_url: imageUrl, publie: true });
    if (error) return { success: false, error: error.message };
    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Image invalide." };
  }
}

/** Modifie une annonce et remplace éventuellement son image.
 * Quoi : met à jour les champs puis supprime l'ancienne image devenue inutile.
 * Input : l'identifiant de l'annonce et les nouveaux champs.
 * Output : un résultat indiquant le succès ou l'erreur rencontrée.
 * Effets de bord : lit/écrit dans Supabase, supprime éventuellement un fichier et invalide la page.
 */
export async function updateAnnonce(id: string, data: AnnonceInput) {
  await requireAuth();
  const titre   = sanitizeText(data.titre,   200);
  const contenu = sanitizeText(data.contenu, 5000);
  if (!titre || !contenu) return { success: false, error: "Champs obligatoires." };

  try {
    const imageUrl = getSafeAnnouncementImageUrl(data.imageUrl);
    const supabase = await createAdminClient();
    const { data: currentAnnonce, error: readError } = await supabase
      .from("annonces")
      .select("image_url")
      .eq("id", id)
      .single();
    if (readError) return { success: false, error: readError.message };

    const { error } = await supabase
      .from("annonces")
      .update({ titre, contenu, image_url: imageUrl })
      .eq("id", id);
    if (error) return { success: false, error: error.message };

    if (currentAnnonce.image_url && currentAnnonce.image_url !== imageUrl) {
      const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
      const oldPath = getAnnouncementImagePath(currentAnnonce.image_url, supabaseUrl);
      if (oldPath) {
        const { error: removeError } = await supabase.storage.from("galerie").remove([oldPath]);
        if (removeError) console.error("[updateAnnonce] Ancienne image non supprimée :", removeError.message);
      }
    }

    revalidatePath("/");
    return { success: true };
  } catch (error) {
    return { success: false, error: error instanceof Error ? error.message : "Image invalide." };
  }
}

/** Supprime une annonce et son image associée.
 * Quoi : retire la ligne en base puis nettoie son fichier dans Supabase Storage.
 * Input : l'identifiant de l'annonce.
 * Output : un résultat indiquant le succès ou l'erreur rencontrée.
 * Effets de bord : lit/écrit dans Supabase, supprime éventuellement un fichier et invalide la page.
 */
export async function deleteAnnonce(id: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const { data: annonce, error: readError } = await supabase
    .from("annonces")
    .select("image_url")
    .eq("id", id)
    .single();
  if (readError) return { success: false, error: readError.message };

  const { error } = await supabase.from("annonces").delete().eq("id", id);
  if (error) return { success: false, error: error.message };

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const imagePath = getAnnouncementImagePath(annonce?.image_url, supabaseUrl);
  if (imagePath) {
    const { error: removeError } = await supabase.storage.from("galerie").remove([imagePath]);
    if (removeError) console.error("[deleteAnnonce] Image non supprimée :", removeError.message);
  }

  revalidatePath("/");
  return { success: true };
}

// ─── GALERIE ───
export async function deletePhoto(id: string, url: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const path = url.split("/storage/v1/object/public/galerie/")[1];
  if (path) await supabase.storage.from("galerie").remove([decodeURIComponent(path)]);
  const { error } = await supabase.from("galerie").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  return { success: true };
}

// ─── FAQ ───
export async function createFaq(data: { question: string; reponse: string; ordre: number }) {
  await requireAuth();
  const question = sanitizeText(data.question, 300);
  const reponse  = sanitizeText(data.reponse,  2000);
  if (!question || !reponse) return { success: false, error: "Question et réponse obligatoires." };

  const supabase = await createAdminClient();
  const { error } = await supabase.from("faq").insert({ question, reponse, ordre: data.ordre });
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  return { success: true };
}

export async function updateFaq(id: string, data: { question: string; reponse: string }) {
  await requireAuth();
  const question = sanitizeText(data.question, 300);
  const reponse  = sanitizeText(data.reponse,  2000);
  if (!question || !reponse) return { success: false, error: "Champs obligatoires." };

  const supabase = await createAdminClient();
  const { error } = await supabase.from("faq").update({ question, reponse }).eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  return { success: true };
}

export async function deleteFaq(id: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const { error } = await supabase.from("faq").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  return { success: true };
}

// ─── CONTENU SITE ───
const ALLOWED_CONTENT_IDS = [
  "hero_titre", "hero_subtitle", "hero_description", "hero_tags",
  "apropos_texte", "stats_benevoles", "stats_maraudes", "stats_actions", "stats_partenariats",
  "rejoindre_label", "rejoindre_titre", "rejoindre_texte", "rejoindre_conditions_titre",
  "rejoindre_condition_1", "rejoindre_condition_2", "rejoindre_condition_3",
  "rejoindre_cta_texte", "rejoindre_bouton_texte", "google_form_url",
  "rejoindre_questions_texte", "rejoindre_contact_texte",
  "contact_titre", "contact_texte", "instagram_handle", "telephone", "email",
  "don_titre", "don_texte", "paypal_link", "footer_description",
];

/** Enregistre un texte éditable du site.
 * Quoi : crée ou met à jour une valeur autorisée dans site_content.
 * Input : l'identifiant whitelisté du texte et sa nouvelle valeur.
 * Output : un résultat indiquant le succès ou l'erreur rencontrée.
 * Effets de bord : vérifie la session, écrit dans Supabase et invalide la page publique.
 */
export async function updateSiteContent(id: string, valeur: string) {
  await requireAuth();
  // Whitelist des IDs autorisés (protection contre injection de clés arbitraires)
  if (!ALLOWED_CONTENT_IDS.includes(id)) {
    return { success: false, error: "Champ non autorisé." };
  }
  let safeValeur: string;
  if (id === "paypal_link") {
    // Vide autorisé (désactive le bouton de don) ; sinon https + domaine PayPal obligatoire
    if (valeur.trim() === "") {
      safeValeur = "";
    } else {
      const validUrl = getValidPaypalUrl(valeur);
      if (!validUrl) return { success: false, error: PAYPAL_URL_ERROR };
      safeValeur = validUrl;
    }
  } else {
    safeValeur = sanitizeText(valeur, 3000);
  }
  const supabase = await createAdminClient();
  const { error } = await supabase
    .from("site_content")
    .upsert(
      { id, valeur: safeValeur, updated_at: new Date().toISOString() },
      { onConflict: "id" },
    );
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  revalidatePath("/faire-un-don");
  return { success: true };
}

// ─── MESSAGES ───
export async function markMessageLu(id: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const { error } = await supabase.from("messages").update({ lu: true }).eq("id", id);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

export async function deleteMessage(id: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const { error } = await supabase.from("messages").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  return { success: true };
}

// ─── AVIS ───
/** Change le statut de modération d'un avis (publier / masquer / remettre en attente). */
export async function setAvisStatut(id: string, statut: "en_attente" | "publie" | "masque") {
  await requireAuth();
  if (!["en_attente", "publie", "masque"].includes(statut)) return { success: false, error: "Statut invalide." };
  const supabase = await createAdminClient();
  const { error } = await supabase.from("avis").update({ statut }).eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  revalidatePath("/avis");
  return { success: true };
}

/** Supprime définitivement un avis. */
export async function deleteAvis(id: string) {
  await requireAuth();
  const supabase = await createAdminClient();
  const { error } = await supabase.from("avis").delete().eq("id", id);
  if (error) return { success: false, error: error.message };
  revalidatePath("/");
  revalidatePath("/avis");
  return { success: true };
}
