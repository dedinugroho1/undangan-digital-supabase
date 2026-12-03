"use client";

import { Music2, Pause } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";

type Keadaan = "diam" | "putar" | "jeda" | "hilang";

const DURASI_FADE_MS = 2000;

// Volume dinaikkan atau diturunkan bertahap dengan requestAnimationFrame.
function fade(audio: HTMLAudioElement, ke: number, durasi: number, selesai?: () => void) {
  const dari = audio.volume;
  const mulai = performance.now();
  const langkah = (sekarang: number) => {
    // Waktu frame pertama bisa sedikit lebih awal dari `mulai`, jadi t dibatasi 0 sampai 1 agar volume tidak keluar rentang.
    const t = Math.min(1, Math.max(0, (sekarang - mulai) / durasi));
    audio.volume = dari + (ke - dari) * t;
    if (t < 1) requestAnimationFrame(langkah);
    else selesai?.();
  };
  requestAnimationFrame(langkah);
}

// Musik hanya dimuat setelah tamu menekan Buka Undangan (butuh interaksi untuk autoplay).
// Bila berkas belum ada atau gagal dimuat, tombol musik disembunyikan tanpa pesan error.
export function useMusik(url: string | null, mulaiDetik: number) {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [keadaan, setKeadaan] = useState<Keadaan>(url ? "diam" : "hilang");
  const diputarSebelumSembunyi = useRef(false);

  const putar = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0;
    try {
      await audio.play();
      setKeadaan("putar");
      fade(audio, 1, DURASI_FADE_MS);
    } catch {
      // Berkas tidak ada atau formatnya tidak didukung: tombol disembunyikan. Selain itu (autoplay ditolak) tamu bisa menekan putar.
      setKeadaan(audio.error ? "hilang" : "jeda");
    }
  }, []);

  const mulai = useCallback(() => {
    if (!url) return;
    if (!audioRef.current) {
      const audio = new Audio(url);
      audio.loop = true;
      audio.preload = "auto";
      audio.addEventListener("error", () => setKeadaan("hilang"));
      if (mulaiDetik > 0) audio.addEventListener("loadedmetadata", () => (audio.currentTime = Math.min(mulaiDetik, audio.duration || mulaiDetik)), { once: true });
      audioRef.current = audio;
    }
    void putar();
  }, [url, mulaiDetik, putar]);

  const alih = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      void putar();
    } else {
      setKeadaan("jeda");
      fade(audio, 0, 400, () => audio.pause());
    }
  }, [putar]);

  // Saat tamu pindah tab atau mengunci layar, musik dipelankan lalu dijeda, dan lanjut saat kembali.
  useEffect(() => {
    const onVisibility = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        diputarSebelumSembunyi.current = !audio.paused;
        if (!audio.paused) fade(audio, 0, 600, () => audio.pause());
      } else if (diputarSebelumSembunyi.current) {
        void putar();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);
    return () => document.removeEventListener("visibilitychange", onVisibility);
  }, [putar]);

  useEffect(
    () => () => {
      audioRef.current?.pause();
    },
    [],
  );

  return { keadaan, mulai, alih };
}

export function TombolMusik({ keadaan, onAlih }: { keadaan: Keadaan; onAlih: () => void }) {
  if (keadaan === "hilang" || keadaan === "diam") return null;
  const memutar = keadaan === "putar";
  return (
    <button
      type="button"
      onClick={onAlih}
      aria-label={memutar ? "Jeda musik" : "Putar musik"}
      aria-pressed={memutar}
      className="relative flex h-12 w-12 items-center justify-center rounded-full bg-u-utama text-white shadow-angkat transition-transform hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-u-emas focus-visible:ring-offset-2"
    >
      <span
        className={`absolute inset-1 rounded-full border-2 border-dashed border-white/40 ${memutar ? "animate-putar-lambat" : ""}`}
        aria-hidden
      />
      {memutar ? <Pause size={18} strokeWidth={2} aria-hidden /> : <Music2 size={18} strokeWidth={2} aria-hidden />}
    </button>
  );
}
