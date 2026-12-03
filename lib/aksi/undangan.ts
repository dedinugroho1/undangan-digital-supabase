"use server";

import { randomUUID } from "node:crypto";
import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { FOTO_CONTOH, KOLOM_UNDANGAN, ambilUndanganMilik, keFoto, tagUndangan } from "@/lib/data";
import { HARGA_UNDANGAN, ambilMetodeAktif, buatKodePesanan, buatTagihan, cekStatus } from "@/lib/duitku";
import { dataIntiLengkap } from "@/lib/format";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import type { Foto, Invitation, Tema } from "@/lib/types";
import { BATAS, validasiFoto, validasiMaps, validasiNomorRekening, validasiPanjang, validasiSlug } from "@/lib/validasi";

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

export type HasilCekLink = { tersedia: boolean; pesan: string | null };

export async function cekLink(slug: string): Promise<HasilCekLink> {
  await wajibPengantin();
  const error = validasiSlug(slug);
  if (error) return { tersedia: false, pesan: error };
  return (await linkSudahDipakai(slug)) ? { tersedia: false, pesan: PESAN_TERPAKAI } : { tersedia: true, pesan: null };
}

export type HasilBuat = { error?: string; slug?: string; tema?: Tema };

export async function buatUndangan(_: HasilBuat, formData: FormData): Promise<HasilBuat> {
  const pengguna = await wajibPengantin();
  const slug = String(formData.get("link") ?? "");
  const temaMasuk = String(formData.get("tema") ?? "");
  if (temaMasuk !== "editorial-cream" && temaMasuk !== "classic-olive") return { error: "Pilih tema undangan.", slug };
  const tema: Tema = temaMasuk;

  const errorSlug = validasiSlug(slug) ?? ((await linkSudahDipakai(slug)) ? PESAN_TERPAKAI : null);
  if (errorSlug) return { error: errorSlug, slug, tema };

  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").insert({ owner_id: pengguna.id, link_slug: slug, tema }).select("id").single();
  if (error) {
    if (error.code === "23505") return { error: PESAN_TERPAKAI, slug, tema };
    console.error("Gagal membuat undangan", error.code, error.message);
    return { error: "Undangan belum bisa disimpan. Coba lagi.", slug, tema };
  }
  redirect(`/dashboard/undangan/${data.id}`);
}

export type HasilSimpan = { ok?: boolean; error?: string; errors?: Record<string, string | null>; undangan?: Invitation };

function teks(formData: FormData, kunci: string) {
  return String(formData.get(kunci) ?? "").trim();
}

function adaError(errors: Record<string, string | null>) {
  return Object.values(errors).some(Boolean);
}

async function simpanKolom(id: string, perubahan: Partial<Invitation>): Promise<HasilSimpan> {
  const pengguna = await wajibPengantin();
  const supabase = await buatClientServer();
  const { data, error } = await supabase
    .from("invitations")
    .update(perubahan)
    .eq("id", id)
    .eq("owner_id", pengguna.id)
    .select(KOLOM_UNDANGAN)
    .maybeSingle<Invitation>();
  if (error) {
    console.error("Gagal menyimpan undangan", id, error.code, error.message);
    return { error: "Perubahan belum tersimpan. Periksa isian lalu coba lagi." };
  }
  if (!data) return { error: PESAN_TIDAK_DITEMUKAN };
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, undangan: data };
}

export async function simpanMempelai(id: string, _: HasilSimpan, formData: FormData): Promise<HasilSimpan> {
  const n = Object.fromEntries(
    ["mempelai1_nama", "mempelai1_panggilan", "mempelai1_ayah", "mempelai1_ibu", "mempelai2_nama", "mempelai2_panggilan", "mempelai2_ayah", "mempelai2_ibu"].map((k) => [k, teks(formData, k)]),
  );
  const errors = {
    mempelai1_nama: n.mempelai1_nama ? validasiPanjang(n.mempelai1_nama, BATAS.namaMempelai, "Nama mempelai") : "Isi nama lengkap mempelai pria.",
    mempelai1_panggilan: validasiPanjang(n.mempelai1_panggilan, BATAS.panggilan, "Nama panggilan"),
    mempelai1_ayah: validasiPanjang(n.mempelai1_ayah, BATAS.namaOrangTua, "Nama orang tua"),
    mempelai1_ibu: validasiPanjang(n.mempelai1_ibu, BATAS.namaOrangTua, "Nama orang tua"),
    mempelai2_nama: n.mempelai2_nama ? validasiPanjang(n.mempelai2_nama, BATAS.namaMempelai, "Nama mempelai") : "Isi nama lengkap mempelai wanita.",
    mempelai2_panggilan: validasiPanjang(n.mempelai2_panggilan, BATAS.panggilan, "Nama panggilan"),
    mempelai2_ayah: validasiPanjang(n.mempelai2_ayah, BATAS.namaOrangTua, "Nama orang tua"),
    mempelai2_ibu: validasiPanjang(n.mempelai2_ibu, BATAS.namaOrangTua, "Nama orang tua"),
  };
  if (adaError(errors)) return { errors };
  return simpanKolom(id, Object.fromEntries(Object.entries(n).map(([k, v]) => [k, v || null])));
}

