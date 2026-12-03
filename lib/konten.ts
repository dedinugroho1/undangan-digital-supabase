import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { adalahSlugTema, TEMA, type TemaUndangan } from "@/lib/tema/registry";
import type { BarisTema, Faq, Paket, Pengaturan, Testimoni, TrekMusik } from "@/lib/types";

// Konten katalog (paket, tema, musik, testimoni, FAQ, pengaturan) jarang berubah, jadi di-cache
// dengan tag "konten" dan dibersihkan lewat updateTag saat admin menyimpan perubahan.
export const TAG_KONTEN = "konten";

const KOLOM_PAKET =
  "kode, nama, harga, harga_coret, deskripsi, fitur, batas_foto, tema_premium, pilih_musik, upload_musik, tanpa_watermark, populer, aktif, urutan";

function gagal(konteks: string, error: { message: string; code?: string }): never {
  console.error(konteks, error.code, error.message);
  throw new Error(`${konteks}. Coba muat ulang halaman.`);
}

export async function ambilPaket(): Promise<Paket[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin().from("packages").select(KOLOM_PAKET).eq("aktif", true).order("urutan");
  if (error) gagal("Gagal membaca paket", error);
  return data as Paket[];
}

export type TemaKatalog = TemaUndangan & { baru: boolean; urutan: number };

// Tema yang tampil adalah irisan tabel themes (aktif, urutan, label Baru) dan registry kode (tampilan).
export async function ambilKatalogTema(): Promise<TemaKatalog[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin().from("themes").select("slug, nama, kategori, tier, deskripsi, musik_default, aktif, baru, urutan").eq("aktif", true).order("urutan");
  if (error) gagal("Gagal membaca tema", error);
  return (data as BarisTema[])
    .filter((b) => adalahSlugTema(b.slug))
    .map((b) => {
      const tema = TEMA[b.slug as keyof typeof TEMA];
      return { ...tema, nama: b.nama, deskripsi: b.deskripsi || tema.deskripsi, tier: b.tier, musik: b.musik_default ?? tema.musik, baru: b.baru, urutan: b.urutan };
    });
}

export async function ambilMusik(): Promise<TrekMusik[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin()
    .from("music_tracks")
    .select("slug, judul, artis, kategori, berkas, sumber_url, lisensi, is_trending, aktif, urutan")
    .eq("aktif", true)
    .order("urutan");
  if (error) gagal("Gagal membaca musik", error);
  return data as TrekMusik[];
}

export async function ambilTestimoni(): Promise<Testimoni[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin().from("testimonials").select("id, nama, kota, kutipan, rating, aktif, urutan").eq("aktif", true).order("urutan");
  if (error) gagal("Gagal membaca testimoni", error);
  return data as Testimoni[];
}

export async function ambilFaq(): Promise<Faq[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin().from("faqs").select("id, tanya, jawab, aktif, urutan").eq("aktif", true).order("urutan");
  if (error) gagal("Gagal membaca FAQ", error);
  return data as Faq[];
}

const PENGATURAN_BAWAAN: Pengaturan = {
  brand: { nama: "Undangan Digital", tagline: "Kabarkan hari bahagia dengan undangan yang berkesan.", email: "halo@undangan-digital.test" },
  whatsapp_admin: "6281200000000",
  template_wa: "Kepada Yth. {nama}\n\nKami mengundang Anda untuk hadir di acara pernikahan kami.\n\n{link}\n\nTerima kasih.",
  statistik_landing: { undangan: 12480, tamu: 1250000, ucapan: 386000, rating: 4.9, pasangan: "1.000+" },
};

// Baris pengaturan yang belum ada memakai nilai bawaan sehingga halaman tetap tampil.
export async function ambilPengaturan(): Promise<Pengaturan> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAG_KONTEN);
  const { data, error } = await buatClientAdmin().from("settings").select("kunci, nilai");
  if (error) gagal("Gagal membaca pengaturan", error);
  const tersimpan = Object.fromEntries((data as { kunci: string; nilai: unknown }[]).map((b) => [b.kunci, b.nilai]));
  return { ...PENGATURAN_BAWAAN, ...tersimpan } as Pengaturan;
}
