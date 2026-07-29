"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Check, ImagePlus, Pencil, Plus, Trash2, X } from "lucide-react";
import { createAnnonce, deleteAnnonce, updateAnnonce } from "@/app/actions/admin";
import {
  createAnnouncementImagePath,
  getAnnouncementImageError,
  getAnnouncementImagePath,
} from "@/lib/announcement-images";
import { createClient } from "@/lib/supabase/client";
import type { Annonce } from "@/types";

interface AnnouncementForm {
  titre: string;
  contenu: string;
  imageUrl: string | null;
}

interface ImagePickerProps {
  currentUrl: string | null;
  file: File | null;
  inputId: string;
  onError: (message: string) => void;
  onFileChange: (file: File | null) => void;
  onRemove: () => void;
}

const EMPTY_FORM: AnnouncementForm = {
  titre: "",
  contenu: "",
  imageUrl: null,
};

/** Crée et libère l'URL locale utilisée pour prévisualiser un fichier.
 * Quoi : fournit une URL temporaire sans fuite mémoire.
 * Input : le fichier sélectionné et l'URL déjà enregistrée.
 * Output : l'URL locale prioritaire, l'URL enregistrée, ou null.
 * Effets de bord : crée puis révoque une URL objet du navigateur.
 */
function useImagePreview(file: File | null, currentUrl: string | null): string | null {
  const previewUrl = useMemo(() => (file ? URL.createObjectURL(file) : currentUrl), [file, currentUrl]);

  useEffect(() => {
    if (!previewUrl?.startsWith("blob:")) return;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  return previewUrl;
}

/** Envoie une image d'annonce dans le dossier Supabase dédié.
 * Quoi : valide le fichier, l'envoie dans galerie/annonces et retourne son URL publique.
 * Input : le fichier image sélectionné.
 * Output : l'URL publique de l'image stockée.
 * Effets de bord : écrit un objet dans Supabase Storage.
 */
async function uploadAnnouncementImage(file: File): Promise<string> {
  const validationError = getAnnouncementImageError(file);
  if (validationError) throw new Error(validationError);

  const path = createAnnouncementImagePath(file.type);
  const supabase = createClient();
  const { error } = await supabase.storage
    .from("galerie")
    .upload(path, file, { cacheControl: "3600", contentType: file.type, upsert: false });
  if (error) throw new Error(`Impossible d’envoyer l’image : ${error.message}`);

  return supabase.storage.from("galerie").getPublicUrl(path).data.publicUrl;
}

/** Supprime une image nouvellement envoyée après l'échec d'une sauvegarde.
 * Quoi : évite de laisser un fichier orphelin dans Supabase Storage.
 * Input : l'URL publique de l'image.
 * Output : aucun.
 * Effets de bord : supprime éventuellement un objet Supabase Storage.
 */
async function rollbackUploadedImage(imageUrl: string | null): Promise<void> {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
  const path = getAnnouncementImagePath(imageUrl, supabaseUrl);
  if (!path) return;

  await createClient().storage.from("galerie").remove([path]);
}

/** Affiche un sélecteur d'image simple avec aperçu et suppression.
 * Quoi : permet de choisir une image depuis un téléphone ou un ordinateur.
 * Input : l'image existante, le fichier local et les callbacks du formulaire.
 * Output : la zone d'upload responsive.
 * Effets de bord : ouvre le sélecteur de fichiers et transmet le fichier choisi.
 */
function ImagePicker({
  currentUrl,
  file,
  inputId,
  onError,
  onFileChange,
  onRemove,
}: ImagePickerProps) {
  const previewUrl = useImagePreview(file, currentUrl);

  const handleChange = (selectedFile: File | undefined) => {
    if (!selectedFile) return;

    const validationError = getAnnouncementImageError(selectedFile);
    if (validationError) {
      onError(validationError);
      return;
    }

    onFileChange(selectedFile);
  };

  return (
    <div className="rounded-[14px] border border-[#e8e8e8] bg-[#F9FAF8] p-3 sm:p-4">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-[#e9eee6] sm:w-44 sm:flex-shrink-0">
          {previewUrl ? (
            <Image
              src={previewUrl}
              alt="Aperçu de l’image de l’annonce"
              fill
              unoptimized={previewUrl.startsWith("blob:")}
              sizes="(max-width: 639px) 100vw, 176px"
              className="object-cover"
            />
          ) : (
            <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-[#839678]">
              <ImagePlus size={28} aria-hidden="true" />
              <span className="text-xs font-medium">Aucune image</span>
            </div>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-2">
          <p className="text-sm font-semibold text-[#1c1c1c]">Image de l’annonce</p>
          <p className="text-xs leading-relaxed text-[#8a8a8a]">
            Facultative — JPG, PNG ou WEBP, 8 Mo maximum.
          </p>
          <div className="flex flex-col gap-2 min-[420px]:flex-row">
            <label
              htmlFor={inputId}
              className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-[10px] bg-[#839678] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[#6b7d63]"
            >
              <ImagePlus size={16} aria-hidden="true" />
              {previewUrl ? "Remplacer l’image" : "Choisir une image"}
            </label>
            {previewUrl && (
              <button
                type="button"
                onClick={onRemove}
                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-red-200 px-4 py-2 text-sm font-semibold text-red-500 transition hover:bg-red-50"
              >
                <Trash2 size={15} aria-hidden="true" />
                Retirer
              </button>
            )}
          </div>
          <input
            id={inputId}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="sr-only"
            onChange={(event) => {
              handleChange(event.target.files?.[0]);
              event.target.value = "";
            }}
          />
        </div>
      </div>
    </div>
  );
}

/** Gère la création, la modification et la suppression des annonces.
 * Quoi : orchestre les formulaires, les images Supabase et la liste des annonces.
 * Input : les annonces chargées côté serveur.
 * Output : l'interface administrateur responsive des annonces.
 * Effets de bord : écrit dans Supabase, recharge la page après création et affiche des messages.
 */
export default function AnnouncesManager({ annonces: initial }: { annonces: Annonce[] }) {
  const [annonces, setAnnonces] = useState(initial);
  const [form, setForm] = useState<AnnouncementForm>(EMPTY_FORM);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [editId, setEditId] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<AnnouncementForm>(EMPTY_FORM);
  const [editImageFile, setEditImageFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const toast = (message: string) => {
    setMsg(message);
    window.setTimeout(() => setMsg(""), 4000);
  };

  const handleCreate = async () => {
    if (!form.titre.trim() || !form.contenu.trim() || loading) return;

    setLoading(true);
    let uploadedUrl: string | null = null;

    try {
      uploadedUrl = imageFile ? await uploadAnnouncementImage(imageFile) : null;
      const result = await createAnnonce({ ...form, imageUrl: uploadedUrl });
      if (!result.success) {
        await rollbackUploadedImage(uploadedUrl);
        toast(`❌ Erreur : ${result.error}`);
        return;
      }

      setForm(EMPTY_FORM);
      setImageFile(null);
      toast("✅ Annonce publiée !");
      window.location.reload();
    } catch (error) {
      await rollbackUploadedImage(uploadedUrl);
      toast(`❌ ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Supprimer cette annonce et son image ?")) return;

    const result = await deleteAnnonce(id);
    if (result.success) {
      setAnnonces((current) => current.filter((annonce) => annonce.id !== id));
      toast("✅ Annonce supprimée.");
      return;
    }

    toast(`❌ ${result.error}`);
  };

  const startEdit = (annonce: Annonce) => {
    setEditId(annonce.id);
    setEditForm({
      titre: annonce.titre,
      contenu: annonce.contenu,
      imageUrl: annonce.image_url ?? null,
    });
    setEditImageFile(null);
  };

  const cancelEdit = () => {
    setEditId(null);
    setEditImageFile(null);
    setEditForm(EMPTY_FORM);
  };

  const handleUpdate = async () => {
    if (!editId || !editForm.titre.trim() || !editForm.contenu.trim() || loading) return;

    setLoading(true);
    let uploadedUrl: string | null = null;

    try {
      uploadedUrl = editImageFile ? await uploadAnnouncementImage(editImageFile) : null;
      const nextImageUrl = uploadedUrl ?? editForm.imageUrl;
      const result = await updateAnnonce(editId, { ...editForm, imageUrl: nextImageUrl });

      if (!result.success) {
        await rollbackUploadedImage(uploadedUrl);
        toast(`❌ ${result.error}`);
        return;
      }

      setAnnonces((current) =>
        current.map((annonce) =>
          annonce.id === editId
            ? { ...annonce, titre: editForm.titre, contenu: editForm.contenu, image_url: nextImageUrl }
            : annonce,
        ),
      );
      cancelEdit();
      toast("✅ Annonce modifiée !");
    } catch (error) {
      await rollbackUploadedImage(uploadedUrl);
      toast(`❌ ${error instanceof Error ? error.message : "Une erreur est survenue."}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {msg && (
        <div
          className="rounded-[10px] bg-[#f0f3ee] px-4 py-3 text-sm font-medium text-[#6b7d63]"
          role="status"
          aria-live="polite"
        >
          {msg}
        </div>
      )}

      <div className="flex flex-col gap-4 rounded-[16px] bg-white p-4 shadow-sm sm:p-6">
        <h2 className="flex items-center gap-2 font-semibold text-[#1c1c1c]">
          <Plus size={18} className="text-[#839678]" aria-hidden="true" />
          Nouvelle annonce
        </h2>
        <input
          value={form.titre}
          onChange={(event) => setForm((current) => ({ ...current, titre: event.target.value }))}
          placeholder="Titre de l’annonce"
          className="form-input"
          maxLength={200}
        />
        <textarea
          value={form.contenu}
          onChange={(event) => setForm((current) => ({ ...current, contenu: event.target.value }))}
          placeholder="Contenu de l’annonce…"
          rows={6}
          className="form-input resize-y"
          maxLength={5000}
        />
        <ImagePicker
          currentUrl={form.imageUrl}
          file={imageFile}
          inputId="new-announcement-image"
          onError={(message) => toast(`❌ ${message}`)}
          onFileChange={setImageFile}
          onRemove={() => {
            setImageFile(null);
            setForm((current) => ({ ...current, imageUrl: null }));
          }}
        />
        <button
          type="button"
          onClick={handleCreate}
          disabled={loading || !form.titre.trim() || !form.contenu.trim()}
          className="btn-primary w-full justify-center disabled:cursor-not-allowed disabled:opacity-50 sm:w-fit"
        >
          {loading ? "Publication…" : "Publier l’annonce"}
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {annonces.length === 0 && (
          <p className="py-8 text-center text-sm text-[#8a8a8a]">Aucune annonce pour le moment.</p>
        )}

        {annonces.map((annonce) => (
          <div key={annonce.id} className="rounded-[12px] bg-white p-4 shadow-sm sm:p-5">
            {editId === annonce.id ? (
              <div className="flex flex-col gap-4">
                <input
                  value={editForm.titre}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, titre: event.target.value }))
                  }
                  className="form-input font-semibold"
                  maxLength={200}
                />
                <textarea
                  value={editForm.contenu}
                  onChange={(event) =>
                    setEditForm((current) => ({ ...current, contenu: event.target.value }))
                  }
                  rows={6}
                  className="form-input resize-y"
                  maxLength={5000}
                />
                <ImagePicker
                  currentUrl={editForm.imageUrl}
                  file={editImageFile}
                  inputId={`edit-announcement-image-${annonce.id}`}
                  onError={(message) => toast(`❌ ${message}`)}
                  onFileChange={setEditImageFile}
                  onRemove={() => {
                    setEditImageFile(null);
                    setEditForm((current) => ({ ...current, imageUrl: null }));
                  }}
                />
                <div className="flex flex-col gap-2 sm:flex-row">
                  <button
                    type="button"
                    onClick={handleUpdate}
                    disabled={loading}
                    className="btn-primary w-full justify-center text-sm sm:w-auto"
                  >
                    <Check size={14} aria-hidden="true" />
                    {loading ? "Enregistrement…" : "Enregistrer"}
                  </button>
                  <button
                    type="button"
                    onClick={cancelEdit}
                    disabled={loading}
                    className="btn-outline w-full justify-center text-sm sm:w-auto"
                  >
                    <X size={14} aria-hidden="true" />
                    Annuler
                  </button>
                </div>
              </div>
            ) : (
              <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                {annonce.image_url && (
                  <div className="relative aspect-video w-full overflow-hidden rounded-[10px] bg-[#e9eee6] sm:w-40 sm:flex-shrink-0">
                    <Image
                      src={annonce.image_url}
                      alt={`Image de l’annonce ${annonce.titre}`}
                      fill
                      sizes="(max-width: 639px) 100vw, 160px"
                      className="object-cover"
                    />
                  </div>
                )}
                <div className="min-w-0 flex-1">
                  <h3 className="font-semibold text-[#1c1c1c]">{annonce.titre}</h3>
                  <p className="mt-1 line-clamp-3 text-sm leading-relaxed text-[#4a4a4a]">
                    {annonce.contenu}
                  </p>
                  <p className="mt-2 text-xs text-[#8a8a8a]">
                    {new Date(annonce.created_at).toLocaleDateString("fr-FR")}
                  </p>
                </div>
                <div className="flex flex-shrink-0 gap-2 self-end sm:self-start">
                  <button
                    type="button"
                    onClick={() => startEdit(annonce)}
                    className="flex size-11 items-center justify-center rounded-[10px] text-[#839678] transition-colors hover:bg-[#f0f3ee]"
                    aria-label={`Modifier l’annonce ${annonce.titre}`}
                  >
                    <Pencil size={17} aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(annonce.id)}
                    className="flex size-11 items-center justify-center rounded-[10px] text-red-400 transition-colors hover:bg-red-50"
                    aria-label={`Supprimer l’annonce ${annonce.titre}`}
                  >
                    <Trash2 size={17} aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
