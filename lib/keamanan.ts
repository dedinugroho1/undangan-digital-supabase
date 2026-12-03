import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "node:crypto";

const ALFANUMERIK = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";

export function teksAcak(panjang: number, huruf = ALFANUMERIK): string {
  let hasil = "";
  for (let i = 0; i < panjang; i++) hasil += huruf[randomInt(huruf.length)];
  return hasil;
}

function hmac(rahasia: string | undefined, isi: string): string {
  if (!rahasia || rahasia.length < 32) throw new Error("Rahasia HMAC belum diatur atau kurang dari 32 karakter.");
  return createHmac("sha256", rahasia).update(isi).digest("hex");
}

// IP tidak pernah disimpan dalam bentuk asli (Bab 8).
export function hashIp(ip: string): string {
  return hmac(process.env.IP_HASH_SECRET, ip);
}

// Stempel waktu bertanda tangan untuk memastikan formulir dikirim minimal 3 detik setelah dimuat.
export function buatStempel(): string {
  const waktu = Date.now().toString();
  return `${waktu}.${hmac(process.env.FORM_SECRET, waktu)}`;
}

export function umurStempelMs(stempel: string): number | null {
  const [waktu, tanda] = stempel.split(".");
  if (!waktu || !tanda) return null;
  const harapan = Buffer.from(hmac(process.env.FORM_SECRET, waktu));
  const diterima = Buffer.from(tanda);
  if (harapan.length !== diterima.length || !timingSafeEqual(harapan, diterima)) return null;
  return Date.now() - Number(waktu);
}
