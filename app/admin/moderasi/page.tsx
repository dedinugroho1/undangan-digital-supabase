import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { gagalBaca, klienAdmin } from "@/lib/admin/data";
import type { Wish } from "@/lib/types";
import { DaftarModerasi, type UcapanAdmin } from "./daftar-moderasi";

export const metadata = { title: "Moderasi Ucapan" };

const BATAS = 500;

export default function HalamanModerasi() {
  return (
    <>
      <KepalaAdmin judul="Moderasi Ucapan" deskripsi={`Sembunyikan atau hapus ucapan yang tidak pantas. Menampilkan ${BATAS} ucapan terbaru.`} />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiModerasi />
      </Suspense>
    </>
  );
}

async function IsiModerasi() {
  const klien = await klienAdmin();
  const { data, error } = await klien
    .from("wishes")
    .select("id, nama, pesan, disembunyikan, created_at, invitations(link_slug)")
    .order("created_at", { ascending: false })
    .limit(BATAS)
    .returns<(Pick<Wish, "id" | "nama" | "pesan" | "disembunyikan" | "created_at"> & { invitations: { link_slug: string } | null })[]>();
  if (error) gagalBaca("Gagal membaca ucapan", error);
  const baris: UcapanAdmin[] = data.map((w) => ({ id: w.id, nama: w.nama, pesan: w.pesan, tersembunyi: w.disembunyikan, waktu: w.created_at, slug: w.invitations?.link_slug ?? "" }));
  return <DaftarModerasi baris={baris} />;
}
