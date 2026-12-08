import IconDot from "@/components/ui/IconDot";
import Link from "next/link";
import { MessageSquarePlus, ArrowRight } from "lucide-react";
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
          <div className="flex flex-col items-center gap-3">
            <Link href="/avis#laisser-un-avis" className="btn-outline btn-icon-pill text-sm">
              Laisser un avis
              <IconDot icon={MessageSquarePlus} />
            </Link>
            <Link href="/avis" className="btn-soft btn-icon-pill text-xs">
              Lire les avis
              <IconDot icon={ArrowRight} size={13} />
            </Link>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
