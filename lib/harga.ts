import "server-only";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { ambilTema } from "@/lib/tema/registry";
import type { Invitation, Paket } from "@/lib/types";

// Batas bawah nominal tagihan agar tetap di atas minimum transaksi Duitku.
const NOMINAL_MINIMAL = 10000;

export type RincianTagihan = { jenis: "aktivasi" | "upgrade"; paket: Paket; harga: number; diskon: number; jumlah: number; kupon: string | null };

// Semua harga dihitung di server dari tabel paket; nilai dari browser tidak pernah dipercaya.
export function rincianTagihan(undangan: Pick<Invitation, "status" | "paket" | "tema">, tujuan: Paket, semuaPaket: Paket[]): { error: string } | Omit<RincianTagihan, "diskon" | "jumlah" | "kupon"> {
  if (ambilTema(undangan.tema).tier === "premium" && !tujuan.tema_premium) {
    return { error: `Tema ${ambilTema(undangan.tema).nama} memerlukan paket Premium atau Eksklusif.` };
  }
  if (undangan.status !== "aktif") return { jenis: "aktivasi", paket: tujuan, harga: tujuan.harga };
  const sekarang = semuaPaket.find((p) => p.kode === undangan.paket);
  if (!sekarang || tujuan.harga <= sekarang.harga) return { error: "Pilih paket yang lebih tinggi dari paket Anda sekarang." };
  return { jenis: "upgrade", paket: tujuan, harga: tujuan.harga - sekarang.harga };
}

export async function terapkanKupon(kode: string, harga: number): Promise<{ error: string } | { kupon: string | null; diskon: number; jumlah: number }> {
  const bersih = kode.trim().toUpperCase();
  if (!bersih) return { kupon: null, diskon: 0, jumlah: harga };
  const { data, error } = await buatClientAdmin().from("coupons").select("kode, jenis, nilai, kuota, terpakai, berlaku_sampai, aktif").eq("kode", bersih).maybeSingle();
  if (error) {
    console.error("Gagal membaca kupon", error.code, error.message);
    return { error: "Kupon belum bisa diperiksa. Coba lagi." };
  }
  const kedaluwarsa = data?.berlaku_sampai ? new Date(data.berlaku_sampai).getTime() < Date.now() : false;
  if (!data || !data.aktif || kedaluwarsa || (data.kuota !== null && data.terpakai >= data.kuota)) return { error: "Kupon tidak berlaku." };
  const potongan = data.jenis === "persen" ? Math.round((harga * data.nilai) / 100) : data.nilai;
  const jumlah = Math.max(NOMINAL_MINIMAL, harga - potongan);
  return { kupon: data.kode, diskon: harga - jumlah, jumlah };
}
