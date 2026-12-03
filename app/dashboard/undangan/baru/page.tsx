import type { Metadata } from "next";
import { Suspense } from "react";
import { MemuatHalaman } from "@/components/dashboard/kepala-undangan";
import { ambilKatalogTema, ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { adalahSlugTema } from "@/lib/tema/registry";
import { Stepper } from "./stepper";

export const metadata: Metadata = { title: "Buat Undangan" };

export default function HalamanBuatUndangan({ searchParams }: PageProps<"/dashboard/undangan/baru">) {
  return (
    <>
      <h1 className="font-serif text-[34px] leading-tight font-medium">Buat Undangan</h1>
      <p className="mt-1 mb-6 text-teks-2">Empat langkah singkat. Semua isian masih bisa diubah nanti di editor.</p>
      <Suspense fallback={<MemuatHalaman />}>
        <IsiStepper searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiStepper({ searchParams }: Pick<PageProps<"/dashboard/undangan/baru">, "searchParams">) {
  const [{ tema }, , katalog, paket] = await Promise.all([searchParams, wajibPengantin(), ambilKatalogTema(), ambilPaket()]);
  const temaAwal = typeof tema === "string" && adalahSlugTema(tema) ? tema : null;
  return (
    <Stepper
      tema={katalog.map((t) => ({ slug: t.slug, baru: t.baru }))}
      paket={paket}
      temaAwal={temaAwal}
      domain={(process.env.APP_URL ?? "http://localhost:3000").replace(/^https?:\/\//, "")}
    />
  );
}
