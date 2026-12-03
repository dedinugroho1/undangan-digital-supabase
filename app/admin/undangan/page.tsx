import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { gagalBaca, klienAdmin } from "@/lib/admin/data";
import { LABEL_TEMA, namaPasangan } from "@/lib/format";
import type { Invitation } from "@/lib/types";
import { TabelUndangan, type BarisUndanganAdmin } from "./tabel-undangan";

export const metadata = { title: "Undangan" };

export default function HalamanUndanganAdmin() {
  return (
    <>
      <KepalaAdmin judul="Undangan" deskripsi="Semua undangan pengguna, statusnya, dan tanggal acaranya." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiUndangan />
      </Suspense>
    </>
  );
}

type BarisDb = Pick<Invitation, "id" | "link_slug" | "tema" | "status" | "paket" | "akad_waktu" | "created_at" | "mempelai1_nama" | "mempelai1_panggilan" | "mempelai2_nama" | "mempelai2_panggilan"> & {
  profiles: { nama: string } | null;
};

async function IsiUndangan() {
  const klien = await klienAdmin();
  const { data, error } = await klien
    .from("invitations")
    .select("id, link_slug, tema, status, paket, akad_waktu, created_at, mempelai1_nama, mempelai1_panggilan, mempelai2_nama, mempelai2_panggilan, profiles(nama)")
    .order("created_at", { ascending: false })
    .returns<BarisDb[]>();
  if (error) gagalBaca("Gagal membaca undangan", error);
  const baris: BarisUndanganAdmin[] = data.map((u) => ({
    id: u.id,
    pasangan: namaPasangan(u),
    slug: u.link_slug,
    pemilik: u.profiles?.nama ?? "Tidak diketahui",
    tema: LABEL_TEMA[u.tema] ?? u.tema,
    paket: u.paket,
    status: u.status,
    acara: u.akad_waktu,
    dibuat: u.created_at,
  }));
  return <TabelUndangan baris={baris} />;
}
