"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight, Pause, Play } from "lucide-react";
import AvisCard from "@/components/ui/AvisCard";
import type { Avis } from "@/types";

const AUTOPLAY_MS = 6000;

/** Carrousel CSS scroll-snap : swipe natif, flèches desktop, autoplay accessible. */
export default function AvisCarousel({ avis }: { avis: Avis[] }) {
  const trackRef = useRef<HTMLUListElement>(null);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [reduced, setReduced] = useState(true); // prudent tant que non mesuré

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  const scrollByCard = useCallback((dir: 1 | -1, auto = false) => {
    const el = trackRef.current;
    if (!el) return;
    const first = el.children[0] as HTMLElement | undefined;
    const step = first ? first.getBoundingClientRect().width + 16 : el.clientWidth;
    const atEnd = el.scrollLeft + el.clientWidth >= el.scrollWidth - 4;
    if (dir === 1 && atEnd && auto) {
      el.scrollTo({ left: 0, behavior: reduced ? "auto" : "smooth" });
      return;
    }
    el.scrollBy({ left: dir * step, behavior: reduced ? "auto" : "smooth" });
  }, [reduced]);

  const playing = !reduced && !userPaused && !hovered && !focused && avis.length > 1;

  useEffect(() => {
    if (!playing) return;
    const id = window.setInterval(() => scrollByCard(1, true), AUTOPLAY_MS);
    return () => window.clearInterval(id);
  }, [playing, scrollByCard]);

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
        className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
        style={{ scrollBehavior: reduced ? "auto" : undefined }}
      >
        {avis.map((a, i) => (
          <li
            key={a.id}
            aria-roledescription="diapositive"
            aria-label={`${i + 1} sur ${avis.length}`}
            className="snap-start shrink-0 basis-full md:basis-[calc((100%-1rem)/2)] lg:basis-[calc((100%-2rem)/3)]"
          >
            <AvisCard avis={a} truncate />
          </li>
        ))}
      </ul>

      {avis.length > 1 && (
        <div className="flex items-center justify-center gap-2 mt-2">
          <button
            type="button"
            onClick={() => scrollByCard(-1)}
            aria-label="Avis précédent"
            className="hidden md:flex w-10 h-10 items-center justify-center rounded-full border-2 border-[#839678] text-[#839678] hover:bg-[#839678] hover:text-white transition-colors"
          >
            <ChevronLeft size={18} />
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={() => setUserPaused((p) => !p)}
              aria-label={userPaused ? "Reprendre le défilement automatique" : "Mettre en pause le défilement automatique"}
              className="w-10 h-10 flex items-center justify-center rounded-full text-[#4a4a4a] hover:bg-[#f0f3ee] transition-colors"
            >
              {userPaused ? <Play size={16} /> : <Pause size={16} />}
            </button>
          )}
          <button
            type="button"
            onClick={() => scrollByCard(1)}
            aria-label="Avis suivant"
            className="hidden md:flex w-10 h-10 items-center justify-center rounded-full border-2 border-[#839678] text-[#839678] hover:bg-[#839678] hover:text-white transition-colors"
          >
            <ChevronRight size={18} />
          </button>
        </div>
      )}
    </div>
  );
}
