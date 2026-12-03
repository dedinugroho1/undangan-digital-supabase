"use client";

import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { Input } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { simpanPengaturan } from "@/lib/aksi/admin";
import type { StatistikLanding } from "@/lib/types";

const ISIAN: { kunci: keyof StatistikLanding; label: string; petunjuk: string }[] = [
  { kunci: "pasangan", label: "Teks jumlah pasangan", petunjuk: "Tampil di hero, contoh 1.000+" },
  { kunci: "undangan", label: "Undangan dibuat", petunjuk: "Angka bulat" },
  { kunci: "tamu", label: "Tamu diundang", petunjuk: "Angka bulat" },
  { kunci: "ucapan", label: "Ucapan terkirim", petunjuk: "Angka bulat" },
  { kunci: "rating", label: "Rating rata-rata", petunjuk: "1 sampai 5, contoh 4.9" },
];

export function FormulirStatistik({ awal }: { awal: StatistikLanding }) {
  const { proses, jalankan } = useAksiAdmin();
  const [isian, setIsian] = useState<Record<string, string>>(Object.fromEntries(ISIAN.map((i) => [i.kunci, String(awal[i.kunci])])));
  const [error, setError] = useState<string | null>(null);

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        setError(null);
        jalankan("statistik", () => simpanPengaturan("statistik_landing", isian), "Statistik disimpan.", (h) => setError(h.errors?.statistik_landing ?? null));
      }}
      className="flex flex-col gap-4"
    >
      <p className="text-sm text-teks-2">Angka promosi untuk tampilan tutorial. Ganti dengan data asli saat aplikasi dipakai sungguhan.</p>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {ISIAN.map((i) => (
          <Input
            key={i.kunci}
            id={`statistik-${i.kunci}`}
            label={i.label}
            petunjuk={i.petunjuk}
            inputMode={i.kunci === "pasangan" ? "text" : "decimal"}
            value={isian[i.kunci]}
            onChange={(e) => setIsian((s) => ({ ...s, [i.kunci]: e.target.value }))}
          />
        ))}
      </div>
      {error ? (
        <p role="alert" className="text-sm text-error">
          {error}
        </p>
      ) : null}
      <div>
        <Tombol type="submit" ukuran="sm" memuat={proses === "statistik"}>
          Simpan statistik
        </Tombol>
      </div>
    </form>
  );
}
