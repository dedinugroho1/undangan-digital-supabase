"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { bersihkanPerubahan } from "@/lib/aturan-editor";
import { FOTO_CONTOH, ambilUndanganMilik, keFoto, tagUndangan } from "@/lib/data";
import { teksAcak } from "@/lib/keamanan";
import { ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import { adalahSlugTema } from "@/lib/tema/registry";
import type { Foto } from "@/lib/types";
import { BATAS, validasiFoto, validasiSlug } from "@/lib/validasi";

const PESAN_TERPAKAI = "Link ini sudah dipakai. Coba link lain.";
const PESAN_TIDAK_DITEMUKAN = "Undangan tidak ditemukan.";

async function linkSudahDipakai(slug: string): Promise<boolean> {
  // Service role dipakai karena RLS menyembunyikan undangan milik pengantin lain.
  const { count, error } = await buatClientAdmin().from("invitations").select("id", { count: "exact", head: true }).eq("link_slug", slug);
  if (error) {
    console.error("Gagal memeriksa link", error.code, error.message);
    throw new Error("Ketersediaan link belum bisa diperiksa. Coba lagi.");
  }
  return (count ?? 0) > 0;
}

export type HasilCekLink = { tersedia: boolean; pesan: string | null; saran: string[] };

// Saran link dibuat dari link yang diketik, lalu disaring yang masih kosong dalam satu kueri.
async function saranLink(slug: string): Promise<string[]> {
  const dasar = slug.replace(/-+$/, "").slice(0, 32) || "undangan";
  const calon = [`${dasar}-wedding`, `${dasar}-2027`, `the-${dasar}`, `${dasar}-${teksAcak(2, "23456789")}`].filter((c) => !validasiSlug(c));
  const { data, error } = await buatClientAdmin().from("invitations").select("link_slug").in("link_slug", calon);
  if (error) {
    console.error("Gagal menyusun saran link", error.code, error.message);
    return [];
  }
  const terpakai = new Set(data.map((d) => d.link_slug));
  return calon.filter((c) => !terpakai.has(c)).slice(0, 3);
}

export async function cekLink(slug: string): Promise<HasilCekLink> {
  await wajibPengantin();
  const error = validasiSlug(slug);
  if (error) return { tersedia: false, pesan: error, saran: [] };
  if (!(await linkSudahDipakai(slug))) return { tersedia: true, pesan: null, saran: [] };
  return { tersedia: false, pesan: PESAN_TERPAKAI, saran: await saranLink(slug) };
}

const KOLOM_INTI = ["mempelai1_nama", "mempelai1_panggilan", "mempelai2_nama", "mempelai2_panggilan", "akad_waktu", "akad_lokasi", "resepsi_waktu", "resepsi_lokasi", "zona_waktu"];

export type MasukanBuat = { tema: string; slug: string; inti: Record<string, unknown>; tujuan: "draft" | "bayar"; paket: string };
export type HasilBuat = { error?: string; errors?: Record<string, string>; langkah?: number };

// Langkah terakhir stepper: undangan dibuat lalu data inti disimpan, kemudian diarahkan ke editor atau ke pembayaran.
export async function buatUndangan(masukan: MasukanBuat): Promise<HasilBuat> {
  const pengguna = await wajibPengantin();
  if (!adalahSlugTema(masukan.tema)) return { error: "Pilih tema undangan.", langkah: 0 };
  const slug = String(masukan.slug ?? "");
  const errorSlug = validasiSlug(slug) ?? ((await linkSudahDipakai(slug)) ? PESAN_TERPAKAI : null);
  if (errorSlug) return { errors: { link_slug: errorSlug }, langkah: 1 };

  const inti = Object.fromEntries(Object.entries(masukan.inti ?? {}).filter(([k]) => KOLOM_INTI.includes(k)));
  const errors: Record<string, string> = {};
  if (!String(inti.mempelai1_nama ?? "").trim()) errors.mempelai1_nama = "Isi nama lengkap mempelai pria.";
  if (!String(inti.mempelai2_nama ?? "").trim()) errors.mempelai2_nama = "Isi nama lengkap mempelai wanita.";
  const hasil = await bersihkanPerubahan(inti, "WIB");
  if ("error" in hasil) return { error: hasil.error, langkah: 2 };
  if ("errors" in hasil || Object.keys(errors).length > 0) return { errors: { ...("errors" in hasil ? hasil.errors : {}), ...errors }, langkah: 2 };

  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").insert({ owner_id: pengguna.id, link_slug: slug, tema: masukan.tema }).select("id").single();
  if (error) {
    if (error.code === "23505") return { errors: { link_slug: PESAN_TERPAKAI }, langkah: 1 };
    console.error("Gagal membuat undangan", error.code, error.message);
    return { error: "Undangan belum bisa disimpan. Coba lagi." };
  }
  const { error: errorInti } = await supabase.from("invitations").update(hasil.bersih).eq("id", data.id);
  if (errorInti) console.error("Gagal menyimpan data inti undangan baru", data.id, errorInti.code, errorInti.message);

  const paket = /^[a-z]{3,20}$/.test(masukan.paket) ? masukan.paket : "basic";
  redirect(masukan.tujuan === "bayar" ? `/dashboard/undangan/${data.id}/paket?paket=${paket}` : `/dashboard/undangan/${data.id}?baru=1`);
}

export type HasilGaleri = { error?: string; galeri?: Foto[] };

const EKSTENSI: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };

