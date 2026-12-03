"use server";

import { updateTag } from "next/cache";
import { ambilUndanganMilik, tagUndangan } from "@/lib/data";
import { ambilMetodeAktif, buatKodePesanan, buatTagihan, cekStatus } from "@/lib/duitku";
import { dataIntiLengkap, formatRupiah } from "@/lib/format";
import { rincianTagihan, terapkanKupon } from "@/lib/harga";
import { ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";

const PESAN_TAGIHAN_GAGAL = "Tagihan belum bisa dibuat. Coba lagi beberapa saat lagi.";

export type HasilKupon = { error?: string; diskon?: number; jumlah?: number; pesan?: string };

export async function cekKupon(id: string, paketKode: string, kode: string): Promise<HasilKupon> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  const semua = await ambilPaket();
  const tujuan = semua.find((p) => p.kode === paketKode);
  if (!tujuan) return { error: "Pilih paket terlebih dahulu." };
  const rincian = rincianTagihan(undangan, tujuan, semua);
  if ("error" in rincian) return { error: rincian.error };
  const hasil = await terapkanKupon(kode, rincian.harga);
  if ("error" in hasil) return { error: hasil.error };
  return { diskon: hasil.diskon, jumlah: hasil.jumlah, pesan: `Kupon dipakai. Hemat ${formatRupiah(hasil.diskon)}.` };
}

export type HasilPembayaran = { error?: string; paymentUrl?: string };

export async function mulaiPembayaran(id: string, metode: string, paketKode: string, kodeKupon: string): Promise<HasilPembayaran> {
  const pengguna = await wajibPengantin();
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return { error: "Undangan tidak ditemukan." };
  if (!dataIntiLengkap(undangan)) return { error: "Lengkapi nama mempelai, waktu, dan lokasi acara sebelum membayar." };

  const semua = await ambilPaket();
  const tujuan = semua.find((p) => p.kode === paketKode);
  if (!tujuan) return { error: "Pilih paket yang tersedia." };
  const rincian = rincianTagihan(undangan, tujuan, semua);
  if ("error" in rincian) return { error: rincian.error };
  const kupon = await terapkanKupon(kodeKupon, rincian.harga);
  if ("error" in kupon) return { error: kupon.error };

  let metodeAktif: string[];
  try {
    metodeAktif = await ambilMetodeAktif();
  } catch (error) {
    console.error("Gagal membaca metode pembayaran Duitku", error);
    return { error: PESAN_TAGIHAN_GAGAL };
  }
  if (!metodeAktif.includes(metode)) return { error: "Pilih metode pembayaran yang tersedia." };

  const admin = buatClientAdmin();
  const { data: riwayat, error: errorRiwayat } = await admin.from("transactions").select("order_id, status, jenis").eq("invitation_id", undangan.id).in("status", ["menunggu", "lunas"]);
  if (errorRiwayat) {
    console.error("Gagal membaca riwayat tagihan", errorRiwayat.code, errorRiwayat.message);
    return { error: PESAN_TAGIHAN_GAGAL };
  }

  // Cegah bayar dua kali: undangan yang pernah lunas lalu dinonaktifkan admin tidak boleh ditagih aktivasi lagi.
  if (rincian.jenis === "aktivasi" && riwayat.some((t) => t.status === "lunas" && t.jenis === "aktivasi")) {
    return { error: "Undangan ini sudah pernah dibayar. Hubungi admin untuk mengaktifkannya kembali, tanpa perlu membayar lagi." };
  }

  // Tagihan lama dicek ke Duitku dulu: tagihan yang masih bisa dibayar tidak boleh ditimpa.
  for (const { order_id } of riwayat.filter((t) => t.status === "menunggu")) {
    try {
      const status = await cekStatus(order_id);
      if (status.statusCode === "00") return { error: "Pembayaran sebelumnya sudah diterima dan sedang diproses. Muat ulang halaman beberapa saat lagi." };
      if (status.statusCode === "01") {
        return { error: "Masih ada tagihan yang belum dibayar. Lanjutkan pembayaran tersebut, atau tunggu sampai kedaluwarsa (60 menit) untuk memilih metode lain." };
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
    jumlah: kupon.jumlah,
    status: "menunggu",
    metode,
    paket: tujuan.kode,
    jenis: rincian.jenis,
    kupon: kupon.kupon,
    diskon: kupon.diskon,
  });
  if (errorSimpan) {
    console.error("Gagal menyimpan transaksi", orderId, errorSimpan.code, errorSimpan.message);
    return { error: PESAN_TAGIHAN_GAGAL };
  }

  let tagihan: { reference: string; paymentUrl: string };
  try {
    tagihan = await buatTagihan({
      orderId,
      jumlah: kupon.jumlah,
      metode,
      email: pengguna.email,
      nama: pengguna.nama,
      produk: `${rincian.jenis === "upgrade" ? "Upgrade" : "Aktivasi"} Paket ${tujuan.nama} /${undangan.link_slug}`,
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
