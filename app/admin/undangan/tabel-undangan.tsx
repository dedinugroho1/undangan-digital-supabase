"use client";

import { ExternalLink } from "lucide-react";
import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { TabelData } from "@/components/admin/tabel-data";
import { Dialog } from "@/components/ui/dialog";
import { LencanaStatus } from "@/components/ui/lencana-status";
import { Tombol } from "@/components/ui/tombol";
import { ubahStatusUndangan } from "@/lib/aksi/admin";
import { LABEL_STATUS, formatTanggal, formatWaktuSingkat } from "@/lib/format";
import type { StatusUndangan } from "@/lib/types";

export type BarisUndanganAdmin = { id: string; pasangan: string; slug: string; pemilik: string; tema: string; paket: string; status: StatusUndangan; acara: string | null; dibuat: string };

const PAKET = [
  { nilai: "basic", label: "Basic" },
  { nilai: "premium", label: "Premium" },
  { nilai: "eksklusif", label: "Eksklusif" },
];

export function TabelUndangan({ baris }: { baris: BarisUndanganAdmin[] }) {
  const { proses, jalankan } = useAksiAdmin();
  const [pilih, setPilih] = useState<BarisUndanganAdmin | null>(null);

  function lanjut() {
    if (!pilih) return;
    const u = pilih;
    setPilih(null);
    const aktifkan = u.status !== "aktif";
    jalankan(u.id, () => ubahStatusUndangan(u.id, aktifkan), `/${u.slug} sekarang ${aktifkan ? "Aktif" : "Draft"}.`);
  }

  return (
    <>
      <TabelData
        label="Daftar undangan"
        baris={baris}
        idBaris={(u) => u.id}
        cari={(u) => `${u.pasangan} ${u.slug} ${u.pemilik}`}
        petunjukCari="Cari mempelai, link, atau pemilik"
        filter={[
          { kunci: "status", label: "Status", opsi: Object.entries(LABEL_STATUS).map(([nilai, label]) => ({ nilai, label })), cocok: (u, v) => u.status === v },
          { kunci: "paket", label: "Paket", opsi: PAKET, cocok: (u, v) => u.paket === v },
        ]}
        kolom={[
          {
            kunci: "pasangan",
            label: "Undangan",
            urut: (u) => u.pasangan,
            isi: (u) => (
              <div className="min-w-40">
                <p className="font-semibold">{u.pasangan}</p>
                <p className="font-mono text-xs text-teks-2">/{u.slug}</p>
              </div>
            ),
          },
          { kunci: "pemilik", label: "Pemilik", urut: (u) => u.pemilik, isi: (u) => u.pemilik },
          { kunci: "tema", label: "Tema", kelas: "whitespace-nowrap", isi: (u) => u.tema },
          { kunci: "paket", label: "Paket", isi: (u) => <span className="capitalize">{u.paket}</span> },
          { kunci: "status", label: "Status", urut: (u) => u.status, isi: (u) => <LencanaStatus status={u.status} /> },
          { kunci: "acara", label: "Akad", urut: (u) => u.acara ?? "", kelas: "whitespace-nowrap text-teks-2", isi: (u) => (u.acara ? formatTanggal(u.acara) : "Belum diisi") },
          { kunci: "dibuat", label: "Dibuat", urut: (u) => u.dibuat, kelas: "whitespace-nowrap text-teks-2", isi: (u) => formatWaktuSingkat(u.dibuat) },
        ]}
        aksi={(u) => (
          <div className="flex justify-end gap-2">
            <a
              href={`/${u.slug}`}
              target="_blank"
              rel="noreferrer"
              aria-label={`Lihat undangan /${u.slug} di tab baru`}
              className="flex h-9 w-9 items-center justify-center rounded-full border border-garis hover:border-aksen hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
            >
              <ExternalLink size={15} aria-hidden />
            </a>
            <Tombol ukuran="sm" varian={u.status === "aktif" ? "sekunder" : "primer"} disabled={proses !== null} memuat={proses === u.id} onClick={() => setPilih(u)} aria-label={`${u.status === "aktif" ? "Nonaktifkan" : "Aktifkan"} /${u.slug}`}>
              {u.status === "aktif" ? "Nonaktifkan" : "Aktifkan"}
            </Tombol>
          </div>
        )}
      />
      <Dialog
        terbuka={pilih !== null}
        onTutup={() => setPilih(null)}
        judul={pilih?.status === "aktif" ? "Nonaktifkan undangan?" : "Aktifkan undangan?"}
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setPilih(null)}>
              Batal
            </Tombol>
            <Tombol ukuran="sm" onClick={lanjut}>
              Lanjutkan
            </Tombol>
          </>
        }
      >
        {pilih?.status === "aktif"
          ? `Undangan /${pilih.slug} kembali menjadi Draft dan tamu tidak bisa membukanya.`
          : `Undangan /${pilih?.slug} diaktifkan tanpa pembayaran. Gunakan hanya untuk kasus khusus, misalnya pembayaran yang sudah dikonfirmasi manual.`}
      </Dialog>
    </>
  );
}
