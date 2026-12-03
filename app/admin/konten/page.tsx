import { Suspense } from "react";
import { DataKoleksi } from "@/components/admin/halaman-koleksi";
import { KepalaAdmin, KotakAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { wajibAdmin } from "@/lib/sesi";
import { ambilPengaturan } from "@/lib/konten";
import { FormulirStatistik } from "./formulir-statistik";

export const metadata = { title: "Konten Landing" };

export default function HalamanKonten() {
  return (
    <>
      <KepalaAdmin judul="Konten Landing" deskripsi="Angka statistik, testimoni, dan FAQ di halaman depan." />
      <div className="flex flex-col gap-6">
        <KotakAdmin judul="Statistik">
          <Suspense fallback={<div className="h-40 animate-pulse rounded-lg bg-kontras" />}>
            <DataStatistik />
          </Suspense>
        </KotakAdmin>
        <section aria-labelledby="judul-testimoni">
          <h2 id="judul-testimoni" className="mb-3 text-lg font-semibold">
            Testimoni
          </h2>
          <Suspense fallback={<MemuatAdmin />}>
            <DataKoleksi nama="testimoni" label="Testimoni" />
          </Suspense>
        </section>
        <section aria-labelledby="judul-faq">
          <h2 id="judul-faq" className="mb-3 text-lg font-semibold">
            FAQ
          </h2>
          <Suspense fallback={<MemuatAdmin />}>
            <DataKoleksi nama="faq" label="FAQ" />
          </Suspense>
        </section>
      </div>
    </>
  );
}

async function DataStatistik() {
  await wajibAdmin();
  const pengaturan = await ambilPengaturan();
  return <FormulirStatistik awal={pengaturan.statistik_landing} />;
}
