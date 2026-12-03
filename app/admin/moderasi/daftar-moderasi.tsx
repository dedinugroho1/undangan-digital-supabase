"use client";

import { Eye, EyeOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { TabelData } from "@/components/admin/tabel-data";
import { Dialog } from "@/components/ui/dialog";
import { Tombol } from "@/components/ui/tombol";
import { moderasiUcapan } from "@/lib/aksi/admin";
import { formatWaktuSingkat } from "@/lib/format";

export type UcapanAdmin = { id: string; nama: string; pesan: string; tersembunyi: boolean; waktu: string; slug: string };

const KELAS_IKON = "flex h-9 w-9 items-center justify-center rounded-full border border-garis hover:border-aksen hover:text-aksen disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export function DaftarModerasi({ baris }: { baris: UcapanAdmin[] }) {
  const { proses, jalankan } = useAksiAdmin();
  const [hapus, setHapus] = useState<UcapanAdmin | null>(null);

  return (
    <>
      <TabelData
        label="Daftar ucapan"
        baris={baris}
        idBaris={(w) => w.id}
        cari={(w) => `${w.nama} ${w.pesan} ${w.slug}`}
        petunjukCari="Cari nama, isi ucapan, atau link"
        filter={[{ kunci: "status", label: "Status", opsi: [{ nilai: "tampil", label: "Tampil" }, { nilai: "sembunyi", label: "Disembunyikan" }], cocok: (w, v) => w.tersembunyi === (v === "sembunyi") }]}
        kolom={[
          {
            kunci: "ucapan",
            label: "Ucapan",
            isi: (w) => (
              <div className="min-w-64 max-w-xl">
                <p className="font-semibold">
                  {w.nama}
                  {w.tersembunyi ? <span className="ml-2 rounded-full bg-kontras px-2 py-0.5 text-[11px] font-semibold text-teks-2">Disembunyikan</span> : null}
                </p>
                <p className={`mt-0.5 line-clamp-3 ${w.tersembunyi ? "text-teks-2" : ""}`}>{w.pesan}</p>
              </div>
            ),
          },
          { kunci: "slug", label: "Undangan", urut: (w) => w.slug, kelas: "font-mono text-xs", isi: (w) => `/${w.slug}` },
          { kunci: "waktu", label: "Waktu", urut: (w) => w.waktu, kelas: "whitespace-nowrap text-teks-2", isi: (w) => formatWaktuSingkat(w.waktu) },
        ]}
        aksi={(w) => (
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className={KELAS_IKON}
              disabled={proses !== null}
              onClick={() => jalankan(w.id, () => moderasiUcapan(w.id, w.tersembunyi ? "tampilkan" : "sembunyikan"), w.tersembunyi ? "Ucapan ditampilkan." : "Ucapan disembunyikan.")}
              aria-label={`${w.tersembunyi ? "Tampilkan" : "Sembunyikan"} ucapan dari ${w.nama}`}
              title={w.tersembunyi ? "Tampilkan" : "Sembunyikan"}
            >
              {w.tersembunyi ? <Eye size={15} aria-hidden /> : <EyeOff size={15} aria-hidden />}
            </button>
            <button type="button" className={`${KELAS_IKON} hover:border-error hover:text-error`} disabled={proses !== null} onClick={() => setHapus(w)} aria-label={`Hapus ucapan dari ${w.nama}`} title="Hapus">
              <Trash2 size={15} aria-hidden />
            </button>
          </div>
        )}
      />
      <Dialog
        terbuka={hapus !== null}
        onTutup={() => setHapus(null)}
        judul="Hapus ucapan?"
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setHapus(null)}>
              Batal
            </Tombol>
            <Tombol
              ukuran="sm"
              onClick={() => {
                if (!hapus) return;
                const w = hapus;
                setHapus(null);
                jalankan(w.id, () => moderasiUcapan(w.id, "hapus"), "Ucapan dihapus.");
              }}
            >
              Hapus permanen
            </Tombol>
          </>
        }
      >
        Ucapan dari {hapus?.nama} dihapus permanen dan tidak bisa dikembalikan. Pilih Sembunyikan bila ingin menyimpannya.
      </Dialog>
    </>
  );
}
