"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import AvisCard from "@/components/ui/AvisCard";
import type { Avis } from "@/types";

const AUTOPLAY_MS = 6000;
const MAX_CLONES = 3;

/** Nombre de cartes visibles selon le breakpoint (1 / 2 / 3). */
function useVisibleCount() {
  const [visible, setVisible] = useState(1);
  useEffect(() => {
    const md = window.matchMedia("(min-width: 768px)");
    const lg = window.matchMedia("(min-width: 1024px)");
    const update = () => setVisible(lg.matches ? 3 : md.matches ? 2 : 1);
    update();
    md.addEventListener("change", update);
    lg.addEventListener("change", update);
    return () => {
      md.removeEventListener("change", update);
      lg.removeEventListener("change", update);
    };
  }, []);
  return visible;
}

/**
 * Carrousel CSS scroll-snap en boucle infinie (liste circulaire) :
 * des clones des derniers/premiers avis encadrent la liste, et on
 * repositionne instantanément le scroll quand on atteint une zone de clones.
 */
export default function AvisCarousel({ avis }: { avis: Avis[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const idxRef = useRef(0); // index (dans les enfants) de la carte d'ancrage
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(true); // prudent tant que non mesuré
  const visible = useVisibleCount();

  const n = avis.length;
  const loop = n > visible; // sinon tout est visible : rien à faire défiler
  const c = loop ? Math.min(MAX_CLONES, n) : 0;

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const getStep = useCallback(() => {
    const el = trackRef.current;
    if (!el || el.children.length < 2) return 0;
    return (el.children[1] as HTMLElement).offsetLeft - (el.children[0] as HTMLElement).offsetLeft;
  }, []);

  const jumpTo = useCallback((idx: number) => {
    const el = trackRef.current;
    const step = getStep();
    if (!el || !step) return;
    idxRef.current = idx;
    el.scrollTo({ left: idx * step, behavior: "instant" });
  }, [getStep]);

  // Départ sur le premier avis réel (après les clones de gauche).
  useLayoutEffect(() => {
    if (loop) jumpTo(c);
    else if (trackRef.current) trackRef.current.scrollLeft = 0;
  }, [loop, c, jumpTo]);

  // Fin de scroll : si on est dans une zone de clones, saut invisible d'une période.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !loop) return;
    let timer: number | undefined;
    const settle = () => {
      const step = getStep();
      if (!step) return;
      let idx = Math.round(el.scrollLeft / step);
      if (idx < c) idx += n;
      else if (idx >= c + n) idx -= n;
      if (idx !== Math.round(el.scrollLeft / step)) jumpTo(idx);
      else idxRef.current = idx;
    };
    const onScroll = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, 120);
    };
    el.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
    };
  }, [loop, c, n, getStep, jumpTo]);

  // Redimensionnement : conserver la carte courante malgré la nouvelle largeur.
  useEffect(() => {
    const el = trackRef.current;
    if (!el || !loop || typeof ResizeObserver === "undefined") return;
    const ro = new ResizeObserver(() => jumpTo(idxRef.current));
    ro.observe(el);
    return () => ro.disconnect();
  }, [loop, jumpTo]);

  const scrollByCard = useCallback((dir: 1 | -1) => {
    const el = trackRef.current;
    const step = getStep();
    if (!el || !step) return;
    el.scrollBy({ left: dir * step, behavior: reduced ? "auto" : "smooth" });
  }, [reduced, getStep]);

  const playing = !reduced && !userPaused && !hovered && !focused && loop;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => scrollByCard(1), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, scrollByCard]);

  const renderItem = (a: Avis, i: number, clone: boolean, key: string) => (
    <li
      key={key}
      aria-roledescription="diapositive"
      aria-label={`${i + 1} sur ${n}`}
      aria-hidden={clone || undefined}
      inert={clone || undefined}
      className="snap-start shrink-0 basis-full md:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
    >
      <AvisCard avis={a} truncate />
    </li>
  );

  return (
    <div
      className="relative"
      role="region"
      aria-roledescription="carrousel"
      aria-label="Avis des visiteurs"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocused(false); }}
    >
      <ul
        ref={trackRef}
        aria-live={playing ? "off" : "polite"}
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory scroll-px-4 px-4 -mx-4 pt-6 -mt-6 pb-10 -mb-6 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollBehavior: reduced ? "auto" : undefined }}
      >
        {Array.from({ length: c }, (_, k) => {
          const i = n - c + k;
          return renderItem(avis[i], i, true, `pre-${avis[i].id}`);
        })}
        {avis.map((a, i) => renderItem(a, i, false, String(a.id)))}
        {Array.from({ length: c }, (_, k) => renderItem(avis[k], k, true, `post-${avis[k].id}`))}
      </ul>

      {loop && (
        <div className="flex items-center justify-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Avis précédent"
            className="hidden md:flex w-10 h-10 items-center justify-center btn-round rounded-full border-2 border-[#839678] bg-white text-[#839678] hover:bg-[#839678] hover:text-white"
          >
            <ChevronLeft size={18} />
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Reprendre le défilement automatique" : "Mettre en pause le défilement automatique"}
              className="w-10 h-10 flex items-center justify-center btn-round rounded-full bg-white text-[#4a4a4a] hover:bg-[#f0f3ee]"
            >
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Avis suivant"
            className="hidden md:flex w-10 h-10 items-center justify-center btn-round rounded-full border-2 border-[#839678] bg-white text-[#839678] hover:bg-[#839678] hover:text-white"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
