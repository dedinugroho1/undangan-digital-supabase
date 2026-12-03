import type { Tema } from "@/lib/types";

// Miniatur sampul untuk katalog tema di halaman depan dan pilihan tema di formulir buat undangan.
export function ContohSampulTema({ tema }: { tema: Tema }) {
  return (
    <div data-tema={tema} className="bg-latar px-6 py-10 text-center text-teks" aria-hidden>
      <p className="text-[11px] tracking-[0.2em] text-teks-2 uppercase">Undangan Pernikahan</p>
      <div className="mx-auto my-4 h-px w-10 bg-aksen-2" />
      <p className="font-serif text-[32px] leading-tight font-medium">Rizky dan Ayu</p>
      <p className="mt-2 text-sm text-teks-2">Sabtu, 12 Juni 2027</p>
      <div className="mx-auto mt-6 max-w-[220px] rounded-md border border-garis bg-permukaan px-4 py-3">
        <p className="text-[11px] text-teks-2">Kepada Yth.</p>
        <p className="font-serif text-lg">Tamu Undangan</p>
      </div>
      <span className="mt-5 inline-flex h-8 items-center rounded-sm bg-aksen px-4 text-xs font-medium text-white">Buka Undangan</span>
    </div>
  );
}
