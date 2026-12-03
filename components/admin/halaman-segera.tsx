import { Sparkles } from "lucide-react";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { KepalaAdmin } from "./kepala";

// Halaman fitur yang direncanakan. Ditampilkan agar alur produk terlihat lengkap.
export function HalamanSegera({ judul, deskripsi, rencana }: { judul: string; deskripsi: string; rencana: string[] }) {
  return (
    <>
      <KepalaAdmin judul={judul} deskripsi={deskripsi} />
      <section className="flex flex-col items-center rounded-xl border border-dashed border-garis bg-permukaan px-6 py-14 text-center">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-aksen-lembut text-aksen">
          <Sparkles size={26} strokeWidth={1.75} aria-hidden />
        </span>
        <div className="mt-4 flex items-center gap-2">
          <h2 className="text-lg font-semibold">{judul}</h2>
          <LencanaSegera />
        </div>
        <p className="mt-2 max-w-md text-[15px] text-teks-2">Fitur ini sedang disiapkan. Berikut yang akan tersedia:</p>
        <ul className="mt-5 grid w-full max-w-md gap-2 text-left text-[15px]">
          {rencana.map((r) => (
            <li key={r} className="rounded-lg border border-garis bg-latar px-4 py-2.5">
              {r}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
