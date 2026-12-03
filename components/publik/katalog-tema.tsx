"use client";

import Link from "next/link";
import { Eye, Sparkles } from "lucide-react";
import { useState } from "react";
import { MiniUndangan } from "@/components/tema/mini-undangan";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { KATEGORI_TEMA, LABEL_KATEGORI, TEMA, type KategoriTema, type SlugTema } from "@/lib/tema/registry";

export type KartuTema = { slug: SlugTema; nama: string; deskripsi: string; kategori: KategoriTema; tier: "basic" | "premium"; baru: boolean };

export function KatalogTema({ tema }: { tema: KartuTema[] }) {
  const [filter, setFilter] = useState<KategoriTema | "semua">("semua");
  const tampil = filter === "semua" ? tema : tema.filter((t) => t.kategori === filter);

  return (
    <div>
      <div className="tanpa-scrollbar -mx-5 flex gap-2 overflow-x-auto px-5 pb-1" role="group" aria-label="Filter kategori tema">
        {(["semua", ...KATEGORI_TEMA] as const).map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => setFilter(k)}
            aria-pressed={filter === k}
            className={`h-10 shrink-0 rounded-full border px-5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${
              filter === k ? "border-aksen bg-aksen text-white" : "border-garis bg-permukaan text-teks-2 hover:border-aksen hover:text-aksen"
            }`}
          >
            {k === "semua" ? "Semua" : LABEL_KATEGORI[k]}
          </button>
        ))}
      </div>

      {tampil.length === 0 ? (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-garis bg-permukaan px-6 py-14 text-center">
          <LencanaSegera />
          <p className="mt-3 font-serif text-2xl">Tema {filter === "semua" ? "" : LABEL_KATEGORI[filter]} sedang disiapkan</p>
          <p className="mt-2 max-w-[44ch] text-teks-2">Kami sedang merancang tema baru untuk kategori ini. Sementara itu, lihat tema lain yang sudah tersedia.</p>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-4 sm:gap-6 lg:grid-cols-4">
          {tampil.map((t) => (
            <li key={t.slug} className="group flex flex-col">
              <div className="relative aspect-[9/16] overflow-hidden rounded-2xl border border-garis shadow-lembut transition-shadow duration-300 group-hover:shadow-angkat">
                <MiniUndangan tema={TEMA[t.slug]} gulir="hover" />
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  {t.tier === "premium" ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-gelap/85 px-2.5 py-1 text-[11px] font-semibold text-emas backdrop-blur">
                      <Sparkles size={12} strokeWidth={2} aria-hidden />
                      Premium
                    </span>
                  ) : (
                    <span className="rounded-full bg-white/85 px-2.5 py-1 text-[11px] font-semibold text-teks backdrop-blur">Basic</span>
                  )}
                  {t.baru ? <span className="rounded-full bg-aksen px-2.5 py-1 text-[11px] font-semibold text-white">Baru</span> : null}
                </div>
              </div>
              <div className="mt-3 flex flex-1 flex-col">
                <p className="label-kecil text-[11px] text-teks-2">{LABEL_KATEGORI[t.kategori]}</p>
                <h3 className="mt-1 font-serif text-lg leading-snug font-semibold sm:text-xl">{t.nama}</h3>
                <div className="mt-3 flex flex-wrap gap-2">
                  <Link
                    href={`/tema/${t.slug}`}
                    className="inline-flex h-9 items-center gap-1.5 rounded-full border border-garis bg-permukaan px-3.5 text-[13px] font-semibold text-teks transition-colors hover:border-aksen hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
                  >
                    <Eye size={15} strokeWidth={1.75} aria-hidden />
                    Lihat Demo
                  </Link>
                  <Link
                    href={`/daftar?tema=${t.slug}`}
                    className="inline-flex h-9 items-center rounded-full bg-aksen px-3.5 text-[13px] font-semibold text-white transition-colors hover:bg-aksen-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-offset-2"
                  >
                    Pakai
                    <span className="sr-only"> tema {t.nama}</span>
                  </Link>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