// Waktu acara diisi dalam WIB (UTC+7), sesuai asumsi PRD.
function keIso(tanggal: string, jam: string): string | null | "salah" {
  if (!tanggal && !jam) return null;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(tanggal) || !/^\d{2}:\d{2}$/.test(jam)) return "salah";
  const iso = `${tanggal}T${jam}:00+07:00`;
  return Number.isNaN(new Date(iso).getTime()) ? "salah" : iso;
}

export async function simpanAcara(id: string, _: HasilSimpan, formData: FormData): Promise<HasilSimpan> {
  const akad = keIso(teks(formData, "akad_tanggal"), teks(formData, "akad_jam"));
  const resepsi = keIso(teks(formData, "resepsi_tanggal"), teks(formData, "resepsi_jam"));
  const n = {
    akad_lokasi: teks(formData, "akad_lokasi"),
    akad_maps_url: teks(formData, "akad_maps_url"),
    resepsi_lokasi: teks(formData, "resepsi_lokasi"),
    resepsi_maps_url: teks(formData, "resepsi_maps_url"),
  };
  const errors = {
    akad_jam: akad === "salah" ? "Isi tanggal dan jam Akad dengan lengkap." : null,
    akad_lokasi: validasiPanjang(n.akad_lokasi, BATAS.lokasi, "Lokasi"),
    akad_maps_url: validasiMaps(n.akad_maps_url),
    resepsi_jam: resepsi === "salah" ? "Isi tanggal dan jam Resepsi dengan lengkap." : null,
    resepsi_lokasi: validasiPanjang(n.resepsi_lokasi, BATAS.lokasi, "Lokasi"),
    resepsi_maps_url: validasiMaps(n.resepsi_maps_url),
  };
  if (adaError(errors) || akad === "salah" || resepsi === "salah") return { errors };
  return simpanKolom(id, {
    akad_waktu: akad,
    akad_lokasi: n.akad_lokasi || null,
    akad_maps_url: n.akad_maps_url || null,
    resepsi_waktu: resepsi,
    resepsi_lokasi: n.resepsi_lokasi || null,
    resepsi_maps_url: n.resepsi_maps_url || null,
  });
}

