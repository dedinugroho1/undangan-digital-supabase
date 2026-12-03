import type { CSSProperties } from "react";

// Registry tema undangan. Tampilan (warna, font, ornamen) ada di sini; status katalog yang bisa diubah
// admin (aktif, urutan, label Baru) disimpan di tabel themes. Tema baru cukup ditambah di sini,
// diberi aset di public/themes/<slug>/, lalu didaftarkan di tabel themes.

export const SLUG_TEMA = ["sakinah-emerald", "garden-bloom", "editorial-cream", "classic-olive"] as const;
export type SlugTema = (typeof SLUG_TEMA)[number];

export const KATEGORI_TEMA = ["islami", "floral", "elegan", "minimalis", "adat"] as const;
export type KategoriTema = (typeof KATEGORI_TEMA)[number];
export type TierTema = "basic" | "premium";

export const LABEL_KATEGORI: Record<KategoriTema, string> = {
  islami: "Islami",
  floral: "Floral",
  elegan: "Elegan",
  minimalis: "Minimalis",
  adat: "Adat",
};

export type Ornamen = "emerald" | "bloom" | "editorial" | "olive";

export type TemaUndangan = {
  slug: SlugTema;
  nama: string;
  kategori: KategoriTema;
  tier: TierTema;
  deskripsi: string;
  musik: string;
  ornamen: Ornamen;
  warna: {
    latar: string;
    latarAlt: string;
    permukaan: string;
    utama: string;
    utamaGelap: string;
    emas: string;
    aksen: string;
    teks: string;
    teks2: string;
    teksAlt: string;
    garis: string;
  };
  // Latar section selang-seling boleh gradien; warna solid latarAlt dipakai sebagai cadangan.
  latarAltGambar?: string;
  font: { judul: string; nama: string; isi: string };
  // true bila section selang-seling berlatar gelap sehingga teksnya memakai teksAlt.
  altGelap: boolean;
};

export const TEMA: Record<SlugTema, TemaUndangan> = {
  "sakinah-emerald": {
    slug: "sakinah-emerald",
    nama: "Sakinah Emerald",
    kategori: "islami",
    tier: "premium",
    deskripsi: "Hijau zamrud dan emas dengan bingkai lengkung mihrab, pola geometri, dan rangkaian melati.",
    musik: "nasheed-islamic-background",
    ornamen: "emerald",
    warna: {
      latar: "#fbf6ec",
      latarAlt: "#0f5b4a",
      permukaan: "#fffdf7",
      utama: "#0f5b4a",
      utamaGelap: "#0a3d33",
      emas: "#d4af37",
      aksen: "#e8b4b8",
      teks: "#1e2b27",
      teks2: "#4c5b55",
      teksAlt: "#fbf6ec",
      garis: "#e4d8bd",
    },
    font: { judul: "var(--font-cinzel)", nama: "var(--font-great-vibes)", isi: "var(--font-jakarta)" },
    altGelap: true,
  },
  "garden-bloom": {
    slug: "garden-bloom",
    nama: "Garden Bloom",
    kategori: "floral",
    tier: "premium",
    deskripsi: "Taman bunga peony, peach, dan lavender yang ceria namun tetap anggun.",
    musik: "love-lovers-acoustic",
    ornamen: "bloom",
    warna: {
      latar: "#fff8f3",
      latarAlt: "#ffefe8",
      permukaan: "rgb(255 255 255 / 0.85)",
      utama: "#b6476e",
      utamaGelap: "#963a5a",
      emas: "#f4a688",
      aksen: "#9c8ac4",
      teks: "#3a2e36",
      teks2: "#6a5964",
      teksAlt: "#3a2e36",
      garis: "#f2d3dc",
    },
    latarAltGambar: "linear-gradient(180deg, #ffe9e1, #f3ecff)",
    font: { judul: "var(--font-playfair)", nama: "var(--font-parisienne)", isi: "var(--font-quicksand)" },
    altGelap: false,
  },
  "editorial-cream": {
    slug: "editorial-cream",
    nama: "Editorial Cream",
    kategori: "elegan",
    tier: "basic",
    deskripsi: "Krem hangat bergaya majalah dengan tipografi serif yang tenang.",
    musik: "soft-piano",
    ornamen: "editorial",
    warna: {
      latar: "#faf7f2",
      latarAlt: "#f3ede2",
      permukaan: "#ffffff",
      utama: "#5c6b57",
      utamaGelap: "#4f5c4a",
      emas: "#b5945b",
      aksen: "#c9a45c",
      teks: "#2c2520",
      teks2: "#6e6259",
      teksAlt: "#2c2520",
      garis: "#e6ddd1",
    },
    font: { judul: "var(--font-cormorant)", nama: "var(--font-cormorant)", isi: "var(--font-jakarta)" },
    altGelap: false,
  },
  "classic-olive": {
    slug: "classic-olive",
    nama: "Classic Olive",
    kategori: "minimalis",
    tier: "basic",
    deskripsi: "Hijau zaitun klasik dengan garis tipis dan ruang lapang.",
    musik: "nasheed-peaceful-reflection",
    ornamen: "olive",
    warna: {
      latar: "#f4f5f0",
      latarAlt: "#3d523b",
      permukaan: "#ffffff",
      utama: "#3d523b",
      utamaGelap: "#2e3f2d",
      emas: "#b08d4f",
      aksen: "#a6b7a2",
      teks: "#1f241c",
      teks2: "#525b4d",
      teksAlt: "#f4f5f0",
      garis: "#d6dccb",
    },
    font: { judul: "var(--font-playfair)", nama: "var(--font-great-vibes)", isi: "var(--font-jakarta)" },
    altGelap: true,
  },
};

export const DAFTAR_TEMA: TemaUndangan[] = SLUG_TEMA.map((slug) => TEMA[slug]);

export function adalahSlugTema(nilai: string): nilai is SlugTema {
  return (SLUG_TEMA as readonly string[]).includes(nilai);
}

export function ambilTema(slug: string): TemaUndangan {
  return adalahSlugTema(slug) ? TEMA[slug] : TEMA["editorial-cream"];
}

// Variabel CSS yang dibaca token --color-u-* dan --font-u-* di globals.css.
export function gayaTema(tema: TemaUndangan): CSSProperties {
  const w = tema.warna;
  return {
    "--u-latar": w.latar,
    "--u-latar-alt": w.latarAlt,
    "--u-permukaan": w.permukaan,
    "--u-utama": w.utama,
    "--u-utama-gelap": w.utamaGelap,
    "--u-emas": w.emas,
    "--u-aksen": w.aksen,
    "--u-teks": w.teks,
    "--u-teks-2": w.teks2,
    "--u-teks-alt": w.teksAlt,
    "--u-garis": w.garis,
    "--u-font-judul": tema.font.judul,
    "--u-font-nama": tema.font.nama,
    "--u-font-isi": tema.font.isi,
  } as CSSProperties;
}
