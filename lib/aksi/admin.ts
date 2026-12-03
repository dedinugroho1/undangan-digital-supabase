"use server";

import { updateTag } from "next/cache";
import { tagUndangan } from "@/lib/data";
import { wajibAdmin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import type { StatusUndangan } from "@/lib/types";

export type HasilUbahStatus = { error?: string; status?: StatusUndangan };

export async function ubahStatusUndangan(invitationId: string, aktifkan: boolean): Promise<HasilUbahStatus> {
  const admin = await wajibAdmin();
  // Pemeriksaan kedua lewat fungsi is_admin() di database dengan sesi pengguna.
  const supabase = await buatClientServer();
  const { data: adalahAdmin, error: errorPeran } = await supabase.rpc("is_admin");
  if (errorPeran || adalahAdmin !== true) {
    console.warn("Penolakan ubah status oleh bukan admin", { pengguna: admin.id });
    return { error: "Anda tidak memiliki akses." };
  }

  // Nonaktifkan mengembalikan status ke Draft (asumsi PRD).
  const statusBaru: StatusUndangan = aktifkan ? "aktif" : "draft";
  const { data, error } = await buatClientAdmin()
    .from("invitations")
    .update({ status: statusBaru })
    .eq("id", invitationId)
    .select("id, link_slug, status")
    .maybeSingle<{ id: string; link_slug: string; status: StatusUndangan }>();
  if (error) {
    console.error("Gagal mengubah status undangan", invitationId, error.code, error.message);
    return { error: "Status belum bisa diubah. Coba lagi." };
  }
  if (!data) return { error: "Undangan tidak ditemukan." };

  console.info("Status undangan diubah admin", { admin: admin.id, undangan: data.id, slug: data.link_slug, status: statusBaru });
  updateTag(tagUndangan(data.link_slug));
  return { status: data.status };
}
