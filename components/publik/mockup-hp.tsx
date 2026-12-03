"use client";

import { useEffect, useState } from "react";
import { MiniUndangan } from "@/components/tema/mini-undangan";
import { TEMA, type SlugTema } from "@/lib/tema/registry";

// Mockup HP di hero: berganti tema tiap 6 detik dan miniatur undangan bergulir sendiri.
export function MockupHp({ slug }: { slug: SlugTema[] }) {
  const [aktif, setAktif] = useState(0);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const jeda = window.setInterval(() => setAktif((i) => (i + 1) % slug.length), 6000);
    return () => window.clearInterval(jeda);
  }, [slug.length]);

  return (
    <div className="relative mx-auto w-[min(100%,300px)]">
      <div className="absolute -inset-10 -z-10 rounded-full bg-[radial-gradient(closest-side,rgb(201_164_92/0.35),transparent)]" aria-hidden />
      <div className="relative aspect-[9/19] rounded-[2.8rem] border-[10px] border-gelap bg-gelap shadow-angkat">
        <div className="absolute top-2 left-1/2 z-10 h-5 w-24 -translate-x-1/2 rounded-full bg-gelap" aria-hidden />
        <div className="relative h-full overflow-hidden rounded-[2.1rem]">
          {slug.map((s, i) => (
            <div key={s} className={`absolute inset-0 transition-opacity duration-700 ${i === aktif ? "opacity-100" : "opacity-0"}`}>
              {i === aktif ? <MiniUndangan tema={TEMA[s]} gulir="otomatis" /> : <MiniUndangan tema={TEMA[s]} />}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 flex items-center justify-center gap-2" role="group" aria-label="Pilih tema contoh">
        {slug.map((s, i) => (
          <button
            key={s}
            type="button"
            onClick={() => setAktif(i)}
            aria-label={`Tampilkan tema ${TEMA[s].nama}`}
            aria-pressed={i === aktif}
            className="flex h-6 items-center justify-center px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen rounded-full"
          >
            <span className={`block h-2 rounded-full transition-all ${i === aktif ? "w-7 bg-aksen" : "w-2 bg-teks-2/35"}`} />
          </button>
        ))}
      </div>
      <p className="mt-2 text-center text-sm text-teks-2" aria-live="polite">
        Tema {TEMA[slug[aktif]].nama}
      </p>
    </div>
  );
}
