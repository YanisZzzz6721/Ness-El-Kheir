import { createClient } from "@/lib/supabase/server";
import AvisManager from "./AvisManager";
import type { Avis } from "@/types";

export default async function AdminAvisPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("avis").select("*").order("created_at", { ascending: false });
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="font-[family-name:var(--font-source-serif)] text-3xl text-[#1c1c1c] font-light">Avis</h1>
        <p className="text-[#8a8a8a] text-sm mt-1">Modérez les avis laissés par les visiteurs.</p>
      </div>
      <AvisManager avis={(data ?? []) as Avis[]} />
    </div>
  );
}
