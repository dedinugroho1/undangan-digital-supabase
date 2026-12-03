// Skema tabel katalog dan konten yang dikelola admin. Dipakai bersama oleh formulir (browser) dan validasi (server),
// sehingga aturan isian cukup ditulis sekali.

export type Kolom =
  | { jenis: "teks"; label: string; maks: number; wajib?: boolean; pola?: string; petunjuk?: string; mono?: boolean }
  | { jenis: "panjang"; label: string; maks: number; wajib?: boolean }
  | { jenis: "angka"; label: string; min: number; maks: number; kosong?: boolean; petunjuk?: string }
  | { jenis: "benar"; label: string }
  | { jenis: "daftar"; label: string; maksItem: number; maksTeks: number; petunjuk?: string }
  | { jenis: "pilihan"; label: string; opsi: { nilai: string; label: string }[] }
  | { jenis: "tanggal"; label: string };

export type SkemaKoleksi = {
  tabel: "packages" | "coupons" | "themes" | "music_tracks" | "testimonials" | "faqs";
  kunci: string;
  // Kunci dibuat otomatis oleh database (uuid) atau diisi admin saat membuat baru.
  kunciOtomatis: boolean;
  bolehBuat: boolean;
  bolehHapus: boolean;
  urut: string;
  kolom: Record<string, Kolom>;
  ringkas: string[];
};

const AKTIF: Kolom = { jenis: "benar", label: "Aktif" };
const URUTAN: Kolom = { jenis: "angka", label: "Urutan", min: 0, maks: 999 };

export const KOLEKSI = {
  paket: {
    tabel: "packages",
    kunci: "kode",
    kunciOtomatis: false,
    bolehBuat: false,
    bolehHapus: false,
    urut: "urutan",
    ringkas: ["nama", "harga", "batas_foto", "aktif"],
    kolom: {
      nama: { jenis: "teks", label: "Nama", maks: 40, wajib: true },
      harga: { jenis: "angka", label: "Harga (Rp)", min: 10000, maks: 10000000 },
      harga_coret: { jenis: "angka", label: "Harga coret (Rp)", min: 10000, maks: 10000000, kosong: true },
      deskripsi: { jenis: "panjang", label: "Deskripsi", maks: 200 },
      fitur: { jenis: "daftar", label: "Fitur", maksItem: 12, maksTeks: 80, petunjuk: "Satu fitur per baris." },
      batas_foto: { jenis: "angka", label: "Batas foto galeri", min: 1, maks: 40 },
      tema_premium: { jenis: "benar", label: "Boleh memakai tema Premium" },
      pilih_musik: { jenis: "benar", label: "Boleh memilih musik library" },
      upload_musik: { jenis: "benar", label: "Boleh unggah musik sendiri" },
      tanpa_watermark: { jenis: "benar", label: "Tanpa watermark" },
      populer: { jenis: "benar", label: "Tandai Terlaris" },
      aktif: AKTIF,
      urutan: URUTAN,
    },
  },
  kupon: {
    tabel: "coupons",
    kunci: "kode",
    kunciOtomatis: false,
    bolehBuat: true,
    bolehHapus: true,
    urut: "created_at",
    ringkas: ["kode", "jenis", "nilai", "terpakai", "aktif"],
    kolom: {
      kode: { jenis: "teks", label: "Kode", maks: 20, wajib: true, pola: "^[A-Z0-9]{3,20}$", petunjuk: "Huruf besar dan angka, 3 sampai 20 karakter.", mono: true },
      jenis: {
        jenis: "pilihan",
        label: "Jenis potongan",
        opsi: [
          { nilai: "persen", label: "Persen" },
          { nilai: "nominal", label: "Nominal (Rp)" },
        ],
      },
      nilai: { jenis: "angka", label: "Nilai potongan", min: 1, maks: 1000000, petunjuk: "Persen 1 sampai 90, atau nominal rupiah." },
      kuota: { jenis: "angka", label: "Kuota pemakaian", min: 1, maks: 100000, kosong: true, petunjuk: "Kosongkan untuk tanpa batas." },
      berlaku_sampai: { jenis: "tanggal", label: "Berlaku sampai" },
      aktif: AKTIF,
    },
  },
  tema: {
    tabel: "themes",
    kunci: "slug",
    kunciOtomatis: false,
    bolehBuat: false,
    bolehHapus: false,
    urut: "urutan",
    ringkas: ["nama", "kategori", "tier", "aktif"],
    kolom: {
      nama: { jenis: "teks", label: "Nama", maks: 60, wajib: true },
      kategori: {
        jenis: "pilihan",
        label: "Kategori",
        opsi: ["islami", "floral", "elegan", "minimalis", "adat"].map((k) => ({ nilai: k, label: k[0].toUpperCase() + k.slice(1) })),
      },
      tier: {
        jenis: "pilihan",
        label: "Tier",
        opsi: [
          { nilai: "basic", label: "Basic" },
          { nilai: "premium", label: "Premium" },
        ],
      },
      deskripsi: { jenis: "panjang", label: "Deskripsi", maks: 200 },
      musik_default: { jenis: "teks", label: "Musik bawaan (slug)", maks: 60, pola: "^[a-z0-9-]{3,60}$", mono: true },
      baru: { jenis: "benar", label: "Label Baru" },
      aktif: AKTIF,
      urutan: URUTAN,
    },
  },
  musik: {
    tabel: "music_tracks",
    kunci: "slug",
    kunciOtomatis: false,
    bolehBuat: true,
    bolehHapus: true,
    urut: "urutan",
    ringkas: ["judul", "kategori", "is_trending", "aktif"],
    kolom: {
      slug: { jenis: "teks", label: "Slug", maks: 60, wajib: true, pola: "^[a-z0-9-]{3,60}$", mono: true },
      judul: { jenis: "teks", label: "Judul", maks: 80, wajib: true },
      artis: { jenis: "teks", label: "Artis", maks: 80, wajib: true },
      kategori: {
        jenis: "pilihan",
        label: "Kategori",
        opsi: [
          { nilai: "islami", label: "Islami" },
          { nilai: "romantis", label: "Romantis" },
          { nilai: "instrumental", label: "Instrumental" },
        ],
      },
      berkas: { jenis: "teks", label: "Nama berkas MP3", maks: 80, wajib: true, pola: "^[a-z0-9-]+\\.mp3$", petunjuk: "Letakkan berkasnya di public/music.", mono: true },
      sumber_url: { jenis: "teks", label: "Tautan sumber", maks: 300, pola: "^https://" },
      lisensi: { jenis: "teks", label: "Lisensi", maks: 80, wajib: true },
      is_trending: { jenis: "benar", label: "Trending" },
      aktif: AKTIF,
      urutan: URUTAN,
    },
  },
  testimoni: {
    tabel: "testimonials",
    kunci: "id",
    kunciOtomatis: true,
    bolehBuat: true,
    bolehHapus: true,
    urut: "urutan",
    ringkas: ["nama", "kota", "rating", "aktif"],
    kolom: {
      nama: { jenis: "teks", label: "Nama pasangan", maks: 80, wajib: true },
      kota: { jenis: "teks", label: "Kota", maks: 40, wajib: true },
      kutipan: { jenis: "panjang", label: "Kutipan", maks: 400, wajib: true },
      rating: { jenis: "angka", label: "Rating", min: 1, maks: 5 },
      aktif: AKTIF,
      urutan: URUTAN,
    },
  },
  faq: {
    tabel: "faqs",
    kunci: "id",
    kunciOtomatis: true,
    bolehBuat: true,
    bolehHapus: true,
    urut: "urutan",
    ringkas: ["tanya", "aktif"],
    kolom: {
      tanya: { jenis: "teks", label: "Pertanyaan", maks: 200, wajib: true },
      jawab: { jenis: "panjang", label: "Jawaban", maks: 1000, wajib: true },
      aktif: AKTIF,
      urutan: URUTAN,
    },
  },
} satisfies Record<string, SkemaKoleksi>;

