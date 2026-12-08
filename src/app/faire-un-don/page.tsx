import IconDot from "@/components/ui/IconDot";
import type { Metadata } from "next";
import Link from "next/link";
import { getSiteContent } from "@/lib/supabase/queries";
import { getValidPaypalUrl } from "@/lib/paypal";
import { Heart, ArrowLeft, ShieldCheck, Users, HandHeart, Truck } from "lucide-react";

export const metadata: Metadata = {
  title: "Faire un don",
  description: "Soutenez Ness el Kheir et aidez-nous à continuer nos actions humanitaires en Île-de-France.",
};

// Le lien PayPal est modifiable depuis l'admin (site_content.paypal_link)
export const dynamic = "force-dynamic";

const IMPACTS = [
  { emoji: "🍱", amount: "10 €", description: "finance un repas chaud lors d'une maraude" },
  { emoji: "🧴", amount: "20 €", description: "permet de constituer un kit d'hygiène complet" },
  { emoji: "👕", amount: "30 €", description: "contribue à une collecte de vêtements" },
  { emoji: "📦", amount: "50 €", description: "finance un colis alimentaire pour une famille" },
];

const REASSURANCES = [
  { icon: <ShieldCheck size={18} />, text: "Paiement 100% sécurisé via PayPal" },
  { icon: <Users size={18} />,       text: "Association loi 1901, bénévoles uniquement" },
  { icon: <HandHeart size={18} />,   text: "Chaque euro va directement au terrain" },
  { icon: <Truck size={18} />,       text: "+12 maraudes grâce à vos dons" },
];

export default async function FaireUnDonPage() {
  const content = await getSiteContent();
  const paypalLink = getValidPaypalUrl(content.paypal_link);
  return (
    <div className="bg-[#F6F6F6]">

      {/* ── Hero ── */}
      <div className="bg-[#839678] text-white py-16 px-4 text-center relative overflow-hidden">
        <div className="absolute top-[-60px] left-[-60px] w-64 h-64 rounded-full bg-white/5 pointer-events-none" />
        <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 rounded-full bg-white/5 pointer-events-none" />
        <div className="relative z-10 max-w-xl mx-auto flex flex-col items-center gap-4">
          <div className="icon-bubble-glass w-14 h-14 rounded-full bg-white/15 flex items-center justify-center">
            <Heart size={26} className="text-white fill-white" />
          </div>
          <h1 className="text-white font-[family-name:var(--font-source-serif)] font-light text-4xl md:text-5xl">
            Faire un don
          </h1>
          <p className="text-white/80 text-sm md:text-base leading-relaxed max-w-md">
            Nous sommes toutes bénévoles. Votre don nous permet de continuer nos actions sur le terrain.
          </p>
        </div>
      </div>

      {/* ── Bouton retour ── */}
      <div className="container-site pt-8">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-medium text-[#839678] hover:text-[#6b7d63] transition-colors"
        >
          <ArrowLeft size={15} />
          Retour à l&apos;accueil
        </Link>
      </div>

      {/* ── Contenu principal ── */}
      <div className="container-site py-10 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">

          {/* ── Gauche : impact ── */}
          <div className="flex flex-col gap-6">

            <div className="flex flex-col gap-2">
              <span className="section-label">Impact de votre don</span>
              <h2 className="font-[family-name:var(--font-source-serif)] text-2xl text-[#1c1c1c] font-light">
                Votre don, leur quotidien
              </h2>
              <p className="text-[#4a4a4a] text-sm leading-relaxed">
                Chaque montant a un impact concret. Voici des exemples de ce que votre soutien permet.
              </p>
            </div>

            <div className="flex flex-col gap-3">
              {IMPACTS.map((item) => (
                <div key={item.amount} className="bubble bubble-hover flex items-center gap-4 bg-white rounded-[10px] p-5">
                  <span className="text-2xl flex-shrink-0">{item.emoji}</span>
                  <p className="text-sm text-[#4a4a4a]">
                    <span className="font-semibold text-[#839678]">{item.amount}</span>
                    {" — "}{item.description}
                  </p>
                </div>
              ))}
            </div>

            <div className="bubble bg-white rounded-[10px] p-6 flex flex-col gap-4">
              {REASSURANCES.map((r, i) => (
                <div key={i} className="flex items-center gap-3 text-sm text-[#4a4a4a]">
                  <span className="text-[#839678] flex-shrink-0">{r.icon}</span>
                  {r.text}
                </div>
              ))}
            </div>

          </div>

          {/* ── Droite : CTA ── */}
          <div className="bubble bg-white rounded-2xl p-8 flex flex-col gap-7 lg:sticky lg:top-28">

            <div className="text-center flex flex-col gap-1">
              <h3 className="font-[family-name:var(--font-source-serif)] text-xl text-[#1c1c1c] font-light">
                Choisissez votre montant
              </h3>
              <p className="text-xs text-[#8a8a8a]">Vous serez redirigé vers PayPal, 100% sécurisé.</p>
            </div>

            {paypalLink ? (
              <>
                <div className="grid grid-cols-3 gap-3">
                  {["5 €", "10 €", "20 €", "30 €", "50 €", "100 €"].map((m) => (
                    <a
                      key={m}
                      href={paypalLink}
                      target="_blank"
                      rel="noopener noreferrer nofollow"
                      className="btn-soft justify-center py-3 rounded-[10px] border-2 border-[#e8e8e8] text-[#4a4a4a] text-sm hover:border-[#839678]"
                    >
                      {m}
                    </a>
                  ))}
                </div>

                <div className="flex items-center gap-3">
                  <div className="flex-1 h-px bg-[#e8e8e8]" />
                  <span className="text-xs text-[#8a8a8a] font-medium">ou</span>
                  <div className="flex-1 h-px bg-[#e8e8e8]" />
                </div>

                <a
                  href={paypalLink}
                  target="_blank"
                  rel="noopener noreferrer nofollow"
                  className="btn-primary btn-icon-pill btn-icon-pill--heart w-full justify-center py-4 text-base"
                >
                  <IconDot icon={HandHeart} size={16} />
                  Je fais un don libre
                </a>
              </>
            ) : (
              <p
                role="status"
                className="text-center text-sm text-[#4a4a4a] bg-[#f0f3ee] rounded-[10px] p-4 leading-relaxed"
              >
                Les dons en ligne seront bientôt disponibles. Merci pour votre soutien !
              </p>
            )}

            <p className="text-center text-xs text-[#8a8a8a] leading-relaxed">
              {paypalLink && <>Redirection vers PayPal sécurisé.<br /></>}
              Reçu fiscal disponible sur demande.
            </p>

          </div>
        </div>
      </div>

    </div>
  );
}
