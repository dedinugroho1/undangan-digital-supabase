"use client";

import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useEffect, useRef } from "react";

export type FotoLightbox = { url: string; alt: string };

type Props = {
  foto: FotoLightbox[];
  indeks: number;
  onGanti: (indeks: number) => void;
  onTutup: () => void;
};

const KELAS_TOMBOL =
  "flex h-11 w-11 items-center justify-center rounded-full border border-white/30 text-white transition-colors hover:bg-white/10 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white";

export default function Lightbox({ foto, indeks, onGanti, onTutup }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const awalSentuh = useRef<number | null>(null);
  const jumlah = foto.length;
  const sebelumnya = () => onGanti((indeks - 1 + jumlah) % jumlah);
  const berikutnya = () => onGanti((indeks + 1) % jumlah);

  useEffect(() => {
    ref.current?.showModal();
  }, []);

  const aktif = foto[indeks];

  return (
    <dialog
      ref={ref}
      onClose={onTutup}
      aria-label={`Galeri foto, ${indeks + 1} dari ${jumlah}`}
      onKeyDown={(e) => {
        if (e.key === "ArrowLeft") sebelumnya();
        if (e.key === "ArrowRight") berikutnya();
      }}
      className="m-0 h-dvh max-h-none w-screen max-w-none bg-gelap/95 p-0 backdrop:bg-transparent"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-center justify-between px-4 py-3 text-white">
          <span className="font-mono text-sm">
            {indeks + 1} / {jumlah}
          </span>
          <button type="button" onClick={onTutup} aria-label="Tutup galeri" className={KELAS_TOMBOL}>
            <X size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
        <div
          className="relative flex-1 touch-pan-y"
          onTouchStart={(e) => (awalSentuh.current = e.touches[0].clientX)}
          onTouchEnd={(e) => {
            // Geser lebih dari 50 px ke kiri atau kanan untuk pindah foto.
            if (awalSentuh.current === null) return;
            const selisih = e.changedTouches[0].clientX - awalSentuh.current;
            awalSentuh.current = null;
            if (selisih > 50) sebelumnya();
            if (selisih < -50) berikutnya();
          }}
        >
          <Image key={aktif.url} src={aktif.url} alt={aktif.alt} fill sizes="100vw" className="animate-muncul object-contain" />
        </div>
        <div className="flex items-center justify-center gap-4 px-4 py-4">
          <button type="button" onClick={sebelumnya} aria-label="Foto sebelumnya" className={KELAS_TOMBOL}>
            <ChevronLeft size={20} strokeWidth={1.5} aria-hidden />
          </button>
          <button type="button" onClick={berikutnya} aria-label="Foto berikutnya" className={KELAS_TOMBOL}>
            <ChevronRight size={20} strokeWidth={1.5} aria-hidden />
          </button>
        </div>
      </div>
    </dialog>
  );
}