export type NamaKoleksi = keyof typeof KOLEKSI;

// Validasi satu baris isian. Mengembalikan data bersih atau pesan error per kolom.
export function periksaBaris(skema: SkemaKoleksi, masukan: Record<string, unknown>): { data: Record<string, unknown> } | { errors: Record<string, string> } {
  const data: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const [nama, k] of Object.entries(skema.kolom)) {
    const v = masukan[nama];
    if (k.jenis === "benar") data[nama] = v === true;
    else if (k.jenis === "angka") {
      if ((v === "" || v === null || v === undefined) && k.kosong) data[nama] = null;
      else {
        const n = Number(v);
        if (!Number.isInteger(n) || n < k.min || n > k.maks) errors[nama] = `${k.label} harus angka ${k.min} sampai ${k.maks}.`;
        else data[nama] = n;
      }
    } else if (k.jenis === "daftar") {
      const baris = (Array.isArray(v) ? v : String(v ?? "").split("\n")).map((s) => String(s).trim()).filter(Boolean);
      if (baris.length > k.maksItem) errors[nama] = `${k.label} maksimal ${k.maksItem} baris.`;
      else if (baris.some((s) => s.length > k.maksTeks)) errors[nama] = `Setiap baris maksimal ${k.maksTeks} karakter.`;
      else data[nama] = baris;
    } else if (k.jenis === "pilihan") {
      if (!k.opsi.some((o) => o.nilai === v)) errors[nama] = `Pilih ${k.label.toLowerCase()}.`;
      else data[nama] = v;
    } else if (k.jenis === "tanggal") {
      const s = String(v ?? "");
      if (!s) data[nama] = null;
      else if (Number.isNaN(new Date(s).getTime())) errors[nama] = "Tanggal tidak valid.";
      else data[nama] = new Date(s).toISOString();
    } else {
      const s = String(v ?? "").trim();
      if (!s) {
        if (k.wajib) errors[nama] = `Isi ${k.label.toLowerCase()}.`;
        else data[nama] = k.jenis === "panjang" ? "" : null;
      } else if (s.length > k.maks) errors[nama] = `${k.label} maksimal ${k.maks} karakter.`;
      else if (k.jenis === "teks" && k.pola && !new RegExp(k.pola).test(s)) errors[nama] = k.petunjuk ?? `Format ${k.label.toLowerCase()} tidak valid.`;
      else data[nama] = s;
    }
  }
  if (skema.tabel === "coupons" && data.jenis === "persen" && typeof data.nilai === "number" && data.nilai > 90) errors.nilai = "Potongan persen maksimal 90.";
  return Object.keys(errors).length > 0 ? { errors } : { data };
}
