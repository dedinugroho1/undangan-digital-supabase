"use server";

import { ambilTamuMilik, ambilUndanganMilik } from "@/lib/data";
import { teksAcak } from "@/lib/keamanan";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientServer } from "@/lib/supabase/server";
import type { Guest } from "@/lib/types";
import { BATAS } from "@/lib/validasi";

export type BarisImpor = { nama: string; grup: string };
export type HasilTamu = { error?: string; ditolak?: { nama: string; error: string }[]; jumlahDibuat?: number; tamu?: Guest[] };

const PESAN_TIDAK_DITEMUKAN = "Undangan tidak ditemukan.";

// Impor tamu dari tempel teks atau CSV. Setiap tamu mendapat token acak 10 karakter untuk link pribadinya.
export async function imporTamu(invitationId: string, baris: BarisImpor[]): Promise<HasilTamu> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(invitationId, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };
  if (!Array.isArray(baris) || baris.length === 0) return { error: "Masukkan minimal satu nama tamu." };

  const ditolak: { nama: string; error: string }[] = [];
  const valid: { nama: string; grup: string | null }[] = [];
  for (const b of baris.slice(0, BATAS.tamuPerUndangan + 1)) {
    const nama = String(b?.nama ?? "").trim();
    const grup = String(b?.grup ?? "").trim().slice(0, 30) || null;
    if (!nama) continue;
    if (nama.length > BATAS.namaTamu) ditolak.push({ nama, error: `Nama maksimal ${BATAS.namaTamu} karakter.` });
    else valid.push({ nama, grup });
  }
  if (valid.length === 0) return { ditolak, error: ditolak.length > 0 ? undefined : "Masukkan minimal satu nama tamu." };

  const sekarang = await ambilTamuMilik(invitationId);
  const sisa = BATAS.tamuPerUndangan - sekarang.length;
  if (valid.length > sisa) return { error: `Maksimal ${BATAS.tamuPerUndangan} tamu per undangan. Anda bisa menambah ${sisa} tamu lagi.`, ditolak };

  const supabase = await buatClientServer();
  // Bentrok token sangat jarang; bila terjadi, seluruh batch dicoba ulang dengan token baru.
  for (let percobaan = 0; percobaan < 3; percobaan++) {
    const { error } = await supabase.from("guests").insert(valid.map((b) => ({ invitation_id: invitationId, nama: b.nama, grup: b.grup, token: teksAcak(10) })));
    if (!error) return { ditolak, jumlahDibuat: valid.length, tamu: await ambilTamuMilik(invitationId) };
    if (error.code !== "23505") {
      console.error("Gagal mengimpor tamu", error.code, error.message);
      if (error.code === "P0001") return { error: `Maksimal ${BATAS.tamuPerUndangan} tamu per undangan.`, ditolak };
      return { error: "Tamu belum bisa disimpan. Coba lagi.", ditolak };
    }
  }
  return { error: "Tamu belum bisa disimpan. Coba lagi.", ditolak };
}

// Dicatat saat pengantin menekan tombol kirim WhatsApp untuk tamu tersebut.
export async function tandaiTerkirim(invitationId: string, guestId: string): Promise<HasilTamu> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(invitationId, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };
  const supabase = await buatClientServer();
  const { error } = await supabase.from("guests").update({ dikirim_at: new Date().toISOString() }).eq("id", guestId).eq("invitation_id", invitationId);
  if (error) {
    console.error("Gagal menandai tamu terkirim", error.code, error.message);
    return { error: "Status kirim belum tersimpan." };
  }
  return { tamu: await ambilTamuMilik(invitationId) };
}

export async function hapusTamu(invitationId: string, guestId: string): Promise<HasilTamu> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(invitationId, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };
  const supabase = await buatClientServer();
  const { error } = await supabase.from("guests").delete().eq("id", guestId).eq("invitation_id", invitationId);
  if (error) {
    console.error("Gagal menghapus tamu", error.code, error.message);
    return { error: "Tamu belum bisa dihapus. Coba lagi." };
  }
  return { tamu: await ambilTamuMilik(invitationId) };
}
