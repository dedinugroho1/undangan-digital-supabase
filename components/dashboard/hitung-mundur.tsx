"use client";

import { useSyncExternalStore } from "react";

function langganan(ubah: () => void) {
  const jeda = setInterval(ubah, 30_000);
  return () => clearInterval(jeda);
}

const menitSekarang = () => Math.floor(Date.now() / 60_000);

export function HitungMundurAcara({ waktu }: { waktu: string }) {
  // Nilai waktu hanya dibaca di browser supaya tidak ada selisih antara render server dan browser.
  const menit = useSyncExternalStore(langganan, menitSekarang, () => null);
  const sisa = menit === null ? null : Math.max(0, Math.floor(new Date(waktu).getTime() / 60_000) - menit);
  const bagian = [
    { label: "Hari", nilai: sisa === null ? null : Math.floor(sisa / 1440) },
    { label: "Jam", nilai: sisa === null ? null : Math.floor((sisa % 1440) / 60) },
    { label: "Menit", nilai: sisa === null ? null : sisa % 60 },
  ];
  return (
    <div className="grid grid-cols-3 gap-2" aria-live="off">
      {bagian.map((b) => (
        <div key={b.label} className="rounded-xl bg-white/10 px-2 py-3 text-center">
          <p className="font-serif text-[30px] leading-none tabular-nums">{b.nilai ?? "--"}</p>
          <p className="mt-1 text-[11px] font-semibold tracking-wider uppercase opacity-80">{b.label}</p>
        </div>
      ))}
    </div>
  );
}
