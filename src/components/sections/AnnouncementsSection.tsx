import { getAnnonces } from "@/lib/supabase/queries";
import SectionTitle from "@/components/ui/SectionTitle";
import ScrollReveal from "@/components/ui/ScrollReveal";
import AnnouncementsGrid from "@/components/sections/AnnouncementsGrid";
import type { Annonce } from "@/types";

export default async function AnnouncementsSection() {
  const annonces = await getAnnonces();

  return (
    <section id="annonces" className="section bg-[#F6F6F6]">
      <div className="container-site flex flex-col gap-10">
        <ScrollReveal>
          <SectionTitle label="Annonces" title="Nos dernières actualités" subtitle="Restez informées de nos prochaines actions et événements." />
        </ScrollReveal>

        {annonces.length === 0 ? (
          <ScrollReveal delay={1}>
            <div className="text-center py-16 text-[#8a8a8a]">
              <p className="text-4xl mb-4">📢</p>
              <p className="font-medium">Aucune annonce pour le moment.</p>
              <p className="text-sm mt-1">Revenez bientôt !</p>
            </div>
          </ScrollReveal>
        ) : (
          <AnnouncementsGrid annonces={annonces as Annonce[]} />
        )}
      </div>
    </section>
  );
}
