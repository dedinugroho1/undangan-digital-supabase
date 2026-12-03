"use server";

import { updateTag } from "next/cache";
import { tagUndangan } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";

export type HasilHapus = { ok?: boolean; error?: string; status?: 403 | 404 | 500 };

export async function hapusUcapan(ucapanId: string): Promise<HasilHapus> {
  const pengguna = await wajibPengantin();
  if (!/^[0-9a-f-]{36}$/.test(ucapanId)) return { error: "Ucapan tidak ditemukan.", status: 404 };

  // Kepemilikan dibandingkan di server sebelum menghapus, lalu RLS menjaga lapisan kedua.
  const { data: ucapan, error } = await buatClientAdmin().from("wishes").select("id, invitations!inner(owner_id, link_slug)").eq("id", ucapanId).maybeSingle<{
    id: string;
    invitations: { owner_id: string; link_slug: string };
  }>();
  if (error) {
    console.error("Gagal membaca ucapan", error.code, error.message);
    return { error: "Ucapan belum bisa dihapus. Coba lagi.", status: 500 };
  }
  if (!ucapan) return { error: "Ucapan tidak ditemukan.", status: 404 };
  if (ucapan.invitations.owner_id !== pengguna.id) {
    console.warn("Penolakan hapus ucapan", { ucapanId, pengguna: pengguna.id });
    return { error: "Anda tidak memiliki akses untuk menghapus ucapan ini.", status: 403 };
  }

  const supabase = await buatClientServer();
  const { error: errorHapus, count } = await supabase.from("wishes").delete({ count: "exact" }).eq("id", ucapanId);
  if (errorHapus || count === 0) {
    console.error("Gagal menghapus ucapan", errorHapus?.code, errorHapus?.message);
    return { error: "Ucapan belum bisa dihapus. Coba lagi.", status: 500 };
  }
  updateTag(tagUndangan(ucapan.invitations.link_slug));
  return { ok: true };
}
