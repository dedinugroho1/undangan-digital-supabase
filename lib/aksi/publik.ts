"use server";

import { updateTag } from "next/cache";
import { headers } from "next/headers";
import { KOLOM_UCAPAN, tagUndangan } from "@/lib/data";
import { hashIp, umurStempelMs } from "@/lib/keamanan";
import { bersihkanTeks } from "@/lib/section";
import { buatClientAdmin } from "@/lib/supabase/admin";
import type { Kehadiran, Wish } from "@/lib/types";
import { BATAS } from "@/lib/validasi";

const BATAS_KIRIMAN_PER_JAM = 10;
const UMUR_MINIMAL_MS = 3000;
const PESAN_TERLALU_BANYAK = "Terlalu banyak kiriman. Coba lagi beberapa saat lagi.";

export type HasilKirim = { ok?: boolean; error?: string; errors?: { nama?: string; pesan?: string; kehadiran?: string; jumlah?: string }; ucapan?: Wish };

async function ambilIp(): Promise<string> {
  const daftar = await headers();
  return daftar.get("x-forwarded-for")?.split(",")[0]?.trim() || daftar.get("x-real-ip") || "tidak-diketahui";
}

// Pemeriksaan bersama RSVP dan ucapan: bot, umur formulir, status undangan, dan batas kiriman per IP.
async function periksaKiriman(formData: FormData): Promise<{ error: string } | { invitationId: string; slug: string; ipHash: string }> {
  if (String(formData.get("situs_web") ?? "") !== "") return { error: "Kiriman tidak dapat diproses." };

  const umur = umurStempelMs(String(formData.get("stempel") ?? ""));
  if (umur === null) return { error: "Formulir kedaluwarsa. Muat ulang halaman lalu coba lagi." };
  if (umur < UMUR_MINIMAL_MS) return { error: "Kiriman terlalu cepat. Tunggu beberapa detik lalu coba lagi." };

  const slug = String(formData.get("slug") ?? "");
  const admin = buatClientAdmin();
  const { data: undangan, error } = await admin.from("invitations").select("id, status").eq("link_slug", slug).maybeSingle();
  if (error) {
    console.error("Gagal membaca undangan untuk kiriman", error.code, error.message);
    return { error: "Kiriman belum bisa diproses. Coba lagi." };
  }
  if (!undangan || undangan.status !== "aktif") return { error: "Undangan belum aktif. Kiriman belum bisa diterima." };

  const ipHash = hashIp(await ambilIp());
  const { data: diizinkan, error: errorKuota } = await admin.rpc("pakai_kuota_kiriman", {
    p_kunci: `kiriman:${ipHash}`,
    p_batas: BATAS_KIRIMAN_PER_JAM,
    p_jendela_detik: 3600,
  });
  if (errorKuota) {
    console.error("Gagal memeriksa batas kiriman", errorKuota.code, errorKuota.message);
    return { error: "Kiriman belum bisa diproses. Coba lagi." };
  }
  if (!diizinkan) return { error: PESAN_TERLALU_BANYAK };

  return { invitationId: undangan.id, slug, ipHash };
}

function validasiNama(nama: string): string | undefined {
  if (nama.length === 0) return "Isi nama Anda.";
  if (nama.length > BATAS.namaTamu) return "Nama maksimal 60 karakter.";
  return undefined;
}

const KEHADIRAN: Kehadiran[] = ["hadir", "tidak_hadir", "masih_ragu"];

export async function kirimRsvp(_: HasilKirim, formData: FormData): Promise<HasilKirim> {
  const nama = String(formData.get("nama") ?? "").trim();
  const kehadiran = String(formData.get("kehadiran") ?? "");
  const jumlah = Number(formData.get("jumlah_tamu"));

  const errors = {
    nama: validasiNama(nama),
    kehadiran: KEHADIRAN.includes(kehadiran as Kehadiran) ? undefined : "Pilih salah satu konfirmasi kehadiran.",
    jumlah: Number.isInteger(jumlah) && jumlah >= BATAS.jumlahTamuMin && jumlah <= BATAS.jumlahTamuMaks ? undefined : "Jumlah tamu 1 sampai 5 orang.",
  };
  if (errors.nama || errors.kehadiran || errors.jumlah) return { errors };

  const cek = await periksaKiriman(formData);
  if ("error" in cek) return { error: cek.error };

  const admin = buatClientAdmin();
  const token = String(formData.get("tamu") ?? "");
  let guestId: string | null = null;
  if (/^[A-Za-z0-9]{10}$/.test(token)) {
    const { data } = await admin.from("guests").select("id").eq("token", token).eq("invitation_id", cek.invitationId).maybeSingle();
    guestId = data?.id ?? null;
  }

  const { error } = await admin.from("rsvps").insert({
    invitation_id: cek.invitationId,
    guest_id: guestId,
    nama,
    kehadiran,
    jumlah_tamu: jumlah,
    ip_hash: cek.ipHash,
  });
  if (error) {
    console.error("Gagal menyimpan RSVP", error.code, error.message);
    return { error: "RSVP belum tersimpan. Coba lagi." };
  }
  return { ok: true };
}

export async function kirimUcapan(_: HasilKirim, formData: FormData): Promise<HasilKirim> {
  const nama = bersihkanTeks(String(formData.get("nama") ?? ""));
  const pesan = bersihkanTeks(String(formData.get("pesan") ?? ""));
  const isianHadir = String(formData.get("kehadiran") ?? "");
  const kehadiran = KEHADIRAN.includes(isianHadir as Kehadiran) ? isianHadir : null;

  const errors = {
    nama: validasiNama(nama),
    pesan: pesan.length === 0 ? "Tulis ucapan Anda." : pesan.length > BATAS.ucapan ? "Ucapan maksimal 500 karakter." : undefined,
  };
  if (errors.nama || errors.pesan) return { errors };

  const cek = await periksaKiriman(formData);
  if ("error" in cek) return { error: cek.error };

  const { data, error } = await buatClientAdmin()
    .from("wishes")
    .insert({ invitation_id: cek.invitationId, nama, pesan, kehadiran, ip_hash: cek.ipHash })
    .select(KOLOM_UCAPAN)
    .single<Wish>();
  if (error) {
    console.error("Gagal menyimpan ucapan", error.code, error.message);
    return { error: "Ucapan belum tersimpan. Coba lagi." };
  }
  updateTag(tagUndangan(cek.slug));
  return { ok: true, ucapan: data };
}
