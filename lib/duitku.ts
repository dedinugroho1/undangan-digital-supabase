import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cacheLife } from "next/cache";
import { METODE_PEMBAYARAN } from "@/lib/format";
import { teksAcak } from "@/lib/keamanan";

// Nominal contoh untuk membaca daftar metode aktif; harga sebenarnya diambil dari tabel paket.
const NOMINAL_CEK_METODE = 99000;

// VA dan QRIS sama-sama diberi batas 60 menit (batas maksimal QRIS di Duitku), supaya tagihan yang
// tidak dibayar cepat kedaluwarsa dan pengantin bisa membuat tagihan baru dengan metode lain.
const BATAS_BAYAR_MENIT = 60;

function konfigurasi() {
  const merchantCode = process.env.DUITKU_MERCHANT_CODE;
  const apiKey = process.env.DUITKU_API_KEY;
  const baseUrl = process.env.DUITKU_BASE_URL;
  const callbackUrl = process.env.DUITKU_CALLBACK_URL;
  const appUrl = process.env.APP_URL;
  if (!merchantCode || !apiKey || !baseUrl || !callbackUrl || !appUrl) {
    throw new Error("Variabel DUITKU_MERCHANT_CODE, DUITKU_API_KEY, DUITKU_BASE_URL, DUITKU_CALLBACK_URL, atau APP_URL belum diisi.");
  }
  return { merchantCode, apiKey, baseUrl: baseUrl.replace(/\/$/, ""), callbackUrl, appUrl: appUrl.replace(/\/$/, "") };
}

// Duitku menetapkan tanda tangan HMAC-SHA256 (hex) dengan API Key sebagai kunci. Rumus MD5 lama
// sudah dinyatakan usang oleh Duitku sejak April 2026, jadi tidak dipakai.
function tandaTangan(isi: string): string {
  return createHmac("sha256", konfigurasi().apiKey).update(isi).digest("hex");
}

export function merchantCodeCocok(kode: string): boolean {
  return kode === konfigurasi().merchantCode;
}

export function tandaTanganCallbackValid(merchantCode: string, amount: string, merchantOrderId: string, signature: string): boolean {
  const harapan = Buffer.from(tandaTangan(merchantCode + amount + merchantOrderId));
  const diterima = Buffer.from(signature.toLowerCase());
  return harapan.length === diterima.length && timingSafeEqual(harapan, diterima);
}

function waktuJakarta(): { tanggal: string; lengkap: string } {
  const bagian = Object.fromEntries(
    new Intl.DateTimeFormat("en-GB", {
      timeZone: "Asia/Jakarta",
      year: "numeric",
      month: "2-digit",
      day: "2-digit",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hourCycle: "h23",
    })
      .formatToParts(new Date())
      .map((p) => [p.type, p.value]),
  );
  return {
    tanggal: `${bagian.year}${bagian.month}${bagian.day}`,
    lengkap: `${bagian.year}-${bagian.month}-${bagian.day} ${bagian.hour}:${bagian.minute}:${bagian.second}`,
  };
}

export function buatKodePesanan(): string {
  return `UD-${waktuJakarta().tanggal}-${teksAcak(5, "ABCDEFGHJKLMNPQRSTUVWXYZ23456789")}`;
}

async function kirim<T>(jalur: string, isi: Record<string, unknown>): Promise<T> {
  const respons = await fetch(`${konfigurasi().baseUrl}${jalur}`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(isi),
    cache: "no-store",
    signal: AbortSignal.timeout(15000),
  });
  const teks = await respons.text();
  if (!respons.ok) throw new Error(`Duitku ${jalur} membalas HTTP ${respons.status}: ${teks.slice(0, 300)}`);
  return JSON.parse(teks) as T;
}

// Daftar metode aktif di akun Duitku dibaca ulang paling lama tiap jam.
export async function ambilMetodeAktif(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  const { merchantCode } = konfigurasi();
  const { lengkap } = waktuJakarta();
  const hasil = await kirim<{ paymentFee?: { paymentMethod: string }[]; responseCode?: string; responseMessage?: string }>(
    "/paymentmethod/getpaymentmethod",
    { merchantcode: merchantCode, amount: NOMINAL_CEK_METODE, datetime: lengkap, signature: tandaTangan(merchantCode + NOMINAL_CEK_METODE + lengkap) },
  );
  if (hasil.responseCode !== "00" || !hasil.paymentFee) throw new Error(`Duitku getpaymentmethod gagal: ${hasil.responseCode} ${hasil.responseMessage}`);
  const aktif = new Set(hasil.paymentFee.map((m) => m.paymentMethod));
  return Object.keys(METODE_PEMBAYARAN).filter((kode) => aktif.has(kode));
}

type DataTagihan = { orderId: string; jumlah: number; metode: string; email: string; nama: string; produk: string; invitationId: string };

export async function buatTagihan(data: DataTagihan): Promise<{ reference: string; paymentUrl: string }> {
  const { merchantCode, callbackUrl, appUrl } = konfigurasi();
  const hasil = await kirim<{ reference?: string; paymentUrl?: string; statusCode?: string; statusMessage?: string }>("/v2/inquiry", {
    merchantCode,
    paymentAmount: data.jumlah,
    paymentMethod: data.metode,
    merchantOrderId: data.orderId,
    productDetails: data.produk,
    email: data.email,
    customerVaName: data.nama.slice(0, 20),
    callbackUrl,
    returnUrl: `${appUrl}/dashboard/undangan/${data.invitationId}/paket`,
    signature: tandaTangan(merchantCode + data.orderId + data.jumlah),
    expiryPeriod: BATAS_BAYAR_MENIT,
  });
  if (hasil.statusCode !== "00" || !hasil.reference || !hasil.paymentUrl) {
    throw new Error(`Duitku inquiry gagal: ${hasil.statusCode} ${hasil.statusMessage}`);
  }
  return { reference: hasil.reference, paymentUrl: hasil.paymentUrl };
}

export type StatusDuitku = { statusCode: string; amount: number; reference: string };

// statusCode Duitku: 00 sukses, 01 masih diproses, 02 gagal atau kedaluwarsa.
export async function cekStatus(orderId: string): Promise<StatusDuitku> {
  const { merchantCode } = konfigurasi();
  const hasil = await kirim<{ statusCode?: string; amount?: string; reference?: string; statusMessage?: string }>("/transactionStatus", {
    merchantCode,
    merchantOrderId: orderId,
    signature: tandaTangan(merchantCode + orderId),
  });
  if (!hasil.statusCode) throw new Error(`Duitku transactionStatus tanpa statusCode: ${hasil.statusMessage}`);
  return { statusCode: hasil.statusCode, amount: Number(hasil.amount), reference: hasil.reference ?? "" };
}
