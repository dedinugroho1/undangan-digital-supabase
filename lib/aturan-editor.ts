import "server-only";
import { ambilMusik } from "@/lib/konten";
import { SECTION } from "@/lib/section";
import type { ZonaWaktu } from "@/lib/types";
import { BATAS, validasiMaps, validasiNomorRekening } from "@/lib/validasi";

// Aturan isian editor undangan: setiap kolom yang boleh diubah pengantin beserta validasinya.
// Dipakai oleh autosave editor dan oleh langkah data inti saat membuat undangan.

type Hasil = { nilai: unknown } | { error: string };

const OFFSET: Record<ZonaWaktu, string> = { WIB: "+07:00", WITA: "+08:00", WIT: "+09:00" };

function teks(maks: number, label: string) {
  return (v: unknown): Hasil => {
    const s = typeof v === "string" ? v.trim() : "";
    if (s.length > maks) return { error: `${label} maksimal ${maks} karakter.` };
    return { nilai: s || null };
  };
}

function pilihan<T extends string>(daftar: readonly T[], label: string) {
  return (v: unknown): Hasil => (typeof v === "string" && (daftar as readonly string[]).includes(v) ? { nilai: v } : { error: `${label} tidak valid.` });
}

function benar(v: unknown): Hasil {
  return typeof v === "boolean" ? { nilai: v } : { error: "Nilai tidak valid." };
}

// Waktu dari formulir berupa "YYYY-MM-DDTHH:mm" menurut zona waktu acara.
function waktuLokal(v: unknown, zona: ZonaWaktu): Hasil {
  if (v === "" || v === null) return { nilai: null };
  if (typeof v !== "string" || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(v)) return { error: "Isi tanggal dan jam dengan lengkap." };
  const iso = `${v}:00${OFFSET[zona]}`;
  return Number.isNaN(new Date(iso).getTime()) ? { error: "Tanggal tidak valid." } : { nilai: iso };
}

function maps(v: unknown): Hasil {
  const s = typeof v === "string" ? v.trim() : "";
  const error = validasiMaps(s);
  return error ? { error } : { nilai: s || null };
}

function daftarObjek(maks: number, kolom: Record<string, number>, label: string) {
  return (v: unknown): Hasil => {
    if (!Array.isArray(v)) return { error: `${label} tidak valid.` };
    if (v.length > maks) return { error: `${label} maksimal ${maks} item.` };
    const bersih = [];
    for (const item of v) {
      if (typeof item !== "object" || item === null) return { error: `${label} tidak valid.` };
      const baris: Record<string, string> = {};
      for (const [k, batas] of Object.entries(kolom)) {
        const isi = String((item as Record<string, unknown>)[k] ?? "").trim();
        if (isi.length > batas) return { error: `Isian ${label.toLowerCase()} terlalu panjang (maksimal ${batas} karakter).` };
        baris[k] = isi;
      }
      bersih.push(baris);
    }
    return { nilai: bersih };
  };
}

