import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { TombolBagikan } from "@/components/dashboard/tombol-bagikan";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { kelasTombol } from "@/components/ui/tombol";
import { LABEL_TEMA, namaPasangan } from "@/lib/format";
import type { Invitation } from "@/lib/types";

export type HalamanUndangan = "editor" | "tamu" | "rsvp" | "ucapan" | "paket";

const TAB: { kunci: HalamanUndangan; label: string; akhiran: string }[] = [
  { kunci: "editor", label: "Editor", akhiran: "" },
  { kunci: "tamu", label: "Tamu dan Kirim", akhiran: "/tamu" },
  { kunci: "rsvp", label: "RSVP", akhiran: "/rsvp" },
  { kunci: "ucapan", label: "Buku Ucapan", akhiran: "/ucapan" },
  { kunci: "paket", label: "Paket", akhiran: "/paket" },
];

const KELAS_FOKUS = "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";
const NAMA_PAKET: Record<string, string> = { basic: "Basic", premium: "Premium", eksklusif: "Eksklusif" };

export function KepalaUndangan({ undangan, aktif }: { undangan: Invitation; aktif: HalamanUndangan }) {
  const url = `${process.env.APP_URL ?? "http://localhost:3000"}/${undangan.link_slug}`;
  return (
    <header className="mb-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="label-kecil text-[11px] text-teks-2">Undangan</p>
          <h1 className="mt-1 font-serif break-words text-[30px] leading-tight font-medium sm:text-[36px]">{namaPasangan(undangan)}</h1>
          <div className="mt-2 flex flex-wrap items-center gap-x-3 gap-y-2 text-sm text-teks-2">
            <LencanaStatus status={undangan.status} />
            <span className="rounded-full bg-aksen-lembut px-2.5 py-0.5 text-xs font-semibold text-aksen">Paket {NAMA_PAKET[undangan.paket] ?? undangan.paket}</span>
            <span className="font-mono">/{undangan.link_slug}</span>
            <span aria-hidden>·</span>
            <span>Tema {LABEL_TEMA[undangan.tema]}</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href={`/${undangan.link_slug}`} target="_blank" className={kelasTombol("sekunder", "sm")}>
            <ExternalLink size={16} strokeWidth={1.75} aria-hidden />
            Lihat Undangan
          </Link>
          <TombolBagikan url={url} judul={`Undangan ${namaPasangan(undangan)}`} />
        </div>
      </div>
      <nav aria-label="Bagian undangan" className="-mx-4 mt-5 flex gap-1 overflow-x-auto border-b border-garis px-4 sm:mx-0 sm:px-0">
        {TAB.map((t) => (
          <Link
            key={t.kunci}
            href={`/dashboard/undangan/${undangan.id}${t.akhiran}`}
            aria-current={t.kunci === aktif ? "page" : undefined}
            className={`-mb-px rounded-t-md border-b-2 px-4 py-2.5 text-[15px] whitespace-nowrap transition-colors ${KELAS_FOKUS} ${
              t.kunci === aktif ? "border-aksen font-semibold text-aksen" : "border-transparent text-teks-2 hover:text-teks"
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
    <div className="rounded-2xl border border-garis bg-permukaan px-6 py-12 text-center">
      <h1 className="font-serif text-[32px] font-medium">Undangan tidak ditemukan</h1>
      <p className="mt-2 text-teks-2">Undangan ini tidak ada atau bukan milik akun Anda.</p>
      <Link href="/dashboard/undangan" className={`mt-6 inline-flex rounded-sm text-aksen underline-offset-4 hover:underline ${KELAS_FOKUS}`}>
        Kembali ke Undangan Saya
      </Link>
    </div>
  );
}

export function MemuatHalaman() {
  return (
    <div aria-busy="true" aria-label="Memuat" className="flex flex-col gap-4">
      <div className="h-4 w-32 rounded-full bg-kontras" />
      <div className="h-10 w-72 rounded-xl bg-kontras" />
      <div className="h-48 rounded-2xl border border-garis bg-permukaan" />
    </div>
  );
}
