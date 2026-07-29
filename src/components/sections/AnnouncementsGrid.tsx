"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight, CalendarDays, X } from "lucide-react";
import Card from "@/components/ui/Card";
import ScrollReveal from "@/components/ui/ScrollReveal";
import type { Annonce } from "@/types";

interface AnnouncementsGridProps {
  annonces: Annonce[];
}

/** Formate une date ISO en français.
 * Quoi : transforme la date technique d'une annonce en date lisible.
 * Input : une chaîne de date ISO.
 * Output : une date localisée en français, ou une chaîne vide si la date est invalide.
 * Effets de bord : aucun (fonction pure).
 */
function formatDate(dateIso: string): string {
  const date = new Date(dateIso);
  if (Number.isNaN(date.getTime())) return "";

  return new Intl.DateTimeFormat("fr-FR", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(date);
}

/** Affiche le détail complet d'une annonce dans une fenêtre modale accessible.
 * Quoi : gère l'ouverture, la fermeture, le clavier, le focus et le verrouillage du scroll.
 * Input : une liste d'annonces publiées.
 * Output : la grille de cartes et, au clic, la modale de l'annonce sélectionnée.
 * Effets de bord : verrouille temporairement le scroll du document et déplace le focus.
 */
export default function AnnouncementsGrid({ annonces }: AnnouncementsGridProps) {
  const [selectedAnnonce, setSelectedAnnonce] = useState<Annonce | null>(null);
  const dialogRef = useRef<HTMLElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const titleId = useId();
  const descriptionId = useId();

  useEffect(() => {
    if (!selectedAnnonce) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();

    /** Maintient la navigation clavier dans la modale et gère sa fermeture.
     * Quoi : ferme avec Échap et boucle le focus avec Tab dans le dialogue.
     * Input : l'événement clavier global.
     * Output : aucun.
     * Effets de bord : modifie l'annonce sélectionnée ou déplace le focus.
     */
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setSelectedAnnonce(null);
        return;
      }

      if (event.key !== "Tab" || !dialogRef.current) return;

      const focusableElements = dialogRef.current.querySelectorAll<HTMLElement>(
        'button:not([disabled]), a[href], input:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
      );
      const firstElement = focusableElements.item(0);
      const lastElement = focusableElements.item(focusableElements.length - 1);

      if (!firstElement || !lastElement) {
        event.preventDefault();
        return;
      }

      if (event.shiftKey && document.activeElement === firstElement) {
        event.preventDefault();
        lastElement.focus();
        return;
      }

      if (!event.shiftKey && document.activeElement === lastElement) {
        event.preventDefault();
        firstElement.focus();
      }
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
      triggerRef.current?.focus();
    };
  }, [selectedAnnonce]);

  const openAnnonce = (annonce: Annonce, trigger: HTMLButtonElement) => {
    triggerRef.current = trigger;
    setSelectedAnnonce(annonce);
  };

  const modal = selectedAnnonce
    ? createPortal(
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-[#111]/70 p-3 backdrop-blur-sm sm:p-6"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSelectedAnnonce(null);
          }}
        >
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={descriptionId}
            className="relative grid h-[88vh] w-[94vw] max-w-6xl grid-cols-1 overflow-hidden rounded-[18px] bg-white shadow-2xl md:h-[70vh] md:w-[70vw] md:grid-cols-[42%_58%]"
          >
            <button
              ref={closeButtonRef}
              type="button"
              onClick={() => setSelectedAnnonce(null)}
              className="absolute right-3 top-3 z-20 flex size-11 items-center justify-center rounded-full bg-white/95 text-[#1c1c1c] shadow-lg transition hover:scale-105 hover:bg-[#839678] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#839678]"
              aria-label="Fermer l'annonce"
            >
              <X size={21} />
            </button>

            <div className="relative min-h-52 overflow-hidden bg-[#839678] md:min-h-0">
              {selectedAnnonce.image_url ? (
                <Image
                  src={selectedAnnonce.image_url}
                  alt={`Illustration de l'annonce : ${selectedAnnonce.titre}`}
                  fill
                  sizes="(max-width: 767px) 94vw, 30vw"
                  className="object-cover"
                />
              ) : (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-5 overflow-hidden p-8 text-center">
                  <div className="absolute -left-16 -top-16 size-56 rounded-full bg-white/10" />
                  <div className="absolute -bottom-20 -right-12 size-64 rounded-full bg-white/10" />
                  <div className="relative size-28 overflow-hidden rounded-full border-4 border-white/30 bg-white shadow-xl">
                    <Image
                      src="/logo.png"
                      alt="Logo Ness el Kheir"
                      fill
                      sizes="112px"
                      className="object-cover"
                    />
                  </div>
                  <p className="relative max-w-xs font-[family-name:var(--font-source-serif)] text-2xl text-white">
                    Ensemble, faisons vivre la solidarité.
                  </p>
                </div>
              )}
            </div>

            <div className="flex min-h-0 flex-col overflow-y-auto p-6 sm:p-8 md:p-10">
              <div className="mb-5 flex flex-wrap items-center gap-3 pr-12">
                <span className="rounded-full bg-[#f0f3ee] px-3 py-1.5 text-xs font-semibold uppercase tracking-wider text-[#6b7d63]">
                  Annonce
                </span>
                <span className="flex items-center gap-1.5 text-xs text-[#8a8a8a]">
                  <CalendarDays size={14} aria-hidden="true" />
                  {formatDate(selectedAnnonce.created_at)}
                </span>
              </div>

              <h2
                id={titleId}
                className="font-[family-name:var(--font-source-serif)] text-3xl font-semibold leading-tight text-[#1c1c1c] sm:text-4xl"
              >
                {selectedAnnonce.titre}
              </h2>

              <div className="my-6 h-px w-20 bg-[#839678]" />

              <p
                id={descriptionId}
                className="whitespace-pre-wrap text-sm leading-7 text-[#4a4a4a] sm:text-base sm:leading-8"
              >
                {selectedAnnonce.contenu}
              </p>
            </div>
          </section>
        </div>,
        document.body,
      )
    : null;

  return (
    <>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
        {annonces.map((annonce, index) => (
          <ScrollReveal
            key={annonce.id}
            delay={Math.min(index + 1, 3) as 1 | 2 | 3}
            direction="scale"
          >
            <Card className="flex h-full flex-col">
              <div className="h-1.5 bg-[#839678]" />
              <div className="flex flex-1 flex-col gap-3 p-6">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="rounded-full bg-[#f0f3ee] px-2.5 py-1 text-xs font-semibold text-[#839678]">
                    Annonce
                  </span>
                  <span className="flex items-center gap-1 text-xs text-[#8a8a8a]">
                    <CalendarDays size={12} aria-hidden="true" />
                    {formatDate(annonce.created_at)}
                  </span>
                </div>

                <h3 className="text-base font-semibold leading-snug text-[#1c1c1c]">
                  {annonce.titre}
                </h3>
                <p className="line-clamp-4 flex-1 text-sm leading-relaxed text-[#4a4a4a]">
                  {annonce.contenu}
                </p>

                <button
                  type="button"
                  onClick={(event) => openAnnonce(annonce, event.currentTarget)}
                  className="mt-2 inline-flex min-h-11 w-fit items-center gap-2 rounded-full bg-[#f0f3ee] px-4 py-2 text-sm font-semibold text-[#6b7d63] transition hover:bg-[#839678] hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#839678]"
                  aria-haspopup="dialog"
                >
                  En savoir plus
                  <ArrowRight size={15} aria-hidden="true" />
                </button>
              </div>
            </Card>
          </ScrollReveal>
        ))}
      </div>
      {modal}
    </>
  );
}
