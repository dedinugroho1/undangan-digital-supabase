import { Suspense } from "react";
import { MemuatHalaman } from "@/components/kepala-undangan";
import { namaPasangan } from "@/lib/format";
import { wajibAdmin } from "@/lib/sesi";
import { buatClientServer } from "@/lib/supabase/server";
import type { Invitation, StatusTransaksi } from "@/lib/types";
import { PanelAdmin, type BarisTransaksi, type BarisUndangan } from "./panel-admin";

export default function HalamanAdmin() {
  return (
    <>
      <h1 className="font-serif text-[40px] leading-tight font-medium">Ringkasan</h1>
      <p className="mt-1 mb-8 text-teks-2">Jumlah undangan, pendapatan, dan daftar transaksi.</p>
      <Suspense fallback={<MemuatHalaman />}>
        <IsiAdmin />
      </Suspense>
    </>
  );
}

type BarisUndanganDb = Pick<Invitation, "id" | "link_slug" | "tema" | "status" | "mempelai1_nama" | "mempelai1_panggilan" | "mempelai2_nama" | "mempelai2_panggilan"> & {
  profiles: { nama: string } | null;
};

type BarisTransaksiDb = {
  id: string;
  order_id: string;
  jumlah: number;
  metode: string | null;
  status: StatusTransaksi;
  paid_at: string | null;
  invitations: { link_slug: string } | null;
};

async function IsiAdmin() {
  await wajibAdmin();
  // Sesi admin dipakai sehingga kebijakan RLS is_admin() ikut berlaku.
  const supabase = await buatClientServer();
  const [undangan, transaksi] = await Promise.all([
    supabase
      .from("invitations")
      .select("id, link_slug, tema, status, mempelai1_nama, mempelai1_panggilan, mempelai2_nama, mempelai2_panggilan, profiles(nama)")
      .order("created_at", { ascending: false })
      .returns<BarisUndanganDb[]>(),
    supabase.from("transactions").select("id, order_id, jumlah, metode, status, paid_at, invitations(link_slug)").order("created_at", { ascending: false }).returns<BarisTransaksiDb[]>(),
  ]);
  if (undangan.error || transaksi.error) {
    console.error("Gagal membaca data admin", undangan.error?.message, transaksi.error?.message);
    throw new Error("Data admin belum bisa dibaca. Coba muat ulang halaman.");
  }

  const barisUndangan: BarisUndangan[] = undangan.data.map((u) => ({
    id: u.id,
    pasangan: namaPasangan(u),
    slug: u.link_slug,
    pemilik: u.profiles?.nama ?? "Tidak diketahui",
    tema: u.tema,
    status: u.status,
  }));
  const barisTransaksi: BarisTransaksi[] = transaksi.data.map((t) => ({
    id: t.id,
    orderId: t.order_id,
    undangan: t.invitations?.link_slug ?? "",
    jumlah: t.jumlah,
    metode: t.metode,
    status: t.status,
    paidAt: t.paid_at,
  }));

  return <PanelAdmin undanganAwal={barisUndangan} transaksi={barisTransaksi} />;
}
