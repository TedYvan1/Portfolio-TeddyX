import type { Metadata } from "next";
import { AdminTitle } from "@/components/admin/admin-title";
import { RecordForm } from "@/components/admin/record-form";
import { requireAdmin } from "@/lib/admin/auth";
import { profileFields } from "@/lib/admin/collections";
import { saveProfile } from "../../actions";

export const metadata: Metadata = { title: "Profil" };

export default async function ProfilePage() {
  const { supabase } = await requireAdmin();
  const { data } = await supabase.from("profile").select("*").eq("id", 1).maybeSingle();

  return (
    <div className="max-w-5xl">
      <AdminTitle title="Profil" label="Repris sur tout le site" description="Ton nom, ton accroche, tes liens et ton CV, repris sur tout le site." />
      <RecordForm fields={profileFields} values={data ?? {}} action={saveProfile} />
    </div>
  );
}
