"use client";

import IconDot from "@/components/ui/IconDot";
import { useState } from "react";
import { Send, CheckCircle2, Star } from "lucide-react";
import { submitAvis } from "@/app/actions/avis";
import { cn } from "@/lib/utils";

type Status = "idle" | "loading" | "success" | "error";
const MAX = 1000;

export default function AvisForm() {
  const [form, setForm] = useState({ prenom: "", nom: "", contenu: "", website: "" });
  const [note, setNote] = useState<number | null>(null);
  const [status, setStatus] = useState<Status>("idle");
  const [feedback, setFeedback] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((p) => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    const res = await submitAvis({ ...form, note });
    if (res.success) {
      setFeedback("Merci ! Votre avis sera publié après validation.");
      setStatus("success");
      setForm({ prenom: "", nom: "", contenu: "", website: "" });
      setNote(null);
    } else {
      setFeedback("error" in res ? res.error : "Erreur inconnue.");
      setStatus("error");
    }
  };

  if (status === "success") {
    return (
      <div role="status" className="flex flex-col items-center gap-4 py-8 text-center">
        <CheckCircle2 size={48} className="text-[#839678]" />
        <p className="text-[#1c1c1c] text-lg font-semibold">{feedback}</p>
        <button type="button" onClick={() => setStatus("idle")} className="mt-2 btn-outline text-sm">
          Laisser un autre avis
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-5">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="avis-prenom" className="text-xs font-semibold text-[#4a4a4a] uppercase tracking-wide">Prénom *</label>
          <input id="avis-prenom" name="prenom" value={form.prenom} onChange={handleChange} required maxLength={60} autoComplete="given-name" className="form-input" />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="avis-nom" className="text-xs font-semibold text-[#4a4a4a] uppercase tracking-wide">Nom *</label>
          <input id="avis-nom" name="nom" value={form.nom} onChange={handleChange} required maxLength={60} autoComplete="family-name" className="form-input" />
        </div>
      </div>

      <fieldset className="flex flex-col gap-1.5">
        <legend className="text-xs font-semibold text-[#4a4a4a] uppercase tracking-wide mb-1.5">Note (facultatif)</legend>
        <div className="flex gap-1" role="radiogroup" aria-label="Note sur 5">
          {[1, 2, 3, 4, 5].map((i) => (
            <button
              key={i}
              type="button"
              role="radio"
              aria-checked={note === i}
              aria-label={`${i} étoile${i > 1 ? "s" : ""} sur 5`}
              onClick={() => setNote(note === i ? null : i)}
              className="p-1 rounded-md focus-visible:outline-2 focus-visible:outline-[#839678]"
            >
              <Star size={28} className={cn("transition-colors", note !== null && i <= note ? "text-amber-400 fill-amber-400" : "text-[#d0d0d0] hover:text-amber-300")} />
            </button>
          ))}
        </div>
      </fieldset>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="avis-contenu" className="text-xs font-semibold text-[#4a4a4a] uppercase tracking-wide">Votre avis *</label>
        <textarea id="avis-contenu" name="contenu" value={form.contenu} onChange={handleChange} required minLength={5} maxLength={MAX} rows={5} placeholder="Partagez votre expérience avec Ness el Kheir…" className="form-input resize-none" />
        <span className="text-xs text-[#8a8a8a] text-right">{form.contenu.length}/{MAX}</span>
      </div>

      {/* Honeypot : invisible pour les humains, rempli par les robots */}
      <div aria-hidden="true" className="absolute left-[-9999px] h-0 w-0 overflow-hidden">
        <label htmlFor="avis-website">Ne pas remplir</label>
        <input id="avis-website" name="website" value={form.website} onChange={handleChange} tabIndex={-1} autoComplete="off" />
      </div>

      {status === "error" && (
        <p role="alert" className="text-sm text-red-500 bg-red-50 px-4 py-3 rounded-[10px]">{feedback}</p>
      )}

      <button type="submit" disabled={status === "loading"} className="btn-primary btn-icon-pill self-start disabled:opacity-60">
        {status === "loading" ? "Envoi…" : "Envoyer mon avis"}
        <IconDot icon={Send} />
      </button>
      <p className="text-xs text-[#8a8a8a]">Votre avis sera relu avant publication. Seuls votre prénom et l’initiale de votre nom seront affichés.</p>
    </form>
  );
}
