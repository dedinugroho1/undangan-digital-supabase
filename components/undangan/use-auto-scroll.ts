"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { KecepatanGulir } from "@/lib/types";

export const KECEPATAN_PX: Record<KecepatanGulir, number> = { pelan: 25, normal: 40, cepat: 70 };
export const LABEL_KECEPATAN: Record<KecepatanGulir, string> = { pelan: "Pelan", normal: "Normal", cepat: "Cepat" };
const KUNCI_SIMPAN = "undangan:kecepatan-gulir";

type Opsi = {
  speed: KecepatanGulir;
  pauseOnInteract?: boolean;
  resumeDelay?: number;
};

// Keadaan: "mati" belum pernah dimulai atau dijeda manual (permanen sampai tamu menekan putar lagi),
// "jalan" sedang bergulir, "tunda" berhenti sementara karena tamu berinteraksi lalu lanjut sendiri.
export type KeadaanGulir = "mati" | "jalan" | "tunda";

function jedaPintar(): boolean {
  // Jangan bergulir saat tamu mengetik, membuka lightbox, atau dialog apa pun.
  const aktif = document.activeElement;
  if (aktif instanceof HTMLInputElement || aktif instanceof HTMLTextAreaElement || aktif instanceof HTMLSelectElement) return true;
  return document.querySelector("dialog[open]") !== null;
}

export function useAutoScroll({ speed, pauseOnInteract = true, resumeDelay = 3000 }: Opsi) {
  const [keadaan, setKeadaan] = useState<KeadaanGulir>("mati");
  const [kecepatan, setKecepatanState] = useState<KecepatanGulir>(speed);
  const keadaanRef = useRef<KeadaanGulir>("mati");
  const kecepatanRef = useRef(kecepatan);
  const timerLanjut = useRef<number | null>(null);

  const ubahKeadaan = useCallback((baru: KeadaanGulir) => {
    keadaanRef.current = baru;
    setKeadaan(baru);
  }, []);


  const setKecepatan = useCallback((k: KecepatanGulir) => {
    kecepatanRef.current = k;
    setKecepatanState(k);
    window.localStorage.setItem(KUNCI_SIMPAN, k);
  }, []);

  // Satu loop requestAnimationFrame. Sisa piksel pecahan dikumpulkan agar gerak tetap halus di kecepatan rendah.
  useEffect(() => {
    if (keadaan !== "jalan") return;
    let bingkai = 0;
    let sebelumnya = performance.now();
    let sisa = 0;
    const langkah = (sekarang: number) => {
      const dt = Math.min(64, sekarang - sebelumnya);
      sebelumnya = sekarang;
      if (!jedaPintar()) {
        sisa += (KECEPATAN_PX[kecepatanRef.current] * dt) / 1000;
        const geser = Math.floor(sisa);
        if (geser >= 1) {
          sisa -= geser;
          window.scrollBy(0, geser);
        }
        const dasar = document.documentElement.scrollHeight - window.innerHeight - 2;
        if (window.scrollY >= dasar) {
          ubahKeadaan("mati");
          return;
        }
      }
      bingkai = requestAnimationFrame(langkah);
    };
    bingkai = requestAnimationFrame(langkah);
    return () => cancelAnimationFrame(bingkai);
  }, [keadaan, ubahKeadaan]);

  const tunda = useCallback(() => {
    if (keadaanRef.current === "mati") return;
    ubahKeadaan("tunda");
    if (timerLanjut.current) window.clearTimeout(timerLanjut.current);
    timerLanjut.current = window.setTimeout(() => {
      if (keadaanRef.current === "tunda") ubahKeadaan("jalan");
    }, resumeDelay);
  }, [resumeDelay, ubahKeadaan]);

  // Sentuhan, roda mouse, dan tombol navigasi keyboard menunda gulir; lanjut sendiri setelah resumeDelay.
  useEffect(() => {
    if (!pauseOnInteract) return;
    const tombolGulir = new Set(["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "]);
    const onKey = (e: KeyboardEvent) => {
      if (tombolGulir.has(e.key)) tunda();
    };
    window.addEventListener("touchstart", tunda, { passive: true });
    window.addEventListener("wheel", tunda, { passive: true });
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("touchstart", tunda);
      window.removeEventListener("wheel", tunda);
      window.removeEventListener("keydown", onKey);
    };
  }, [pauseOnInteract, tunda]);

  useEffect(
    () => () => {
      if (timerLanjut.current) window.clearTimeout(timerLanjut.current);
    },
    [],
  );

  // Kecepatan pilihan tamu disimpan di perangkatnya dan menimpa pengaturan undangan saat gulir dimulai.
  const mulai = useCallback(() => {
    const tersimpan = window.localStorage.getItem(KUNCI_SIMPAN);
    if (tersimpan === "pelan" || tersimpan === "normal" || tersimpan === "cepat") {
      kecepatanRef.current = tersimpan;
      setKecepatanState(tersimpan);
    }
    ubahKeadaan("jalan");
  }, [ubahKeadaan]);
  const jeda = useCallback(() => {
    if (timerLanjut.current) window.clearTimeout(timerLanjut.current);
    ubahKeadaan("mati");
  }, [ubahKeadaan]);
  const alih = useCallback(() => (keadaanRef.current === "mati" ? mulai() : jeda()), [mulai, jeda]);

  return { keadaan, berjalan: keadaan !== "mati", kecepatan, setKecepatan, mulai, jeda, alih, tunda };
}
