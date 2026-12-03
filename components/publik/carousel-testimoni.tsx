"use client";

import { ChevronLeft, ChevronRight, Quote, Star } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { Testimoni } from "@/lib/types";

// Carousel scroll-snap: bisa digeser jari, tombol panah, dan maju sendiri tiap 6 detik saat tidak disentuh.
export function CarouselTestimoni({ data }: { data: Testimoni[] }) {
  const ref = useRef<HTMLUListElement>(null);
  const [jeda, setJeda] = useState(false);

  const geser = (arah: 1 | -1) => {
    const el = ref.current;
    if (!el) return;
    const lebar = el.querySelector("li")?.getBoundingClientRect().width ?? el.clientWidth;
    const diUjung = arah === 1 && el.scrollLeft + el.clientWidth >= el.scrollWidth - 8;
    el.scrollTo({ left: diUjung ? 0 : el.scrollLeft + arah * (lebar + 24), behavior: "smooth" });
  };

  useEffect(() => {
    if (jeda || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = window.setInterval(() => geser(1), 6000);
    return () => window.clearInterval(id);
  }, [jeda]);

  return (
    <div onMouseEnter={() => setJeda(true)} onMouseLeave={() => setJeda(false)} onFocus={() => setJeda(true)} onBlur={() => setJeda(false)} onTouchStart={() => setJeda(true)}>
      <ul ref={ref} className="tanpa-scrollbar -mx-5 flex snap-x snap-mandatory gap-6 overflow-x-auto scroll-px-5 px-5 pb-4" aria-label="Testimoni pengguna">
        {data.map((t) => (
          <li key={t.id} className="w-[min(86%,380px)] shrink-0 snap-start">
            <figure className="flex h-full flex-col rounded-2xl border border-garis bg-permukaan p-7 shadow-lembut">
              <Quote size={28} strokeWidth={1.5} className="text-emas" aria-hidden />
              <div className="mt-4 flex gap-0.5" aria-label={`Rating ${t.rating} dari 5`} role="img">
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={16} strokeWidth={1.5} className={i < t.rating ? "fill-emas text-emas" : "text-garis"} aria-hidden />
                ))}
              </div>
              <blockquote className="mt-4 flex-1 font-italik text-xl leading-relaxed text-teks italic">{t.kutipan}</blockquote>
              <figcaption className="mt-6 flex items-center gap-3">
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-aksen-lembut font-serif text-lg text-aksen" aria-hidden>
                  {t.nama[0]}
                </span>
                <span>
                  <span className="block font-semibold">{t.nama}</span>
                  <span className="block text-sm text-teks-2">{t.kota}</span>
                </span>
              </figcaption>
            </figure>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-end gap-2">
        {([
          [-1, "Testimoni sebelumnya", ChevronLeft],
          [1, "Testimoni berikutnya", ChevronRight],
        ] as const).map(([arah, label, Ikon]) => (
          <button
            key={arah}
            type="button"
            onClick={() => geser(arah)}
            aria-label={label}
            className="flex h-11 w-11 items-center justify-center rounded-full border border-garis bg-permukaan text-teks transition-colors hover:border-aksen hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
          >
            <Ikon size={20} strokeWidth={1.75} aria-hidden />
          </button>
        ))}
      </div>
    </div>
  );
}
