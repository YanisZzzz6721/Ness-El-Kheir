import IconDot from "@/components/ui/IconDot";
import Link from "next/link";
import { BookOpen, MessageSquarePlus, Star } from "lucide-react";
import { getAvisPublies } from "@/lib/supabase/queries";
import SectionTitle from "@/components/ui/SectionTitle";
import ScrollReveal from "@/components/ui/ScrollReveal";
import AvisCarousel from "@/components/ui/AvisCarousel";

export default async function AvisSection() {
  const avis = await getAvisPublies(12);
  const vide = avis.length === 0;

  return (
    <section id="avis" className="section bg-white">
      <div className="container-site flex flex-col gap-10">
        <ScrollReveal>
          <SectionTitle label="Avis" title="Ils nous ont fait confiance" subtitle="Les témoignages de celles et ceux qui ont croisé notre route." />
        </ScrollReveal>

        <ScrollReveal delay={1}>
          {vide ? (
            <div className="bubble mx-auto flex w-full max-w-xl flex-col items-center gap-4 rounded-[16px] bg-white p-8 text-center md:p-10">
              <span className="icon-bubble flex h-14 w-14 items-center justify-center rounded-full text-[var(--color-primary)]" aria-hidden="true">
                <Star size={26} strokeWidth={2} />
              </span>
              <p className="font-[family-name:var(--font-source-serif)] text-xl font-light text-[#1c1c1c]">Aucun avis pour le moment.</p>
              <p className="text-[#4a4a4a]">Soyez la première personne à partager votre expérience avec Ness el Kheir.</p>
            </div>
          ) : (
            <AvisCarousel avis={avis} />
          )}
        </ScrollReveal>

        <ScrollReveal delay={2}>
          <div className="mx-auto flex w-full max-w-xs flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            {!vide && (
              <Link href="/avis" className="btn-primary btn-icon-pill text-sm justify-start sm:justify-center">
                <IconDot icon={BookOpen} />
                Lire les avis
              </Link>
            )}
            <Link href="/avis#laisser-un-avis" className="btn-outline btn-icon-pill text-sm justify-start sm:justify-center">
              <IconDot icon={MessageSquarePlus} />
              Laisser un avis
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
