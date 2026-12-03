import type { ReactNode } from "react";

export function KepalaAdmin({ judul, deskripsi, aksi }: { judul: string; deskripsi: string; aksi?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="text-[26px] leading-tight font-semibold tracking-tight lg:text-[30px]">{judul}</h1>
        <p className="mt-1 text-[15px] text-teks-2">{deskripsi}</p>
      </div>
      {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
    </div>
  );
}

export function KartuAngka({ label, nilai, catatan }: { label: string; nilai: string; catatan?: string }) {
  return (
    <div className="rounded-xl border border-garis bg-permukaan px-4 py-4 lg:px-5">
      <p className="text-[13px] font-medium text-teks-2">{label}</p>
      <p className="mt-1 font-mono text-[22px] leading-tight font-medium tabular-nums lg:text-[26px]">{nilai}</p>
      {catatan ? <p className="mt-1 text-xs text-teks-2">{catatan}</p> : null}
    </div>
  );
}

export function KotakAdmin({ judul, aksi, children, className = "" }: { judul: string; aksi?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={`rounded-xl border border-garis bg-permukaan ${className}`}>
      <div className="flex items-center justify-between gap-3 border-b border-garis px-4 py-3 lg:px-5">
        <h2 className="text-[15px] font-semibold">{judul}</h2>
        {aksi}
      </div>
      <div className="p-4 lg:p-5">{children}</div>
    </section>
  );
}

export function MemuatAdmin() {
  return (
    <div className="grid gap-3" aria-busy="true" aria-label="Memuat data">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-kontras" />
        ))}
      </div>
      <div className="h-80 animate-pulse rounded-xl bg-kontras" />
    </div>
  );
}
