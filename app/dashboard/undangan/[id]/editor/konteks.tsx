"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { simpanUndangan, type HasilSimpanEditor } from "@/lib/aksi/editor";
import type { Foto, Invitation, Paket, TrekMusik } from "@/lib/types";

export type StatusSimpan = "tersimpan" | "menunggu" | "menyimpan" | "gagal";

type Konteks = {
  u: Invitation;
  paket: Paket | null;
  semuaPaket: Paket[];
  musik: TrekMusik[];
  galeri: Foto[];
  setGaleri: (g: Foto[]) => void;
  errors: Record<string, string>;
  status: StatusSimpan;
  // Ubah satu kolom: tampil langsung, lalu disimpan otomatis setelah jeda mengetik.
  ubah: (kunci: keyof Invitation, nilai: unknown, nilaiServer?: unknown) => void;
  simpanSekarang: () => void;
  // Untuk aksi yang langsung mengembalikan undangan terbaru (unggah foto, ganti tema, ganti link).
  terapkan: (hasil: HasilSimpanEditor) => boolean;
  muatUlangPratinjau: () => void;
  versiPratinjau: number;
};

const KonteksEditor = createContext<Konteks | null>(null);

export function useEditor() {
  const k = useContext(KonteksEditor);
  if (!k) throw new Error("useEditor dipakai di luar PenyediaEditor.");
  return k;
}

const JEDA_SIMPAN_MS = 900;

type Props = { awal: Invitation; semuaPaket: Paket[]; musik: TrekMusik[]; galeri: Foto[]; children: ReactNode };

export function PenyediaEditor({ awal, semuaPaket, musik, galeri: galeriAwal, children }: Props) {
  const [u, setU] = useState(awal);
  const [galeri, setGaleri] = useState(galeriAwal);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<StatusSimpan>("tersimpan");
  const [versiPratinjau, setVersi] = useState(0);
  // Mesin autosave dibuat sekali: antrean perubahan, jeda, dan penanda sedang menyimpan.
  const [mesin] = useState(() => {
    let antrean: Record<string, unknown> = {};
    let pengatur: ReturnType<typeof setTimeout> | null = null;
    let sedang = false;

    async function simpan() {
      if (pengatur) clearTimeout(pengatur);
      if (sedang) return jadwalkan(300);
      const kiriman = antrean;
      if (Object.keys(kiriman).length === 0) return;
      antrean = {};
      sedang = true;
      setStatus("menyimpan");
      try {
        const hasil = await simpanUndangan(awal.id, kiriman);
        if (hasil.ok) {
          setStatus(Object.keys(antrean).length > 0 ? "menunggu" : "tersimpan");
          setVersi((v) => v + 1);
        } else {
          // Isian yang ditolak tidak dikirim ulang sampai diubah lagi; sisanya dicoba lagi.
          for (const [k, v] of Object.entries(kiriman)) if (!hasil.errors?.[k] && !(k in antrean)) antrean[k] = v;
          setErrors((e) => ({ ...e, ...(hasil.errors ?? {}), ...(hasil.error ? { _umum: hasil.error } : {}) }));
          setStatus("gagal");
        }
      } catch {
        antrean = { ...kiriman, ...antrean };
        setStatus("gagal");
        setErrors((e) => ({ ...e, _umum: "Koneksi terputus. Perubahan akan dicoba lagi." }));
      } finally {
        sedang = false;
      }
    }

    function jadwalkan(ms: number) {
      if (pengatur) clearTimeout(pengatur);
      pengatur = setTimeout(simpan, ms);
    }

    return {
      simpan,
      tambah(kunci: string, nilai: unknown) {
        antrean[kunci] = nilai;
        jadwalkan(JEDA_SIMPAN_MS);
      },
      menunggu: (kunci: string) => kunci in antrean,
      sibuk: () => sedang || Object.keys(antrean).length > 0,
    };
  });

  const ubah = useCallback<Konteks["ubah"]>(
    (kunci, nilai, nilaiServer) => {
      setU((p) => ({ ...p, [kunci]: nilai }));
      setErrors((e) => {
        if (!e[kunci] && !e._umum) return e;
        const sisa = { ...e };
        delete sisa[kunci];
        delete sisa._umum;
        return sisa;
      });
      setStatus("menunggu");
      mesin.tambah(kunci, nilaiServer === undefined ? nilai : nilaiServer);
    },
    [mesin],
  );

  const terapkan = useCallback((hasil: HasilSimpanEditor) => {
    if (hasil.errors) setErrors((e) => ({ ...e, ...hasil.errors }));
    if (!hasil.undangan) return false;
    const baru = hasil.undangan;
    // Kolom yang masih menunggu disimpan tetap memakai isian terbaru di layar.
    setU((p) => {
      const gabung: Record<string, unknown> = { ...baru };
      for (const k of Object.keys(p)) if (mesin.menunggu(k)) gabung[k] = p[k as keyof Invitation];
      return gabung as Invitation;
    });
    setVersi((v) => v + 1);
    return true;
  }, [mesin]);

  // Peringatkan sebelum menutup tab bila masih ada perubahan yang belum terkirim.
  useEffect(() => {
    const cegah = (e: BeforeUnloadEvent) => {
      if (mesin.sibuk()) e.preventDefault();
    };
    window.addEventListener("beforeunload", cegah);
    return () => window.removeEventListener("beforeunload", cegah);
  }, [mesin]);

  const paket = semuaPaket.find((p) => p.kode === u.paket) ?? null;

  return (
    <KonteksEditor.Provider
      value={{
        u,
        paket,
        semuaPaket,
        musik,
        galeri,
        setGaleri,
        errors,
        status,
        ubah,
        simpanSekarang: () => void mesin.simpan(),
        terapkan,
        muatUlangPratinjau: () => setVersi((v) => v + 1),
        versiPratinjau,
      }}
    >
      {children}
    </KonteksEditor.Provider>
  );
}
