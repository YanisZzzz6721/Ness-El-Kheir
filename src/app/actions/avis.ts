"use server";

import { headers } from "next/headers";
import { createAdminClient } from "@/lib/supabase/server";
import { sanitizeText } from "@/lib/sanitize";

interface AvisFormData {
  prenom:  string;
  nom:     string;
  contenu: string;
  note?:   number | null;
  /** Honeypot : doit rester vide (champ invisible pour les humains) */
  website?: string;
}

const SUCCESS = { success: true, message: "Merci ! Votre avis sera publié après validation." };

// Limitation simple en mémoire : 3 avis par heure et par IP (par instance serveur)
const WINDOW_MS = 60 * 60 * 1000;
const MAX_PER_WINDOW = 3;
const hits = new Map<string, number[]>();

function isRateLimited(key: string): boolean {
  const now = Date.now();
  const recent = (hits.get(key) ?? []).filter((t) => now - t < WINDOW_MS);
  if (recent.length >= MAX_PER_WINDOW) { hits.set(key, recent); return true; }
  recent.push(now);
  hits.set(key, recent);
  if (hits.size > 5000) {
    for (const [k, v] of hits) if (v.every((t) => now - t >= WINDOW_MS)) hits.delete(k);
  }
  return false;
}

/** Enregistre un avis visiteur avec le statut "en_attente" (modération obligatoire). */
export async function submitAvis(data: AvisFormData) {
  // Honeypot : on simule un succès pour ne pas renseigner les robots
  if (data.website && data.website.trim() !== "") return SUCCESS;

  const prenom  = sanitizeText(data.prenom ?? "",  60);
  const nom     = sanitizeText(data.nom ?? "",     60);
  const contenu = sanitizeText(data.contenu ?? "", 1000);

  if (!prenom) return { success: false, error: "Le prénom est obligatoire." };
  if (!nom)    return { success: false, error: "Le nom est obligatoire." };
  if (!contenu) return { success: false, error: "L’avis est obligatoire." };
  if (contenu.length < 5) return { success: false, error: "Votre avis est trop court." };
  if (/https?:\/\/|www\./i.test(contenu)) {
    return { success: false, error: "Les liens ne sont pas autorisés dans un avis." };
  }

  let note: number | null = null;
  if (data.note !== undefined && data.note !== null) {
    if (!Number.isInteger(data.note) || data.note < 1 || data.note > 5) {
      return { success: false, error: "Note invalide." };
    }
    note = data.note;
  }

  const h = await headers();
  const ip = h.get("x-forwarded-for")?.split(",")[0]?.trim() || h.get("x-real-ip") || "inconnu";
  if (isRateLimited(ip)) {
    return { success: false, error: "Trop de tentatives. Veuillez réessayer plus tard." };
  }

  const supabase = await createAdminClient();

  // Anti-doublon : même texte déjà reçu dans la dernière heure
  const since = new Date(Date.now() - WINDOW_MS).toISOString();
  const { count } = await supabase
    .from("avis")
    .select("id", { count: "exact", head: true })
    .eq("contenu", contenu)
    .gte("created_at", since);
  if (count && count > 0) return SUCCESS;

  const { error } = await supabase
    .from("avis")
    .insert({ prenom, nom, contenu, note, statut: "en_attente" });

  if (error) {
    console.error("[submitAvis]", error.message);
    return { success: false, error: "Une erreur est survenue. Veuillez réessayer." };
  }

  return SUCCESS;
}
