import Stars from "@/components/ui/Stars";
import { displayName, formatAvisDate } from "@/lib/avis";
import type { Avis } from "@/types";

interface Props { avis: Avis; truncate?: boolean }

export default function AvisCard({ avis, truncate = false }: Props) {
  return (
    <article className="h-full bg-white rounded-[16px] shadow-sm border border-[#e8e8e8] p-6 flex flex-col gap-4">
      {avis.note ? <Stars note={avis.note} /> : null}
      <p className={`text-[#4a4a4a] text-[0.95rem] leading-relaxed whitespace-pre-line break-words ${truncate ? "line-clamp-6" : ""}`}>
        « {avis.contenu} »
      </p>
      <footer className="mt-auto flex items-center justify-between gap-3 pt-3 border-t border-[#f0f0f0]">
        <span className="font-semibold text-sm text-[#1c1c1c]">{displayName(avis.prenom, avis.nom)}</span>
        <time dateTime={avis.created_at} className="text-xs text-[#8a8a8a]">{formatAvisDate(avis.created_at)}</time>
      </footer>
    </article>
  );
}
