import type { ReactNode } from "react";
import AdminSidebar from "@/components/layout/AdminSidebar";
import { createClient } from "@/lib/supabase/server";

export default async function AdminLayout({ children }: { children: ReactNode }) {
  // Nombre d'avis à modérer (0 si non connecté : la RLS masque les avis non publiés)
  const supabase = await createClient();
  const { count } = await supabase
    .from("avis")
    .select("id", { count: "exact", head: true })
    .eq("statut", "en_attente");

  return (
    <div className="min-h-screen bg-[#F6F6F6] flex">
      <AdminSidebar avisEnAttente={count ?? 0} />
      {/* pt-14 sur mobile pour compenser la top bar fixe */}
      <main className="flex-1 overflow-auto pt-14 md:pt-0 p-4 md:p-8">
        {children}
      </main>
    </div>
  );
}
