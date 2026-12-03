"use server";

import { ambilTamuMilik, ambilUndanganMilik } from "@/lib/data";
import { teksAcak } from "@/lib/keamanan";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientServer } from "@/lib/supabase/server";
import type { Guest } from "@/lib/types";
import { BATAS, uraiNamaTamu, type BarisTamu } from "@/lib/validasi";

export type HasilTamu = { error?: string; ditolak?: BarisTamu[]; jumlahDibuat?: number; tamu?: Guest[] };

export async function buatLinkTamu(invitationId: string, teks: string): Promise<HasilTamu> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(invitationId, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };

  const baris = uraiNamaTamu(String(teks));
  const valid = baris.filter((b) => !b.error);
  const ditolak = baris.filter((b) => b.error);
  if (baris.length === 0) return { error: "Tempel minimal satu nama tamu." };
  if (valid.length === 0) return { ditolak };

  const sekarang = await ambilTamuMilik(invitationId);
  const sisa = BATAS.tamuPerUndangan - sekarang.length;
  if (valid.length > sisa) {
    return { error: `Maksimal ${BATAS.tamuPerUndangan} tamu per undangan. Anda bisa menambah ${sisa} tamu lagi.`, ditolak };
  }

  const supabase = await buatClientServer();
  // Token 10 karakter acak. Bentrok sangat jarang; bila terjadi, seluruh batch dicoba ulang dengan token baru.
  for (let percobaan = 0; percobaan < 3; percobaan++) {
    const { error } = await supabase.from("guests").insert(valid.map((b) => ({ invitation_id: invitationId, nama: b.nama, token: teksAcak(10) })));
    if (!error) return { ditolak, jumlahDibuat: valid.length, tamu: await ambilTamuMilik(invitationId) };
    if (error.code !== "23505") {
      console.error("Gagal membuat link tamu", error.code, error.message);
      if (error.code === "P0001") return { error: `Maksimal ${BATAS.tamuPerUndangan} tamu per undangan.`, ditolak };
      return { error: "Link tamu belum bisa dibuat. Coba lagi.", ditolak };
    }
  }
  return { error: "Link tamu belum bisa dibuat. Coba lagi.", ditolak };
}
