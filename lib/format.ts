import type { Invitation, StatusTransaksi, StatusUndangan, Tema } from "./types";

const ZONA = "Asia/Jakarta";

export function formatTanggal(iso: string): string {
  return new Intl.DateTimeFormat("id-ID", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: ZONA,
  }).format(new Date(iso));
}

export function formatJam(iso: string): string {
  const jam = new Intl.DateTimeFormat("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: ZONA,
  }).format(new Date(iso));
  return `${jam.replace(":", ".")} WIB`;
}

export function formatWaktuSingkat(iso: string): string {
  const tanggal = new Intl.DateTimeFormat("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: ZONA,
  }).format(new Date(iso));
  return `${tanggal}, ${formatJam(iso)}`;
}

export function formatRupiah(nilai: number): string {
  return `Rp${nilai.toLocaleString("id-ID")}`;
}

export const LABEL_STATUS: Record<StatusUndangan, string> = {
  draft: "Draft",
  menunggu_pembayaran: "Menunggu Pembayaran",
  aktif: "Aktif",
};

export const LABEL_STATUS_TRANSAKSI: Record<StatusTransaksi, string> = {
  menunggu: "Menunggu",
  lunas: "Lunas",
  gagal: "Gagal",
  kedaluwarsa: "Kedaluwarsa",
};

export const LABEL_TEMA: Record<Tema, string> = {
  "editorial-cream": "Editorial Cream",
  "classic-olive": "Classic Olive",
};

export function namaPasangan(
  undangan: Pick<Invitation, "mempelai1_nama" | "mempelai1_panggilan" | "mempelai2_nama" | "mempelai2_panggilan">,
): string {
  const satu = undangan.mempelai1_panggilan || undangan.mempelai1_nama;
  const dua = undangan.mempelai2_panggilan || undangan.mempelai2_nama;
  if (!satu && !dua) return "Undangan tanpa nama";
  return `${satu ?? "..."} dan ${dua ?? "..."}`;
}

export function dataIntiLengkap(undangan: Invitation): boolean {
  return Boolean(
    undangan.mempelai1_nama &&
      undangan.mempelai2_nama &&
      undangan.akad_waktu &&
      undangan.akad_lokasi &&
      undangan.resepsi_waktu &&
      undangan.resepsi_lokasi,
  );
}

export function pesanWhatsApp(namaTamu: string, link: string): string {
  return `Assalamualaikum Warahmatullahi Wabarakatuh. Dengan hormat, kami mengundang Bapak/Ibu ${namaTamu} ke pernikahan kami. Buka undangan di: ${link}`;
}

// Metode Duitku yang ditawarkan: Virtual Account dan QRIS saja (Bab 2). Kode mengikuti daftar kode Duitku.
export const METODE_PEMBAYARAN: Record<string, { nama: string; jenis: "Virtual Account" | "QRIS" }> = {
  BC: { nama: "BCA Virtual Account", jenis: "Virtual Account" },
  M2: { nama: "Mandiri Virtual Account", jenis: "Virtual Account" },
  I1: { nama: "BNI Virtual Account", jenis: "Virtual Account" },
  BR: { nama: "BRI Virtual Account (BRIVA)", jenis: "Virtual Account" },
  BV: { nama: "BSI Virtual Account", jenis: "Virtual Account" },
  B1: { nama: "CIMB Niaga Virtual Account", jenis: "Virtual Account" },
  BT: { nama: "Permata Virtual Account", jenis: "Virtual Account" },
  DM: { nama: "Danamon Virtual Account", jenis: "Virtual Account" },
  VA: { nama: "Maybank Virtual Account", jenis: "Virtual Account" },
  A1: { nama: "ATM Bersama", jenis: "Virtual Account" },
  NC: { nama: "Bank Neo Commerce Virtual Account", jenis: "Virtual Account" },
  AG: { nama: "Bank Artha Graha Virtual Account", jenis: "Virtual Account" },
  S1: { nama: "Bank Sahabat Sampoerna Virtual Account", jenis: "Virtual Account" },
  SP: { nama: "QRIS ShopeePay", jenis: "QRIS" },
  NQ: { nama: "QRIS Nobu", jenis: "QRIS" },
  SQ: { nama: "QRIS Nusapay", jenis: "QRIS" },
};

export function namaMetode(kode: string | null): string {
  if (!kode) return "Belum dipilih";
  return METODE_PEMBAYARAN[kode]?.nama ?? kode;
}