const ATURAN: Record<string, (v: unknown, konteks: { zona: ZonaWaktu }) => Hasil | Promise<Hasil>> = {
  mempelai1_nama: teks(BATAS.namaMempelai, "Nama mempelai"),
  mempelai1_panggilan: teks(BATAS.panggilan, "Nama panggilan"),
  mempelai1_ayah: teks(BATAS.namaOrangTua, "Nama ayah"),
  mempelai1_ibu: teks(BATAS.namaOrangTua, "Nama ibu"),
  mempelai2_nama: teks(BATAS.namaMempelai, "Nama mempelai"),
  mempelai2_panggilan: teks(BATAS.panggilan, "Nama panggilan"),
  mempelai2_ayah: teks(BATAS.namaOrangTua, "Nama ayah"),
  mempelai2_ibu: teks(BATAS.namaOrangTua, "Nama ibu"),
  mempelai1_instagram: igValid,
  mempelai2_instagram: igValid,
  akad_waktu: (v, k) => waktuLokal(v, k.zona),
  resepsi_waktu: (v, k) => waktuLokal(v, k.zona),
  akad_lokasi: teks(BATAS.lokasi, "Lokasi"),
  resepsi_lokasi: teks(BATAS.lokasi, "Lokasi"),
  akad_maps_url: maps,
  resepsi_maps_url: maps,
  zona_waktu: pilihan(["WIB", "WITA", "WIT"] as const, "Zona waktu"),
  acara_tambahan: daftarObjek(4, { nama: 40, waktu: 40, lokasi: BATAS.lokasi, maps_url: 300 }, "Acara tambahan"),
  rekening_bank: teks(BATAS.namaBank, "Nama bank"),
  rekening_nomor: (v) => {
    const s = typeof v === "string" ? v.trim() : "";
    const error = validasiNomorRekening(s);
    return error ? { error } : { nilai: s || null };
  },
  rekening_atas_nama: teks(BATAS.atasNama, "Atas nama"),
  ewallet_nama: teks(30, "Nama e-wallet"),
  ewallet_nomor: (v) => {
    const s = typeof v === "string" ? v.replace(/\D/g, "") : "";
    if (s && !/^\d{8,20}$/.test(s)) return { error: "Nomor e-wallet 8 sampai 20 angka." };
    return { nilai: s || null };
  },
  ewallet_atas_nama: teks(BATAS.atasNama, "Atas nama"),
  kado_penerima: teks(60, "Nama penerima"),
  kado_alamat: teks(300, "Alamat"),
  dress_code: teks(200, "Dress code"),
  turut_mengundang: teks(1000, "Turut mengundang"),
  tampilkan_ayat: benar,
  ayat_teks: teks(600, "Teks ayat"),
  ayat_sumber: teks(80, "Sumber ayat"),
  video_url: (v) => {
    const s = typeof v === "string" ? v.trim() : "";
    if (s && !/^https:\/\/(www\.youtube\.com\/watch\?v=|youtu\.be\/)[A-Za-z0-9_-]{6,20}/.test(s)) return { error: "Gunakan link YouTube, misalnya https://youtu.be/kode." };
    return { nilai: s || null };
  },
  cerita: daftarObjek(8, { judul: 60, waktu: 40, isi: 400 }, "Cerita"),
  auto_scroll: benar,
  auto_scroll_kecepatan: pilihan(["pelan", "normal", "cepat"] as const, "Kecepatan"),
  musik_mulai: (v) => (Number.isInteger(v) && (v as number) >= 0 && (v as number) <= 600 ? { nilai: v } : { error: "Detik mulai 0 sampai 600." }),
  musik_slug: async (v) => {
    if (v === null || v === "") return { nilai: null };
    const daftar = await ambilMusik();
    return daftar.some((m) => m.slug === v) ? { nilai: v } : { error: "Musik tidak ditemukan." };
  },
  section_tersembunyi: (v) =>
    Array.isArray(v) && v.every((k) => (SECTION as readonly string[]).includes(k)) ? { nilai: [...new Set(v)] } : { error: "Pengaturan section tidak valid." },
  urutan_section: (v) =>
    Array.isArray(v) && v.length <= SECTION.length && v.every((k) => (SECTION as readonly string[]).includes(k)) ? { nilai: [...new Set(v)] } : { error: "Urutan section tidak valid." },
};

function igValid(v: unknown): Hasil {
  const s = typeof v === "string" ? v.trim().replace(/^@/, "") : "";
  if (s && !/^[A-Za-z0-9._]{1,30}$/.test(s)) return { error: "Username Instagram hanya huruf, angka, titik, dan garis bawah." };
  return { nilai: s || null };
}

export type HasilBersih = { bersih: Record<string, unknown> } | { errors: Record<string, string> } | { error: string };

export async function bersihkanPerubahan(perubahan: Record<string, unknown>, zonaSekarang: ZonaWaktu): Promise<HasilBersih> {
  const zonaMasuk = perubahan.zona_waktu;
  const zona: ZonaWaktu = zonaMasuk === "WIB" || zonaMasuk === "WITA" || zonaMasuk === "WIT" ? zonaMasuk : zonaSekarang;
  const bersih: Record<string, unknown> = {};
  const errors: Record<string, string> = {};
  for (const [kunci, nilai] of Object.entries(perubahan)) {
    const aturan = ATURAN[kunci];
    if (!aturan) return { error: "Ada isian yang tidak dikenal." };
    const hasil = await aturan(nilai, { zona });
    if ("error" in hasil) errors[kunci] = hasil.error;
    else bersih[kunci] = hasil.nilai;
  }
  return Object.keys(errors).length > 0 ? { errors } : { bersih };
}
