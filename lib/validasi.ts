// Aturan validasi dipakai bersama oleh formulir di browser dan (mulai Tahap 2) oleh Server Actions.

export const BATAS = {
  namaMempelai: 60,
  panggilan: 30,
  namaOrangTua: 80,
  lokasi: 200,
  namaTamu: 60,
  ucapan: 500,
  jumlahTamuMin: 1,
  jumlahTamuMaks: 5,
  tamuPerUndangan: 300,
  fotoPerUndangan: 6,
  ukuranFotoByte: 2 * 1024 * 1024,
  namaBank: 40,
  atasNama: 60,
  password: 8,
  namaAkun: 80,
} as const;

export const KATA_DICADANGKAN = ["dashboard", "admin", "api", "masuk", "daftar", "tema", "auth", "contoh"];

export const TIPE_FOTO = ["image/jpeg", "image/png", "image/webp"];

export function validasiSlug(slug: string): string | null {
  if (slug.length === 0) return "Isi link undangan.";
  if (!/^[a-z0-9-]+$/.test(slug)) return "Gunakan huruf kecil, angka, dan strip saja.";
  if (slug.length < 3 || slug.length > 40) return "Link harus 3 sampai 40 karakter.";
  if (slug.startsWith("-") || slug.endsWith("-")) return "Link tidak boleh diawali atau diakhiri strip.";
  if (slug.includes("--")) return "Link tidak boleh memakai dua strip berurutan.";
  if (KATA_DICADANGKAN.includes(slug)) return "Link ini tidak dapat dipakai. Coba link lain.";
  return null;
}

const AWALAN_MAPS = ["https://maps.google.com", "https://www.google.com/maps", "https://maps.app.goo.gl"];

export function validasiMaps(url: string): string | null {
  if (url.length === 0) return null;
  return AWALAN_MAPS.some((awalan) => url.startsWith(awalan)) ? null : "Gunakan tautan Google Maps.";
}

export function validasiNomorRekening(nomor: string): string | null {
  if (nomor.length === 0) return null;
  return /^[0-9]{6,20}$/.test(nomor) ? null : "Nomor rekening hanya angka, 6 sampai 20 digit.";
}

export function validasiPanjang(nilai: string, maks: number, label: string): string | null {
  return nilai.length > maks ? `${label} maksimal ${maks} karakter.` : null;
}

export function validasiFoto(file: { size: number; type: string }): string | null {
  if (!TIPE_FOTO.includes(file.type)) return "Format foto harus JPG, PNG, atau WEBP.";
  if (file.size > BATAS.ukuranFotoByte) return "Ukuran foto maksimal 2 MB.";
  return null;
}

export type BarisTamu = { nama: string; error: string | null };

export function uraiNamaTamu(teks: string): BarisTamu[] {
  return teks
    .split("\n")
    .map((baris) => baris.trim())
    .filter((baris) => baris.length > 0)
    .map((nama) => ({
      nama,
      error: nama.length > BATAS.namaTamu ? `Nama maksimal ${BATAS.namaTamu} karakter.` : null,
    }));
}
