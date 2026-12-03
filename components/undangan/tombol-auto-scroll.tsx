"use client";

import { ChevronsDown, Pause } from "lucide-react";
import type { KecepatanGulir } from "@/lib/types";
import { LABEL_KECEPATAN, type KeadaanGulir } from "./use-auto-scroll";

const URUTAN: KecepatanGulir[] = ["pelan", "normal", "cepat"];

// Tombol auto scroll: tombol utama memutar/menjeda, tombol kecil mengganti kecepatan.
export function AutoScrollButton({
  keadaan,
  kecepatan,
  onAlih,
  onKecepatan,
}: {
  keadaan: KeadaanGulir;
  kecepatan: KecepatanGulir;
  onAlih: () => void;
  onKecepatan: (k: KecepatanGulir) => void;
}) {
  const berjalan = keadaan !== "mati";
  const berikut = URUTAN[(URUTAN.indexOf(kecepatan) + 1) % URUTAN.length];
  return (
    <div className="flex items-center gap-1 rounded-full bg-u-permukaan/95 p-1 shadow-angkat ring-1 ring-u-garis backdrop-blur">
      <button
        type="button"
        onClick={onAlih}
        aria-pressed={berjalan}
        aria-label={berjalan ? "Hentikan gulir otomatis" : "Mulai gulir otomatis"}
        className={`flex h-10 items-center gap-1.5 rounded-full px-3 text-[13px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama ${
          berjalan ? "bg-u-utama text-white" : "text-u-teks hover:bg-u-latar"
        }`}
      >
        {berjalan ? <Pause size={16} strokeWidth={2} aria-hidden /> : <ChevronsDown size={16} strokeWidth={2} aria-hidden />}
        <span>{keadaan === "tunda" ? "Tertunda" : "Auto"}</span>
      </button>
      <button
        type="button"
        onClick={() => onKecepatan(berikut)}
        aria-label={`Kecepatan gulir ${LABEL_KECEPATAN[kecepatan]}. Ganti ke ${LABEL_KECEPATAN[berikut]}`}
        className="h-10 min-w-14 rounded-full px-2.5 text-[12px] font-semibold text-u-teks-2 transition-colors hover:bg-u-latar focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-utama"
      >
        {LABEL_KECEPATAN[kecepatan]}
      </button>
    </div>
  );
}
