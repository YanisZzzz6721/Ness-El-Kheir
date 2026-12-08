"use client";

import { useState } from "react";
import { updateSiteContent } from "@/app/actions/admin";
import { Save, Check } from "lucide-react";
import { getValidPaypalUrl, PAYPAL_URL_ERROR } from "@/lib/paypal";
import { JOIN_CONTENT_DEFAULTS } from "@/content/join-content";

interface Field { id: string; label: string; hint?: string; multiline?: boolean; url?: boolean }

const SECTIONS: { title: string; emoji: string; fields: Field[] }[] = [
  {
    title: "Page d'accueil — Hero", emoji: "🏠",
    fields: [
      { id: "hero_titre",       label: "Titre principal",           hint: 'Ex : "Ness el Kheir"' },
      { id: "hero_subtitle",    label: "Sous-titre",                hint: 'Ex : "association"' },
      { id: "hero_description", label: "Description d\'accroche",   hint: "Texte sous le titre", multiline: true },
      { id: "hero_tags",        label: "Tags d\'activités",         hint: "Séparés par des virgules : Collectes,Maraudes,…" },
    ],
  },
  {
    title: "À propos", emoji: "💚",
    fields: [
      { id: "apropos_texte", label: "Texte de présentation", multiline: true },
      { id: "stats_benevoles",    label: "Nombre de bénévoles",     hint: 'Ex : "+80"' },
      { id: "stats_maraudes",     label: "Nombre de maraudes",      hint: 'Ex : "12"' },
      { id: "stats_actions",      label: "Nombre d\'actions sociales", hint: 'Ex : "5"' },
      { id: "stats_partenariats", label: "Nombre de partenariats",  hint: 'Ex : "2"' },
    ],
  },
  {
    title: "Rejoindre", emoji: "🙋‍♀️",
    fields: [
      { id: "rejoindre_label", label: "Petit label au-dessus du titre" },
      { id: "rejoindre_titre", label: "Titre principal de la section" },
      { id: "rejoindre_texte", label: "Texte sous le titre", multiline: true },
      { id: "rejoindre_conditions_titre", label: "Titre au-dessus des conditions" },
      { id: "rejoindre_condition_1", label: "Condition n°1" },
      { id: "rejoindre_condition_2", label: "Condition n°2" },
      { id: "rejoindre_condition_3", label: "Condition n°3" },
      { id: "rejoindre_cta_texte", label: "Phrase avant le bouton", multiline: true },
      { id: "rejoindre_bouton_texte", label: "Texte du bouton bénévole" },
      { id: "google_form_url",  label: "Lien formulaire bénévole", hint: "URL Google Form" },
      { id: "rejoindre_questions_texte", label: "Phrase avant le lien Contact" },
      { id: "rejoindre_contact_texte", label: "Texte du lien Contact" },
    ],
  },
  {
    title: "Contact", emoji: "📞",
    fields: [
      { id: "contact_titre", label: "Titre de la section contact" },
      { id: "contact_texte", label: "Texte de la section contact", multiline: true },
      { id: "instagram_handle", label: "Compte Instagram",  hint: 'Ex : "@nasselkheir"' },
      { id: "telephone",        label: "Numéro de téléphone", hint: 'Ex : "06 00 00 00 00"' },
      { id: "email",            label: "Adresse email" },
    ],
  },
  {
    title: "Section Don", emoji: "🙏",
    fields: [
      { id: "don_titre", label: "Titre section don" },
      { id: "don_texte", label: "Texte section don", multiline: true },
      { id: "paypal_link", label: "Lien PayPal", hint: "https://www.paypal.com/… ou https://paypal.me/… (laisser vide pour masquer le bouton de don)", url: true },
    ],
  },
  {
    title: "Footer", emoji: "📄",
    fields: [
      { id: "footer_description", label: "Description dans le footer", multiline: true },
    ],
  },
];