export async function simpanRekening(id: string, _: HasilSimpan, formData: FormData): Promise<HasilSimpan> {
  const n = {
    rekening_bank: teks(formData, "rekening_bank"),
    rekening_nomor: teks(formData, "rekening_nomor"),
    rekening_atas_nama: teks(formData, "rekening_atas_nama"),
  };
  const errors = {
    rekening_bank: validasiPanjang(n.rekening_bank, BATAS.namaBank, "Nama bank"),
    rekening_nomor: validasiNomorRekening(n.rekening_nomor),
    rekening_atas_nama: validasiPanjang(n.rekening_atas_nama, BATAS.atasNama, "Atas nama"),
  };
  if (adaError(errors)) return { errors };
  return simpanKolom(id, {
    rekening_bank: n.rekening_bank || null,
    rekening_nomor: n.rekening_nomor || null,
    rekening_atas_nama: n.rekening_atas_nama || null,
  });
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

  const sekarang = await galeriTerbaru(id);
  const terpakai = new Set(sekarang.map((f) => f.urutan));
  const urutan = [1, 2, 3, 4, 5, 6].find((u) => !terpakai.has(u));
  if (!urutan) return { error: `Galeri maksimal ${BATAS.fotoPerUndangan} foto.` };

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

export type HasilAktivasi = { error?: string; paymentUrl?: string };

const PESAN_TAGIHAN_GAGAL = "Tagihan belum bisa dibuat. Coba lagi beberapa saat lagi.";

export async function mulaiAktivasi(id: string, metode: string): Promise<HasilAktivasi> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: PESAN_TIDAK_DITEMUKAN };
  if (undangan.status === "aktif") return { error: "Undangan Anda sudah aktif." };
  if (!dataIntiLengkap(undangan)) return { error: "Lengkapi data inti sebelum mengaktifkan undangan." };

  let metodeAktif: string[];
  try {
    metodeAktif = await ambilMetodeAktif();
  } catch (error) {
    console.error("Gagal membaca metode pembayaran Duitku", error);
    return { error: PESAN_TAGIHAN_GAGAL };
  }
  if (!metodeAktif.includes(metode)) return { error: "Pilih metode pembayaran yang tersedia." };

  const admin = buatClientAdmin();
  const { data: menunggu, error: errorMenunggu } = await admin
    .from("transactions")
    .select("order_id")
    .eq("invitation_id", undangan.id)
    .eq("status", "menunggu");
  if (errorMenunggu) {
    console.error("Gagal membaca tagihan yang menunggu", errorMenunggu.code, errorMenunggu.message);
    return { error: PESAN_TAGIHAN_GAGAL };
  }

  // Tagihan lama dicek ke Duitku dulu: tagihan yang masih bisa dibayar tidak boleh ditimpa
  // supaya pengantin tidak membayar dua kali untuk satu undangan.
  for (const { order_id } of menunggu) {
    try {
      const status = await cekStatus(order_id);
      if (status.statusCode === "00") {
        return { error: "Pembayaran sebelumnya sudah diterima dan sedang diproses. Muat ulang halaman beberapa saat lagi." };
      }
      if (status.statusCode === "01") {
        return { error: "Masih ada tagihan yang belum dibayar. Lanjutkan pembayaran tersebut, atau tunggu sampai tagihan kedaluwarsa (60 menit) untuk memilih metode lain." };
      }
      const { error } = await admin.from("transactions").update({ status: "kedaluwarsa" }).eq("order_id", order_id).eq("status", "menunggu");
      if (error) throw error;
    } catch (error) {
      console.error("Gagal memeriksa status tagihan lama", order_id, error);
      return { error: PESAN_TAGIHAN_GAGAL };
    }
  }

  const orderId = buatKodePesanan();
  const { error: errorSimpan } = await admin.from("transactions").insert({
    invitation_id: undangan.id,
    owner_id: pengguna.id,
    order_id: orderId,
    jumlah: HARGA_UNDANGAN,
    status: "menunggu",
    metode,
  });
  if (errorSimpan) {
    console.error("Gagal menyimpan transaksi", orderId, errorSimpan.code, errorSimpan.message);
    return { error: PESAN_TAGIHAN_GAGAL };
  }

  let tagihan: { reference: string; paymentUrl: string };
  try {
    tagihan = await buatTagihan({
      orderId,
      metode,
      email: pengguna.email,
      nama: pengguna.nama,
      produk: `Aktivasi Undangan Digital /${undangan.link_slug}`,
      invitationId: undangan.id,
    });
  } catch (error) {
    console.error("Gagal membuat tagihan Duitku", orderId, error);
    const { error: errorTandai } = await admin.from("transactions").update({ status: "gagal" }).eq("order_id", orderId).eq("status", "menunggu");
    if (errorTandai) console.error("Gagal menandai transaksi gagal", orderId, errorTandai.message);
    return { error: PESAN_TAGIHAN_GAGAL };
  }

  const [simpanTagihan, ubahStatus] = await Promise.all([
    admin.from("transactions").update({ duitku_reference: tagihan.reference, payment_url: tagihan.paymentUrl }).eq("order_id", orderId),
    admin.from("invitations").update({ status: "menunggu_pembayaran" }).eq("id", undangan.id).eq("status", "draft"),
  ]);
  if (simpanTagihan.error || ubahStatus.error) {
    console.error("Gagal mencatat tagihan", orderId, simpanTagihan.error?.message, ubahStatus.error?.message);
  }
  updateTag(tagUndangan(undangan.link_slug));
  return { paymentUrl: tagihan.paymentUrl };
}
