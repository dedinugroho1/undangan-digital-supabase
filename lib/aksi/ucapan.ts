"use server";

import { updateTag } from "next/cache";
import { tagUndangan } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";

export type HasilUcapan = { ok?: boolean; error?: string; status?: 403 | 404 | 500 };

type UcapanMilik = { id: string; invitations: { owner_id: string; link_slug: string } };

// Kepemilikan dibandingkan di server sebelum mengubah ucapan, lalu RLS menjaga lapisan kedua.
async function periksaUcapan(ucapanId: string): Promise<{ ucapan: UcapanMilik } | HasilUcapan> {
  const pengguna = await wajibPengantin();
  if (!/^[0-9a-f-]{36}$/.test(ucapanId)) return { error: "Ucapan tidak ditemukan.", status: 404 };
  const { data, error } = await buatClientAdmin().from("wishes").select("id, invitations!inner(owner_id, link_slug)").eq("id", ucapanId).maybeSingle<UcapanMilik>();
  if (error) {
    console.error("Gagal membaca ucapan", error.code, error.message);
    return { error: "Ucapan belum bisa diubah. Coba lagi.", status: 500 };
  }
  if (!data) return { error: "Ucapan tidak ditemukan.", status: 404 };
  if (data.invitations.owner_id !== pengguna.id) {
    console.warn("Penolakan ubah ucapan", { ucapanId, pengguna: pengguna.id });
    return { error: "Anda tidak memiliki akses ke ucapan ini.", status: 403 };
  }
  return { ucapan: data };
}

export async function hapusUcapan(ucapanId: string): Promise<HasilUcapan> {
  const cek = await periksaUcapan(ucapanId);
  if (!("ucapan" in cek)) return cek;
  const supabase = await buatClientServer();
  const { error, count } = await supabase.from("wishes").delete({ count: "exact" }).eq("id", ucapanId);
  if (error || count === 0) {
    console.error("Gagal menghapus ucapan", error?.code, error?.message);
    return { error: "Ucapan belum bisa dihapus. Coba lagi.", status: 500 };
  }
  updateTag(tagUndangan(cek.ucapan.invitations.link_slug));
  return { ok: true };
}

// Sematkan ucapan ke posisi teratas, atau sembunyikan dari undangan tanpa menghapusnya.
export async function aturUcapan(ucapanId: string, perubahan: { disematkan?: boolean; disembunyikan?: boolean }): Promise<HasilUcapan> {
  const cek = await periksaUcapan(ucapanId);
  if (!("ucapan" in cek)) return cek;
  const isi: { disematkan?: boolean; disembunyikan?: boolean } = {};
  if (typeof perubahan.disematkan === "boolean") isi.disematkan = perubahan.disematkan;
  if (typeof perubahan.disembunyikan === "boolean") isi.disembunyikan = perubahan.disembunyikan;
  if (Object.keys(isi).length === 0) return { error: "Tidak ada perubahan." };
  const supabase = await buatClientServer();
  const { error } = await supabase.from("wishes").update(isi).eq("id", ucapanId);
  if (error) {
    console.error("Gagal mengubah ucapan", error.code, error.message);
    return { error: "Ucapan belum bisa diubah. Coba lagi.", status: 500 };
  }
  updateTag(tagUndangan(cek.ucapan.invitations.link_slug));
  return { ok: true };
}