// Cek isi berkas, bukan hanya MIME dari browser yang bisa dipalsukan.
function tandaGambarCocok(bytes: Uint8Array, tipe: string): boolean {
  if (tipe === "image/jpeg") return bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff;
  if (tipe === "image/png") return bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47;
  if (tipe === "image/webp") return String.fromCharCode(...bytes.slice(0, 4)) === "RIFF" && String.fromCharCode(...bytes.slice(8, 12)) === "WEBP";
  return false;
}

async function galeriTerbaru(invitationId: string): Promise<Foto[]> {
  const { data, error } = await buatClientAdmin().from("galeri").select("id, invitation_id, storage_path, is_contoh, urutan").eq("invitation_id", invitationId).order("urutan");
  if (error) {
    console.error("Gagal membaca galeri", error.code, error.message);
    throw new Error("Galeri belum bisa dibaca. Muat ulang halaman.");
  }
  return data.map(keFoto);
}

export async function unggahFoto(id: string, formData: FormData): Promise<HasilGaleri> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };

  const berkas = formData.get("foto");
  if (!(berkas instanceof File) || berkas.size === 0) return { error: "Pilih foto yang akan diunggah." };
  const errorFoto = validasiFoto(berkas);
  if (errorFoto) return { error: errorFoto };
  const bytes = new Uint8Array(await berkas.arrayBuffer());
  if (!tandaGambarCocok(bytes, berkas.type)) return { error: "Berkas ini bukan foto JPG, PNG, atau WEBP yang valid." };

  const [sekarang, semuaPaket] = await Promise.all([galeriTerbaru(id), ambilPaket()]);
  const batas = semuaPaket.find((p) => p.kode === undangan.paket)?.batas_foto ?? BATAS.fotoPerUndangan;
  const terpakai = new Set(sekarang.map((f) => f.urutan));
  const urutan = Array.from({ length: batas }, (_, i) => i + 1).find((u) => !terpakai.has(u));
  if (!urutan) return { error: `Galeri paket Anda maksimal ${batas} foto. Upgrade paket untuk menambah foto.` };

  const admin = buatClientAdmin();
  const path = `${id}/${randomUUID()}.${EKSTENSI[berkas.type]}`;
  const { error: errorUnggah } = await admin.storage.from("galeri").upload(path, bytes, { contentType: berkas.type, upsert: false });
  if (errorUnggah) {
    console.error("Gagal mengunggah foto", errorUnggah.message);
    return { error: "Foto belum bisa diunggah. Coba lagi." };
  }
  const { error: errorSimpan } = await admin.from("galeri").insert({ invitation_id: id, storage_path: path, is_contoh: false, urutan });
  if (errorSimpan) {
    console.error("Gagal mencatat foto", errorSimpan.code, errorSimpan.message);
    const { error: errorHapus } = await admin.storage.from("galeri").remove([path]);
    if (errorHapus) console.error("Gagal membersihkan foto yatim", path, errorHapus.message);
    return { error: "Foto belum bisa disimpan. Coba lagi." };
  }

  updateTag(tagUndangan(undangan.link_slug));
  return { galeri: await galeriTerbaru(id) };
}

export async function hapusFoto(id: string, fotoId: string): Promise<HasilGaleri> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };

  const admin = buatClientAdmin();
  const { data: foto, error } = await admin.from("galeri").delete().eq("id", fotoId).eq("invitation_id", id).select("storage_path, is_contoh").maybeSingle();
  if (error) {
    console.error("Gagal menghapus foto", error.code, error.message);
    return { error: "Foto belum bisa dihapus. Coba lagi." };
  }
  if (foto && !foto.is_contoh) {
    const { error: errorHapus } = await admin.storage.from("galeri").remove([foto.storage_path]);
    if (errorHapus) console.error("Gagal menghapus berkas foto", foto.storage_path, errorHapus.message);
  }
  updateTag(tagUndangan(undangan.link_slug));
  return { galeri: await galeriTerbaru(id) };
}

export async function pakaiFotoContoh(id: string): Promise<HasilGaleri> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };

  const sekarang = await galeriTerbaru(id);
  if (sekarang.length > 0) return { error: "Foto contoh hanya bisa dipakai saat galeri kosong." };
  const { error } = await buatClientAdmin()
    .from("galeri")
    .insert(FOTO_CONTOH.map((f) => ({ invitation_id: id, storage_path: f.url, is_contoh: true, urutan: f.urutan })));
  if (error) {
    console.error("Gagal memasang foto contoh", error.code, error.message);
    return { error: "Foto contoh belum bisa dipasang. Coba lagi." };
  }
  updateTag(tagUndangan(undangan.link_slug));
  return { galeri: await galeriTerbaru(id) };
}
