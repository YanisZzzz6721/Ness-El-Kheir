import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, MessageSquareHeart } from "lucide-react";
import { getAvisPublies } from "@/lib/supabase/queries";
import AvisCard from "@/components/ui/AvisCard";
import AvisForm from "@/components/sections/AvisForm";

export const metadata: Metadata = {
  title: "Avis",
  description: "Découvrez les avis des personnes qui ont croisé la route de Ness el Kheir à Strasbourg, et laissez le vôtre.",
};

// Les avis publiés par l'admin doivent apparaître sans redéploiement
export const dynamic = "force-dynamic";

export default async function AvisPage() {
  const avis = await getAvisPublies();

  return (
    <div className="bg-[#F6F6F6]">
      <div className="bg-[#839678] text-white py-16 px-4 text-center relative overflow-hidden">
        <div className="absolute top-[-60px] left-[-60px] w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
        <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-4">
          <div className="icon-bubble-glass w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
            <MessageSquareHeart size={26} />
          </div>
          <h1 className="text-white font-[family-name:var(--font-source-serif)] font-light">Vos avis</h1>
          <p className="text-white/80 leading-relaxed">Ce que disent celles et ceux qui ont croisé notre route.</p>
        </div>
      </div>

      <div className="container-site py-12 md:py-16 flex flex-col gap-14">
        <Link href="/" className="inline-flex items-center gap-2 text-sm text-[#839678] font-semibold hover:underline self-start">
          <ArrowLeft size={16} /> Retour à l’accueil
        </Link>

        {avis.length === 0 ? (
          <div className="text-center py-10 text-[#8a8a8a]">
            <p className="font-medium">Aucun avis publié pour le moment.</p>
            <p className="text-sm mt-1">Soyez le premier à nous écrire !</p>
          </div>
        ) : (
          <ul className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {avis.map((a) => (
              <li key={a.id}><AvisCard avis={a} /></li>
            ))}
          </ul>
        )}

        <section id="laisser-un-avis" className="max-w-2xl w-full mx-auto bubble bg-white rounded-[16px] shadow-xl p-7 md:p-8 scroll-mt-24">
          <h2 className="text-[#1c1c1c] font-[family-name:var(--font-source-serif)] font-light mb-6">Laisser un avis</h2>
          <AvisForm />
        </section>
      </div>
    </div>
  );
}