export default function ContenuManager({ content: initial }: { content: Record<string, string> }) {
  const [values, setValues] = useState<Record<string, string>>({
    ...JOIN_CONTENT_DEFAULTS,
    ...initial,
  });
  const [saved, setSaved] = useState<Record<string, boolean>>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState<string | null>(null);

  /** Sauvegarde un champ éditable et affiche le résultat sous le champ concerné.
   * Quoi : envoie la valeur à l'action serveur puis met à jour le retour visuel.
   * Input : l'identifiant du champ à enregistrer.
   * Output : une promesse résolue après la tentative d'enregistrement.
   * Effets de bord : écrit dans Supabase via une action serveur et modifie l'état du formulaire.
   */
  const handleSave = async (id: string) => {
    setLoading(id);
    setErrors((previous) => ({ ...previous, [id]: "" }));

    if (id === "paypal_link" && (values[id] ?? "").trim() !== "" && !getValidPaypalUrl(values[id])) {
      setErrors((previous) => ({ ...previous, [id]: PAYPAL_URL_ERROR }));
      setLoading(null);
      return;
    }

    try {
      const result = await updateSiteContent(id, values[id] ?? "");
      if (!result.success) {
        setErrors((previous) => ({
          ...previous,
          [id]: result.error ?? "Impossible d’enregistrer ce champ.",
        }));
        return;
      }

      setSaved((previous) => ({ ...previous, [id]: true }));
      setTimeout(
        () => setSaved((previous) => ({ ...previous, [id]: false })),
        2000,
      );
    } catch (error) {
      console.error(`[ContenuManager] Échec de sauvegarde du champ ${id} :`, error);
      setErrors((previous) => ({
        ...previous,
        [id]: "La sauvegarde a échoué. Vérifiez votre connexion puis réessayez.",
      }));
    } finally {
      setLoading(null);
    }
  };

  return (
    <div className="flex flex-col gap-6">
      {SECTIONS.map((section) => (
        <div key={section.title} className="bg-white rounded-[16px] shadow-sm p-4 sm:p-6 flex flex-col gap-5">
          <h2 className="font-semibold text-[#1c1c1c] text-base flex items-center gap-2">
            <span>{section.emoji}</span> {section.title}
          </h2>
          {section.fields.map((field) => (
            <div key={field.id} className="flex flex-col gap-1.5">
              <label className="text-xs font-semibold text-[#4a4a4a] uppercase tracking-wide">{field.label}</label>
              {field.hint && <p className="text-xs text-[#8a8a8a]">{field.hint}</p>}
              <div className="flex flex-col sm:flex-row gap-2 items-stretch sm:items-start">
                {field.multiline ? (
                  <textarea
                    value={values[field.id] ?? ""}
                    onChange={e => setValues(p => ({ ...p, [field.id]: e.target.value }))}
                    rows={3}
                    className="form-input resize-none flex-1"
                  />
                ) : (
                  <input
                    type={field.url ? "url" : "text"}
                    inputMode={field.url ? "url" : undefined}
                    placeholder={field.url ? "https://paypal.me/votrenom" : undefined}
                    value={values[field.id] ?? ""}
                    onChange={e => setValues(p => ({ ...p, [field.id]: e.target.value }))}
                    className="form-input flex-1"
                  />
                )}
                <button
                  onClick={() => handleSave(field.id)}
                  disabled={loading === field.id}
                  className={`flex-shrink-0 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-[10px] text-sm font-semibold transition-all w-full sm:w-auto ${saved[field.id] ? "bg-green-100 text-green-600" : "bg-[#f0f3ee] text-[#839678] hover:bg-[#839678] hover:text-white"}`}
                >
                  {saved[field.id] ? <Check size={15} /> : <Save size={15} />}
                  {loading === field.id
                    ? "Enregistrement…"
                    : saved[field.id]
                      ? "Sauvegardé !"
                      : "Sauvegarder"}
                </button>
              </div>
              {errors[field.id] && (
                <p role="alert" className="text-xs font-medium text-red-600">
                  {errors[field.id]}
                </p>
              )}
            </div>
          ))}
        </div>
      ))}
    </div>
  );
}
