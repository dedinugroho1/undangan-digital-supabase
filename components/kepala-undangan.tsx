import Link from "next/link";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { LABEL_TEMA, namaPasangan } from "@/lib/format";
import type { Invitation } from "@/lib/types";

type Halaman = "edit" | "tamu" | "rsvp";

const TAB: { kunci: Halaman; label: string; akhiran: string }[] = [
  { kunci: "edit", label: "Data Undangan", akhiran: "" },
  { kunci: "tamu", label: "Link Tamu", akhiran: "/tamu" },
  { kunci: "rsvp", label: "Rekap RSVP", akhiran: "/rsvp" },
];

const KELAS_FOKUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export function KepalaUndangan({ undangan, aktif }: { undangan: Invitation; aktif: Halaman }) {
  return (
    <header className="mb-8">
      <Link href="/dashboard" className={`inline-flex items-center gap-2 rounded-sm text-sm text-teks-2 hover:text-aksen ${KELAS_FOKUS}`}>
        <ArrowLeft size={16} strokeWidth={1.5} aria-hidden />
        Undangan Saya
      </Link>
      <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="font-serif text-[40px] leading-tight font-medium">{namaPasangan(undangan)}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-teks-2">
            <span className="font-mono">/{undangan.link_slug}</span>
            <span aria-hidden>·</span>
            <span>Tema {LABEL_TEMA[undangan.tema]}</span>
            <LencanaStatus status={undangan.status} />
          </div>
        </div>
        <Link
          href={`/${undangan.link_slug}`}
          target="_blank"
          className={`inline-flex h-9 items-center gap-2 rounded-sm border border-garis bg-permukaan px-3 text-sm font-medium hover:border-aksen hover:text-aksen ${KELAS_FOKUS}`}
        >
          <ExternalLink size={16} strokeWidth={1.5} aria-hidden />
          Lihat Undangan
        </Link>
      </div>
      <nav aria-label="Bagian undangan" className="mt-6 flex gap-1 overflow-x-auto overflow-y-hidden border-b border-garis">
        {TAB.map((t) => (
          <Link
            key={t.kunci}
            href={`/dashboard/undangan/${undangan.id}${t.akhiran}`}
            aria-current={t.kunci === aktif ? "page" : undefined}
            className={`-mb-px rounded-t-sm border-b-2 px-4 py-2.5 text-[15px] whitespace-nowrap transition-colors ${KELAS_FOKUS} ${
              t.kunci === aktif ? "border-aksen font-medium text-aksen" : "border-transparent text-teks-2 hover:text-teks"
            }`}
          >
            {t.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}

export function UndanganTidakDitemukan() {
  return (
    <div className="rounded-md border border-garis bg-permukaan px-6 py-12 text-center">
      <h1 className="font-serif text-[32px] font-medium">Undangan tidak ditemukan</h1>
      <p className="mt-2 text-teks-2">Undangan ini tidak ada atau bukan milik akun Anda.</p>
      <Link href="/dashboard" className={`mt-6 inline-flex rounded-sm text-aksen underline-offset-4 hover:underline ${KELAS_FOKUS}`}>
        Kembali ke Undangan Saya
      </Link>
    </div>
  );
}

export function MemuatHalaman() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-4 w-32 rounded-sm bg-kontras" />
      <div className="h-10 w-72 rounded-sm bg-kontras" />
      <div className="h-48 rounded-md border border-garis bg-permukaan" />
    </div>
  );
}
