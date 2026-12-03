"use client";

import { ArrowDown, ArrowUp, ChevronLeft, ChevronRight, Search } from "lucide-react";
import { useMemo, useState, type ReactNode } from "react";

export type KolomTabel<T> = {
  kunci: string;
  label: string;
  isi: (baris: T) => ReactNode;
  // Nilai pengurutan; kolom tanpa urut tidak bisa diurutkan.
  urut?: (baris: T) => string | number;
  kelas?: string;
};

export type FilterTabel<T> = {
  kunci: string;
  label: string;
  opsi: { nilai: string; label: string }[];
  cocok: (baris: T, nilai: string) => boolean;
};

type Props<T> = {
  label: string;
  baris: T[];
  kolom: KolomTabel<T>[];
  idBaris: (baris: T) => string;
  cari?: (baris: T) => string;
  petunjukCari?: string;
  filter?: FilterTabel<T>[];
  perHalaman?: number;
  kosong?: string;
  aksi?: (baris: T) => ReactNode;
  tambahan?: ReactNode;
};

const KONTROL = "h-10 rounded-lg border border-garis bg-permukaan px-3 text-sm focus:border-aksen focus:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

// Tabel admin yang dipakai ulang: cari, filter, urut, dan halaman. Semua diproses di browser
// karena data per halaman admin masih dalam ratusan baris.
export function TabelData<T>({ label, baris, kolom, idBaris, cari, petunjukCari = "Cari", filter = [], perHalaman = 20, kosong = "Belum ada data.", aksi, tambahan }: Props<T>) {
  const [kata, setKata] = useState("");
  const [pilihan, setPilihan] = useState<Record<string, string>>({});
  const [urut, setUrut] = useState<{ kunci: string; naik: boolean } | null>(null);
  const [halaman, setHalaman] = useState(1);

  const hasil = useMemo(() => {
    const q = kata.trim().toLowerCase();
    let daftar = baris.filter((b) => (!q || !cari || cari(b).toLowerCase().includes(q)) && filter.every((f) => !pilihan[f.kunci] || f.cocok(b, pilihan[f.kunci])));
    const k = urut ? kolom.find((x) => x.kunci === urut.kunci) : undefined;
    if (urut && k?.urut) {
      const ambil = k.urut;
      daftar = [...daftar].sort((a, b) => {
        const x = ambil(a);
        const y = ambil(b);
        const banding = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), "id");
        return urut.naik ? banding : -banding;
      });
    }
    return daftar;
  }, [baris, kata, pilihan, urut, kolom, filter, cari]);

  const jumlahHalaman = Math.max(1, Math.ceil(hasil.length / perHalaman));
  const sekarang = Math.min(halaman, jumlahHalaman);
  const tampil = hasil.slice((sekarang - 1) * perHalaman, sekarang * perHalaman);

  function gantiUrut(kunci: string) {
    setUrut((u) => (u?.kunci === kunci ? (u.naik ? { kunci, naik: false } : null) : { kunci, naik: true }));
  }

  return (
    <section aria-label={label} className="rounded-xl border border-garis bg-permukaan">
      {cari || filter.length > 0 || tambahan ? (
        <div className="flex flex-col gap-2 border-b border-garis p-3 sm:flex-row sm:flex-wrap sm:items-center lg:px-4">
          {cari ? (
            <label className="relative flex-1 sm:min-w-56">
              <span className="sr-only">{petunjukCari}</span>
              <Search size={16} className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-teks-2" aria-hidden />
              <input
                type="search"
                value={kata}
                onChange={(e) => {
                  setKata(e.target.value);
                  setHalaman(1);
                }}
                placeholder={petunjukCari}
                className={`${KONTROL} w-full pl-9`}
              />
            </label>
          ) : null}
          <div className="grid grid-cols-2 gap-2 sm:flex">
            {filter.map((f) => (
              <label key={f.kunci}>
                <span className="sr-only">{f.label}</span>
                <select
                  value={pilihan[f.kunci] ?? ""}
                  onChange={(e) => {
                    setPilihan((p) => ({ ...p, [f.kunci]: e.target.value }));
                    setHalaman(1);
                  }}
                  className={`${KONTROL} w-full`}
                >
                  <option value="">{f.label}: Semua</option>
                  {f.opsi.map((o) => (
                    <option key={o.nilai} value={o.nilai}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
            ))}
          </div>
          {tambahan ? <div className="flex gap-2 sm:ml-auto">{tambahan}</div> : null}
        </div>
      ) : null}

      {hasil.length === 0 ? (
        <p className="px-4 py-12 text-center text-[15px] text-teks-2">{baris.length === 0 ? kosong : "Tidak ada data yang cocok dengan pencarian."}</p>
      ) : (
        <div className="relative overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-garis bg-latar/60 text-[12.5px] text-teks-2">
              <tr>
                {kolom.map((k) => (
                  <th key={k.kunci} scope="col" className={`px-3 py-2.5 font-semibold whitespace-nowrap first:pl-4 lg:px-4 ${k.kelas ?? ""}`} aria-sort={urut?.kunci === k.kunci ? (urut.naik ? "ascending" : "descending") : undefined}>
                    {k.urut ? (
                      <button type="button" onClick={() => gantiUrut(k.kunci)} className="inline-flex items-center gap-1 rounded hover:text-teks focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                        {k.label}
                        {urut?.kunci === k.kunci ? urut.naik ? <ArrowUp size={13} aria-hidden /> : <ArrowDown size={13} aria-hidden /> : null}
                      </button>
                    ) : (
                      k.label
                    )}
                  </th>
                ))}
                {aksi ? (
                  <th scope="col" className="px-3 py-2.5 lg:px-4">
                    <span className="sr-only">Aksi</span>
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody className="divide-y divide-garis">
              {tampil.map((b) => (
                <tr key={idBaris(b)} className="align-middle hover:bg-latar/50">
                  {kolom.map((k) => (
                    <td key={k.kunci} className={`px-3 py-3 first:pl-4 lg:px-4 ${k.kelas ?? ""}`}>
                      {k.isi(b)}
                    </td>
                  ))}
                  {aksi ? <td className="px-3 py-2 text-right whitespace-nowrap lg:px-4">{aksi(b)}</td> : null}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex items-center justify-between gap-3 border-t border-garis px-4 py-2.5 text-[13px] text-teks-2">
        <p aria-live="polite">
          {hasil.length === 0 ? "0 data" : `${(sekarang - 1) * perHalaman + 1} sampai ${Math.min(sekarang * perHalaman, hasil.length)} dari ${hasil.length} data`}
        </p>
        {jumlahHalaman > 1 ? (
          <div className="flex items-center gap-1">
            <button type="button" onClick={() => setHalaman(sekarang - 1)} disabled={sekarang === 1} aria-label="Halaman sebelumnya" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-kontras disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
              <ChevronLeft size={16} aria-hidden />
            </button>
            <span className="px-1 font-mono tabular-nums">
              {sekarang}/{jumlahHalaman}
            </span>
            <button type="button" onClick={() => setHalaman(sekarang + 1)} disabled={sekarang === jumlahHalaman} aria-label="Halaman berikutnya" className="flex h-9 w-9 items-center justify-center rounded-lg hover:bg-kontras disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
              <ChevronRight size={16} aria-hidden />
            </button>
          </div>
        ) : null}
      </div>
    </section>
  );
}
