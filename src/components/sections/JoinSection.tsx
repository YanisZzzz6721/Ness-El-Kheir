import IconDot from "@/components/ui/IconDot";
import SectionTitle from "@/components/ui/SectionTitle";
import ScrollReveal from "@/components/ui/ScrollReveal";
import { CheckCircle2, Hand } from "lucide-react";
import { JOIN_CONTENT_DEFAULTS } from "@/content/join-content";

interface Props { content: Record<string, string> }

/** Affiche la section de recrutement à partir des textes administrables.
 * Quoi : compose le titre, les conditions et les appels à l'action de la section Rejoindre.
 * Input : le contenu public indexé par identifiant Supabase.
 * Output : la section React rendue avec des valeurs par défaut si un champ n'existe pas encore.
 * Effets de bord : aucun.
 */
export default function JoinSection({ content }: Props) {
  const conditions = [
    {
      id: "condition-1",
      text: content.rejoindre_condition_1 ?? JOIN_CONTENT_DEFAULTS.rejoindre_condition_1,
    },
    {
      id: "condition-2",
      text: content.rejoindre_condition_2 ?? JOIN_CONTENT_DEFAULTS.rejoindre_condition_2,
    },
    {
      id: "condition-3",
      text: content.rejoindre_condition_3 ?? JOIN_CONTENT_DEFAULTS.rejoindre_condition_3,
    },
  ];

  return (
    <section id="rejoindre" className="section bg-[#F6F6F6]">
      <div className="container-site">
        <div className="max-w-3xl mx-auto flex flex-col gap-10">
          <ScrollReveal>
            <SectionTitle
              label={content.rejoindre_label ?? JOIN_CONTENT_DEFAULTS.rejoindre_label}
              title={content.rejoindre_titre ?? JOIN_CONTENT_DEFAULTS.rejoindre_titre}
              subtitle={content.rejoindre_texte ?? JOIN_CONTENT_DEFAULTS.rejoindre_texte}
            />
          </ScrollReveal>

          <ScrollReveal delay={2} direction="scale">
            <div className="bubble bg-white rounded-[16px] p-8 md:p-10 flex flex-col gap-8">
              <div>
                <h3 className="text-[#1c1c1c] text-xl mb-5 font-[family-name:var(--font-source-serif)]">
                  {content.rejoindre_conditions_titre
                    ?? JOIN_CONTENT_DEFAULTS.rejoindre_conditions_titre}
                </h3>
                <ul className="flex flex-col gap-4">
                  {conditions.map((condition) => (
                    <li key={condition.id} className="flex items-center gap-3">
                      <CheckCircle2 size={20} className="text-[#839678] flex-shrink-0 fill-[#f0f3ee] stroke-[#839678]" />
                      <span className="text-[#4a4a4a] font-medium">{condition.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="border-t border-[#e8e8e8] pt-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <p className="text-sm text-[#8a8a8a]">
                  {content.rejoindre_cta_texte ?? JOIN_CONTENT_DEFAULTS.rejoindre_cta_texte}
                </p>
                <a href={content.google_form_url ?? "#"} target="_blank" rel="noopener noreferrer" className="btn-primary btn-icon-pill flex-shrink-0">
                  <IconDot icon={Hand} />
                  {(content.rejoindre_bouton_texte
                    ?? JOIN_CONTENT_DEFAULTS.rejoindre_bouton_texte)
                    .replace(/\p{Extended_Pictographic}|\u200d|\ufe0f/gu, "")
                    .trim()}
                </a>
              </div>
            </div>
          </ScrollReveal>

          <ScrollReveal delay={3}>
            <p className="text-center text-sm text-[#8a8a8a]">
              {content.rejoindre_questions_texte
                ?? JOIN_CONTENT_DEFAULTS.rejoindre_questions_texte}{" "}
              <a href="#contact" className="text-[#839678] font-semibold hover:underline">
                {content.rejoindre_contact_texte
                  ?? JOIN_CONTENT_DEFAULTS.rejoindre_contact_texte}
              </a>
            </p>
          </ScrollReveal>
        </div>
      </div>
    </section>
  );
}
