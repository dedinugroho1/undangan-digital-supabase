"use client";

import { Download, Search } from "lucide-react";
import { useState } from "react";
import { Pilihan } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { unduhCsv } from "@/lib/csv";
import { formatWaktuSingkat } from "@/lib/format";
import type { Kehadiran, Rsvp } from "@/lib/types";

const LABEL: Record<Kehadiran, string> = { hadir: "Hadir", tidak_hadir: "Tidak Hadir", masih_ragu: "Masih Ragu" };
const GAYA: Record<Kehadiran, string> = {
  hadir: "bg-sukses/10 text-sukses",
  tidak_hadir: "bg-error/10 text-error",
  masih_ragu: "bg-peringatan/10 text-peringatan",
};

export function RekapRsvp({ rsvp, namaBerkas }: { rsvp: Rsvp[]; namaBerkas: string }) {
  const [filter, setFilter] = useState<Kehadiran | "semua">("semua");
  const [cari, setCari] = useState("");
  const tampil = rsvp.filter((r) => (filter === "semua" || r.kehadiran === filter) && (!cari || r.nama.toLowerCase().includes(cari.toLowerCase())));
  const hitung = (k: Kehadiran) => rsvp.filter((r) => r.kehadiran === k).length;
  const ringkasan = [
    { label: "Hadir", nilai: hitung("hadir") },
    { label: "Tidak Hadir", nilai: hitung("tidak_hadir") },
    { label: "Masih Ragu", nilai: hitung("masih_ragu") },
    { label: "Total orang hadir", nilai: rsvp.filter((r) => r.kehadiran === "hadir").reduce((n, r) => n + r.jumlah_tamu, 0) },
  ];

  function unduh() {
    const baris = [["Nama", "Kehadiran", "Jumlah", "Waktu"], ...tampil.map((r) => [r.nama, LABEL[r.kehadiran], r.jumlah_tamu, formatWaktuSingkat(r.created_at)])];
    unduhCsv(namaBerkas, baris);
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {ringkasan.map((r) => (
          <li key={r.label} className="rounded-2xl border border-garis bg-permukaan px-5 py-4">
            <p className="font-mono text-[28px] leading-none">{r.nilai}</p>
            <p className="mt-1 text-sm text-teks-2">{r.label}</p>
          </li>
        ))}
      </ul>

      <section aria-labelledby="judul-rsvp" className="rounded-2xl border border-garis bg-permukaan shadow-lembut">
        <div className="flex flex-col gap-3 border-b border-garis px-5 py-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="judul-rsvp" className="font-serif text-[22px]">
              Daftar RSVP
            </h2>
            <Tombol varian="sekunder" ukuran="sm" onClick={unduh} disabled={tampil.length === 0} ikon={<Download size={16} aria-hidden />}>
              Unduh CSV
            </Tombol>
          </div>
          <div className="grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
            <label className="relative">
              <span className="sr-only">Cari nama</span>
              <Search size={16} className="absolute top-1/2 left-3.5 -translate-y-1/2 text-teks-2" aria-hidden />
              <input
                type="search"
                value={cari}
                onChange={(e) => setCari(e.target.value)}
                placeholder="Cari nama"
                className="h-11 w-full rounded-md border border-garis bg-permukaan pr-3 pl-10 text-[15px] focus:border-aksen focus:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
              />
            </label>
            <Pilihan id="filter-kehadiran" label="Kehadiran" value={filter} onChange={(e) => setFilter(e.target.value as Kehadiran | "semua")}>
              <option value="semua">Semua</option>
              <option value="hadir">Hadir</option>
              <option value="tidak_hadir">Tidak Hadir</option>
              <option value="masih_ragu">Masih Ragu</option>
            </Pilihan>
          </div>
        </div>
        {tampil.length === 0 ? (
          <p className="px-5 py-10 text-center text-teks-2">{rsvp.length === 0 ? "Belum ada RSVP yang masuk." : "Tidak ada RSVP yang cocok."}</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[520px] text-left text-[15px]">
              <thead className="border-b border-garis text-sm text-teks-2">
                <tr>
                  <th scope="col" className="px-5 py-3 font-medium">Nama</th>
                  <th scope="col" className="px-5 py-3 font-medium">Kehadiran</th>
                  <th scope="col" className="px-5 py-3 font-medium">Jumlah</th>
                  <th scope="col" className="px-5 py-3 font-medium">Waktu</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-garis">
                {tampil.map((r) => (
                  <tr key={r.id}>
                    <td className="px-5 py-3 break-words">{r.nama}</td>
                    <td className="px-5 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${GAYA[r.kehadiran]}`}>{LABEL[r.kehadiran]}</span>
                    </td>
                    <td className="px-5 py-3 font-mono">{r.jumlah_tamu}</td>
                    <td className="px-5 py-3 font-mono text-sm text-teks-2">{formatWaktuSingkat(r.created_at)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
