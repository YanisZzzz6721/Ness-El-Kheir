/**
 * Shared TypeScript types — Ness el Kheir
 */

export interface Annonce {
  id: string;
  titre: string;
  contenu: string;
  image_url?: string | null;
  publie: boolean;
  created_at: string;
}

export interface GaleriePhoto {
  id: string;
  url: string;
  alt?: string | null;
  created_at: string;
}

export interface ContactMessage {
  id: string;
  nom: string;
  telephone: string;
  message: string;
  lu: boolean;
  created_at: string;
}

export type AvisStatut = "en_attente" | "publie" | "masque";

export interface Avis {
  id: string;
  prenom: string;
  nom: string;
  contenu: string;
  note: number | null;
  statut: AvisStatut;
  created_at: string;
}
