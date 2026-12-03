"use client";

import { TabelData } from "@/components/admin/tabel-data";

export type RekapUndangan = { id: string; pasangan: string; slug: string; tamu: number; dikirim: number; dibuka: number; hadir: number; tidakHadir: number; ragu: number; orang: number; ucapan: number };

const angka = (n: number) => <span className="font-mono tabular-nums">{n.toLocaleString("id-ID")}</span>;

export function TabelRekapTamu({ baris }: { baris: RekapUndangan[] }) {
  return (
    <TabelData
      label="Rekap tamu per undangan"
      baris={baris}
      idBaris={(r) => r.id}
      cari={(r) => `${r.pasangan} ${r.slug}`}
      petunjukCari="Cari mempelai atau link"
      filter={[{ kunci: "rsvp", label: "RSVP", opsi: [{ nilai: "ada", label: "Sudah ada RSVP" }, { nilai: "belum", label: "Belum ada RSVP" }], cocok: (r, v) => (r.hadir + r.tidakHadir + r.ragu > 0) === (v === "ada") }]}
      kolom={[
        {
          kunci: "pasangan",
          label: "Undangan",
          urut: (r) => r.pasangan,
          isi: (r) => (
            <div className="min-w-40">
              <p className="font-semibold">{r.pasangan}</p>
              <p className="font-mono text-xs text-teks-2">/{r.slug}</p>
            </div>
          ),
        },
        { kunci: "tamu", label: "Tamu", urut: (r) => r.tamu, isi: (r) => angka(r.tamu) },
        { kunci: "dikirim", label: "Terkirim", urut: (r) => r.dikirim, isi: (r) => angka(r.dikirim) },
        { kunci: "dibuka", label: "Dibuka", urut: (r) => r.dibuka, isi: (r) => angka(r.dibuka) },
        { kunci: "hadir", label: "Hadir", urut: (r) => r.hadir, isi: (r) => angka(r.hadir) },
        { kunci: "tidak", label: "Tidak hadir", urut: (r) => r.tidakHadir, isi: (r) => angka(r.tidakHadir) },
        { kunci: "ragu", label: "Ragu", urut: (r) => r.ragu, isi: (r) => angka(r.ragu) },
        { kunci: "orang", label: "Orang hadir", urut: (r) => r.orang, isi: (r) => angka(r.orang) },
        { kunci: "ucapan", label: "Ucapan", urut: (r) => r.ucapan, isi: (r) => angka(r.ucapan) },
      ]}
    />
  );
}
