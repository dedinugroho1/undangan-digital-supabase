import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { Suspense } from "react";
import { MemuatHalaman } from "@/components/kepala-undangan";
import { wajibPengantin } from "@/lib/sesi";
import type { Tema } from "@/lib/types";
import { FormulirBaru } from "./formulir-baru";

export default function HalamanBuatUndangan({ searchParams }: PageProps<"/dashboard/undangan/baru">) {
  return (
    <>
      <Link
        href="/dashboard"
        className="inline-flex items-center gap-2 rounded-sm text-sm text-teks-2 hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
      >
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        Undangan Saya
      </Link>
      <h1 className="mt-4 font-serif text-[40px] leading-tight font-medium">Buat Undangan</h1>
      <p className="mt-1 mb-8 text-teks-2">Pilih tema dan tentukan link undangan Anda.</p>
      <Suspense fallback={<MemuatHalaman />}>
        <IsiFormulir searchParams={searchParams} />
      </Suspense>
    </>
  );
}

async function IsiFormulir({ searchParams }: Pick<PageProps<"/dashboard/undangan/baru">, "searchParams">) {
  const [{ tema }] = await Promise.all([searchParams, wajibPengantin()]);
  const temaAwal: Tema = tema === "classic-olive" ? "classic-olive" : "editorial-cream";
  return <FormulirBaru temaAwal={temaAwal} domain={(process.env.APP_URL ?? "http://localhost:3000").replace(/^https?:\/\//, "")} />;
}
