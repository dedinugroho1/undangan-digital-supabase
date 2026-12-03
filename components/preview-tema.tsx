import Link from "next/link";
import { Undangan } from "@/components/undangan";
import { TautanTombol } from "@/components/ui/tombol";
import { CONTOH_TEMA } from "@/lib/contoh-tema";
import { LABEL_TEMA } from "@/lib/format";
import type { Tema } from "@/lib/types";

export function PreviewTema({ tema, keterangan }: { tema: Tema; keterangan: string }) {
  const temaLain: Tema = tema === "editorial-cream" ? "classic-olive" : "editorial-cream";
  return (
    <>
      <section className="border-b border-garis">
        <div className="mx-auto flex max-w-6xl flex-wrap items-end justify-between gap-6 px-5 py-10">
          <div className="max-w-[40rem]">
            <p className="text-sm text-teks-2">Contoh tema</p>
            <h1 className="mt-1 font-serif text-[40px] leading-tight font-medium">{LABEL_TEMA[tema]}</h1>
            <p className="mt-2 text-teks-2">{keterangan}</p>
            <p className="mt-2 text-sm text-teks-2">
              Data di bawah ini contoh. Formulir tidak bisa diisi dan tidak tersimpan.{" "}
              <Link href={`/tema/${temaLain}`} className="rounded-sm text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                Lihat tema {LABEL_TEMA[temaLain]}
              </Link>
            </p>
          </div>
          <TautanTombol href={`/daftar?tema=${tema}`}>Buat Undangan dengan tema ini</TautanTombol>
        </div>
      </section>
      <div className="bg-kontras/50 py-0 sm:py-10">
        <Undangan
          undangan={{ ...CONTOH_TEMA.undangan, tema }}
          galeri={CONTOH_TEMA.galeri}
          ucapan={CONTOH_TEMA.ucapan}
          namaTamu="Bapak Dedi Kurniawan"
          modeContoh
        />
      </div>
    </>
  );
}
