import { Suspense, type ReactNode } from "react";
import { ambilKoleksi } from "@/lib/admin/data";
import type { NamaKoleksi } from "@/lib/admin/koleksi";
import { EditorKoleksi } from "./editor-koleksi";
import { KepalaAdmin, MemuatAdmin } from "./kepala";

export function HalamanKoleksi({ nama, judul, deskripsi, label, catatan }: { nama: NamaKoleksi; judul: string; deskripsi: string; label: string; catatan?: ReactNode }) {
  return (
    <>
      <KepalaAdmin judul={judul} deskripsi={deskripsi} />
      {catatan ? <div className="mb-4 rounded-xl border border-garis bg-permukaan px-4 py-3 text-sm text-teks-2">{catatan}</div> : null}
      <Suspense fallback={<MemuatAdmin />}>
        <DataKoleksi nama={nama} label={label} />
      </Suspense>
    </>
  );
}

export async function DataKoleksi({ nama, label }: { nama: NamaKoleksi; label: string }) {
  return <EditorKoleksi nama={nama} label={label} baris={await ambilKoleksi(nama)} />;
}
