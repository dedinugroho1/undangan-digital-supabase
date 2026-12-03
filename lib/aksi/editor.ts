"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { bersihkanPerubahan } from "@/lib/aturan-editor";
import { KOLOM_UNDANGAN, ambilUndanganMilik, tagUndangan } from "@/lib/data";
import { ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import { adalahSlugTema, ambilTema } from "@/lib/tema/registry";
import type { Invitation } from "@/lib/types";
import { validasiFoto, validasiSlug } from "@/lib/validasi";

export type HasilSimpanEditor = { ok?: boolean; errors?: Record<string, string>; error?: string; undangan?: Invitation };

// Satu pintu penyimpanan editor (autosave). Hanya kolom di ATURAN yang diterima, dan update tetap lewat RLS.
export async function simpanUndangan(id: string, perubahan: Record<string, unknown>): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };

  const hasil = await bersihkanPerubahan(perubahan, undangan.zona_waktu);
  if ("error" in hasil || "errors" in hasil) return hasil;
  const bersih = hasil.bersih;

  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").update(bersih).eq("id", id).eq("owner_id", pengguna.id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (error) {
    console.error("Gagal menyimpan editor", id, error.code, error.message);
    return { error: "Perubahan belum tersimpan. Coba lagi." };
  }
  if (!data) return { error: "Undangan tidak ditemukan." };
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}

// Ganti tema tanpa kehilangan data. Tema Premium pada undangan aktif memerlukan paket yang mendukung.
export async function gantiTema(id: string, slug: string): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  if (!adalahSlugTema(slug)) return { error: "Tema tidak ditemukan." };
  if (undangan.status === "aktif" && ambilTema(slug).tier === "premium") {
    const paket = (await ambilPaket()).find((p) => p.kode === undangan.paket);
    if (!paket?.tema_premium) return { error: "Tema Premium memerlukan paket Premium atau Eksklusif. Upgrade paket terlebih dahulu." };
  }
  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").update({ tema: slug }).eq("id", id).eq("owner_id", pengguna.id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (error || !data) {
    console.error("Gagal mengganti tema", id, error?.code, error?.message);
    return { error: "Tema belum bisa diganti. Coba lagi." };
  }
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}

// Link undangan tidak termasuk kolom yang boleh diubah pengguna langsung, jadi diubah lewat service role setelah cek pemilik.
export async function gantiLink(id: string, slugBaru: string): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  const slug = slugBaru.trim().toLowerCase();
  const errorSlug = validasiSlug(slug);
  if (errorSlug) return { errors: { link_slug: errorSlug } };
  if (slug === undangan.link_slug) return { ok: true, undangan };
  const admin = buatClientAdmin();
  const { data, error } = await admin.from("invitations").update({ link_slug: slug }).eq("id", id).eq("owner_id", pengguna.id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (error) {
    if (error.code === "23505") return { errors: { link_slug: "Link ini sudah dipakai. Coba link lain." } };
    console.error("Gagal mengganti link", id, error.code, error.message);
    return { error: "Link belum bisa diganti. Coba lagi." };
  }
  if (!data) return { error: "Undangan tidak ditemukan." };
  updateTag(tagUndangan(undangan.link_slug));
  updateTag(tagUndangan(slug));
  return { ok: true, undangan: data };
}

const EKSTENSI: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp" };
const KOLOM_FOTO = { cover: "cover_path", mempelai1: "mempelai1_foto_path", mempelai2: "mempelai2_foto_path" } as const;

// Foto sampul dan foto mempelai disimpan di bucket galeri; berkas lama dihapus setelah yang baru tersimpan.
export async function unggahFotoKhusus(id: string, jenis: keyof typeof KOLOM_FOTO, formData: FormData): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  const kolom = KOLOM_FOTO[jenis];
  if (!kolom) return { error: "Jenis foto tidak dikenal." };

  const berkas = formData.get("foto");
  const lama = undangan[kolom];
  let pathBaru: string | null = null;
  if (berkas instanceof File && berkas.size > 0) {
    const errorFoto = validasiFoto(berkas);
    if (errorFoto) return { error: errorFoto };
    pathBaru = `${id}/${jenis}-${randomUUID()}.${EKSTENSI[berkas.type]}`;
    const { error } = await buatClientAdmin().storage.from("galeri").upload(pathBaru, new Uint8Array(await berkas.arrayBuffer()), { contentType: berkas.type });
    if (error) {
      console.error("Gagal mengunggah foto", error.message);
      return { error: "Foto belum bisa diunggah. Coba lagi." };
    }
  }

  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").update({ [kolom]: pathBaru }).eq("id", id).eq("owner_id", pengguna.id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (error || !data) {
    console.error("Gagal menyimpan foto", id, error?.code, error?.message);
    return { error: "Foto belum bisa disimpan. Coba lagi." };
  }
  if (lama) {
    const { error: errorHapus } = await buatClientAdmin().storage.from("galeri").remove([lama]);
    if (errorHapus) console.error("Gagal menghapus foto lama", lama, errorHapus.message);
  }
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}

// Musik unggahan sendiri hanya untuk paket yang mendukung (Eksklusif). MP3 maksimal 8 MB.
export async function unggahMusik(id: string, formData: FormData): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  const paket = (await ambilPaket()).find((p) => p.kode === undangan.paket);
  if (!paket?.upload_musik) return { error: "Unggah musik sendiri tersedia di paket Eksklusif." };

  const berkas = formData.get("musik");
  if (!(berkas instanceof File) || berkas.size === 0) return { error: "Pilih berkas MP3." };
  if (berkas.type !== "audio/mpeg") return { error: "Format musik harus MP3." };
  if (berkas.size > 8 * 1024 * 1024) return { error: "Ukuran musik maksimal 8 MB." };

  const admin = buatClientAdmin();
  const path = `${id}/${randomUUID()}.mp3`;
  const { error } = await admin.storage.from("musik").upload(path, new Uint8Array(await berkas.arrayBuffer()), { contentType: "audio/mpeg" });
  if (error) {
    console.error("Gagal mengunggah musik", error.message);
    return { error: "Musik belum bisa diunggah. Coba lagi." };
  }
  const { data, error: errorSimpan } = await admin.from("invitations").update({ musik_upload_path: path }).eq("id", id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (errorSimpan || !data) {
    console.error("Gagal menyimpan musik", errorSimpan?.message);
    return { error: "Musik belum bisa disimpan. Coba lagi." };
  }
  if (undangan.musik_upload_path) await admin.storage.from("musik").remove([undangan.musik_upload_path]);
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}

export async function hapusMusikUnggahan(id: string): Promise<HasilSimpanEditor> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  const admin = buatClientAdmin();
  const { data, error } = await admin.from("invitations").update({ musik_upload_path: null }).eq("id", id).select(KOLOM_UNDANGAN).maybeSingle<Invitation>();
  if (error || !data) return { error: "Musik belum bisa dihapus. Coba lagi." };
  if (undangan.musik_upload_path) await admin.storage.from("musik").remove([undangan.musik_upload_path]);
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}
