import { Suspense } from "react";
import { KartuAngka, KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { ambilSemua, klienAdmin } from "@/lib/admin/data";
import { formatRupiah } from "@/lib/format";
import type { Transaction } from "@/lib/types";
import { KelolaTransaksi, type TransaksiAdmin } from "./kelola-transaksi";

export const metadata = { title: "Transaksi" };

export default function HalamanTransaksi() {
  return (
    <>
      <KepalaAdmin judul="Transaksi" deskripsi="Pembayaran Duitku, konfirmasi manual, dan penanda refund." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiTransaksi />
      </Suspense>
    </>
  );
}

type BarisDb = Pick<Transaction, "id" | "invitation_id" | "order_id" | "jumlah" | "status" | "metode" | "paket" | "jenis" | "kupon" | "diskon" | "catatan_admin" | "paid_at" | "created_at" | "payment_url"> & {
  duitku_reference: string | null;
  invitations: { link_slug: string } | null;
  profiles: { nama: string } | null;
};

async function IsiTransaksi() {
  const klien = await klienAdmin();
  const data = await ambilSemua<BarisDb>("Gagal membaca transaksi", (a, b) =>
    klien
      .from("transactions")
      .select("id, invitation_id, order_id, jumlah, status, metode, paket, jenis, kupon, diskon, catatan_admin, paid_at, created_at, payment_url, duitku_reference, invitations(link_slug), profiles(nama)")
      .order("created_at", { ascending: false })
      .range(a, b)
      .returns<BarisDb[]>(),
  );

  // Pembayaran ganda: lebih dari satu transaksi Lunas untuk undangan dan paket yang sama.
  const hitungLunas = new Map<string, number>();
  for (const t of data) if (t.status === "lunas") hitungLunas.set(`${t.invitation_id}:${t.paket}`, (hitungLunas.get(`${t.invitation_id}:${t.paket}`) ?? 0) + 1);

  const baris: TransaksiAdmin[] = data.map((t) => ({
    id: t.id,
    orderId: t.order_id,
    slug: t.invitations?.link_slug ?? "",
    pemilik: t.profiles?.nama ?? "Tidak diketahui",
    jumlah: t.jumlah,
    diskon: t.diskon,
    kupon: t.kupon,
    status: t.status,
    metode: t.metode,
    paket: t.paket,
    jenis: t.jenis,
    referensi: t.duitku_reference,
    catatan: t.catatan_admin,
    dibuat: t.created_at,
    dibayar: t.paid_at,
    ganda: t.status === "lunas" && (hitungLunas.get(`${t.invitation_id}:${t.paket}`) ?? 0) > 1,
  }));

  const lunas = data.filter((t) => t.status === "lunas");
  return (
    <div className="flex flex-col gap-4 lg:gap-5">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <KartuAngka label="Total pendapatan" nilai={formatRupiah(lunas.reduce((n, t) => n + t.jumlah, 0))} catatan={`${lunas.length} transaksi lunas`} />
        <KartuAngka label="Menunggu" nilai={String(data.filter((t) => t.status === "menunggu").length)} catatan="Belum dibayar" />
        <KartuAngka label="Refund" nilai={String(data.filter((t) => t.status === "refund").length)} catatan="Ditandai admin" />
        <KartuAngka label="Konversi bayar" nilai={data.length ? `${Math.round((lunas.length / data.length) * 100)}%` : "0%"} catatan="Lunas dari semua tagihan" />
      </div>
      <KelolaTransaksi baris={baris} />
    </div>
  );
}
