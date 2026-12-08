import IconDot from "@/components/ui/IconDot";
import Link from "next/link";
import { BookOpen, MessageSquarePlus } from "lucide-react";
import { getAvisPublies } from "@/lib/supabase/queries";
import SectionTitle from "@/components/ui/SectionTitle";
import ScrollReveal from "@/components/ui/ScrollReveal";
import AvisCarousel from "@/components/ui/AvisCarousel";

export default async function AvisSection() {
  const avis = await getAvisPublies(12);
  if (avis.length === 0) return null;

  return (
    <section id="avis" className="section bg-white">
      <div className="container-site flex flex-col gap-10">
        <ScrollReveal>
          <SectionTitle label="Avis" title="Ils nous ont fait confiance" subtitle="Les témoignages de celles et ceux qui ont croisé notre route." />
        </ScrollReveal>

        <ScrollReveal delay={1}>
          <AvisCarousel avis={avis} />
        </ScrollReveal>

        <ScrollReveal delay={2}>
          <div className="mx-auto flex w-full max-w-xs flex-col items-stretch gap-3 sm:max-w-none sm:flex-row sm:items-center sm:justify-center sm:gap-4">
            <Link href="/avis" className="btn-primary btn-icon-pill text-sm justify-start sm:justify-center">
              <IconDot icon={BookOpen} />
              Lire les avis
            </Link>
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
