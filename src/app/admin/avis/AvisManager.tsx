"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { setAvisStatut, deleteAvis } from "@/app/actions/admin";
import { Check, EyeOff, Trash2, MessageSquareHeart } from "lucide-react";
import Stars from "@/components/ui/Stars";
import { cn } from "@/lib/utils";
import type { Avis, AvisStatut } from "@/types";

const TABS: { key: AvisStatut; label: string }[] = [
  { key: "en_attente", label: "En attente" },
  { key: "publie",     label: "Publiés"    },
  { key: "masque",     label: "Masqués"    },
];

export default function AvisManager({ avis: initial }: { avis: Avis[] }) {
  const router = useRouter();
  const [avis, setAvis] = useState(initial);
  const [tab, setTab] = useState<AvisStatut>("en_attente");
  const [msg, setMsg] = useState("");

  const toast = (m: string) => { setMsg(m); setTimeout(() => setMsg(""), 3000); };
  const count = (s: AvisStatut) => avis.filter((a) => a.statut === s).length;

  const changeStatut = async (id: string, statut: AvisStatut) => {
    const res = await setAvisStatut(id, statut);
    if (res.success) {
      setAvis((p) => p.map((a) => (a.id === id ? { ...a, statut } : a)));
      toast(statut === "publie" ? "✅ Avis publié." : "✅ Avis masqué.");
      router.refresh();
    } else toast("❌ " + res.error);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Supprimer définitivement cet avis ?")) return;
    const res = await deleteAvis(id);
    if (res.success) {
      setAvis((p) => p.filter((a) => a.id !== id));
      toast("✅ Avis supprimé.");
      router.refresh();
    } else toast("❌ " + res.error);
  };

  const list = avis.filter((a) => a.statut === tab);

  return (
    <div className="flex flex-col gap-4">
      {msg && <div className="bg-[#f0f3ee] text-[#839678] px-4 py-3 rounded-[10px] text-sm font-medium">{msg}</div>}

      <div className="flex gap-2 overflow-x-auto pb-1" role="tablist">
        {TABS.map(({ key, label }) => (
          <button
            key={key}
            role="tab"
            aria-selected={tab === key}
            onClick={() => setTab(key)}
            className={cn(
              "flex items-center gap-2 px-4 py-2 rounded-full text-sm font-semibold whitespace-nowrap transition-all",
              tab === key ? "bg-[#839678] text-white" : "bg-white text-[#4a4a4a] hover:bg-[#f0f3ee]"
            )}
          >
            {label}
            <span className={cn("text-xs px-2 py-0.5 rounded-full", tab === key ? "bg-white/20" : "bg-[#f0f3ee] text-[#839678]")}>{count(key)}</span>
          </button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="text-center py-16 text-[#8a8a8a]">
          <MessageSquareHeart size={40} className="mx-auto mb-3 opacity-30" />
          <p className="font-medium">Aucun avis dans cette catégorie.</p>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          {list.map((a) => (
            <div key={a.id} className="bg-white rounded-[10px] shadow-sm p-5 flex flex-col gap-3 border-l-4 border-[#839678]">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="flex flex-col gap-1">
                  <span className="font-semibold text-[#1c1c1c] text-sm">{a.prenom} {a.nom}</span>
                  {a.note ? <Stars note={a.note} size={14} /> : <span className="text-xs text-[#8a8a8a]">Sans note</span>}
                </div>
                <span className="text-xs text-[#8a8a8a]">{new Date(a.created_at).toLocaleDateString("fr-FR", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" })}</span>
              </div>
              <p className="text-sm text-[#4a4a4a] leading-relaxed bg-[#F6F6F6] rounded-[10px] p-3 whitespace-pre-line break-words">{a.contenu}</p>
              <div className="flex flex-wrap gap-2">
                {a.statut !== "publie" && (
                  <button onClick={() => changeStatut(a.id, "publie")} className="flex items-center gap-1.5 text-xs font-semibold text-[#839678] bg-[#f0f3ee] hover:bg-[#839678] hover:text-white px-3 py-2 rounded-full transition-all">
                    <Check size={13} /> Approuver
                  </button>
                )}
                {a.statut !== "masque" && (
                  <button onClick={() => changeStatut(a.id, "masque")} className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-amber-50 hover:bg-amber-500 hover:text-white px-3 py-2 rounded-full transition-all">
                    <EyeOff size={13} /> {a.statut === "publie" ? "Dépublier" : "Masquer"}
                  </button>
                )}
                <button onClick={() => handleDelete(a.id)} className="flex items-center gap-1.5 text-xs font-semibold text-red-400 bg-red-50 hover:bg-red-500 hover:text-white px-3 py-2 rounded-full transition-all">
                  <Trash2 size={13} /> Supprimer
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
