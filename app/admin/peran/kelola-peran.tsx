"use client";

import { ShieldCheck } from "lucide-react";
import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { TabelData } from "@/components/admin/tabel-data";
import { Dialog } from "@/components/ui/dialog";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { Tombol } from "@/components/ui/tombol";
import { ubahPeran } from "@/lib/aksi/admin";
import type { BarisPengguna } from "@/lib/admin/data";

const PERAN_RINCI = [
  { nama: "Admin", isi: "Akses penuh ke semua menu panel admin.", segera: false },
  { nama: "Keuangan", isi: "Hanya transaksi, laporan, dan kupon.", segera: true },
  { nama: "Moderator", isi: "Hanya moderasi ucapan dan undangan.", segera: true },
];

export function KelolaPeran({ baris, saya }: { baris: BarisPengguna[]; saya: string }) {
  const { proses, jalankan } = useAksiAdmin();
  const [pilih, setPilih] = useState<BarisPengguna | null>(null);
  const admin = baris.filter((p) => p.peran === "admin");

  function lanjut() {
    if (!pilih) return;
    const p = pilih;
    setPilih(null);
    const jadi = p.peran === "admin" ? "pengantin" : "admin";
    jalankan(p.id, () => ubahPeran(p.id, jadi), jadi === "admin" ? `${p.nama} sekarang Admin.` : `Akses admin ${p.nama} dicabut.`);
  }

  return (
    <div className="flex flex-col gap-5">
      <ul className="grid gap-3 sm:grid-cols-3">
        {PERAN_RINCI.map((r) => (
          <li key={r.nama} className="rounded-xl border border-garis bg-permukaan p-4">
            <div className="flex items-center gap-2">
              <ShieldCheck size={18} className="text-aksen" aria-hidden />
              <p className="font-semibold">{r.nama}</p>
              {r.segera ? <LencanaSegera /> : <span className="ml-auto font-mono text-sm text-teks-2">{admin.length} akun</span>}
            </div>
            <p className="mt-1.5 text-sm text-teks-2">{r.isi}</p>
          </li>
        ))}
      </ul>

      <TabelData
        label="Peran pengguna"
        baris={baris}
        idBaris={(p) => p.id}
        cari={(p) => `${p.nama} ${p.email}`}
        petunjukCari="Cari nama atau email"
        filter={[{ kunci: "peran", label: "Peran", opsi: [{ nilai: "admin", label: "Admin" }, { nilai: "pengantin", label: "Pengantin" }], cocok: (p, v) => p.peran === v }]}
        kolom={[
          {
            kunci: "nama",
            label: "Pengguna",
            urut: (p) => p.nama,
            isi: (p) => (
              <div className="min-w-44">
                <p className="font-semibold">{p.nama}</p>
                <p className="text-xs text-teks-2">{p.email}</p>
              </div>
            ),
          },
          {
            kunci: "peran",
            label: "Peran",
            urut: (p) => p.peran,
            isi: (p) => (p.peran === "admin" ? <span className="rounded-full bg-aksen px-2.5 py-0.5 text-xs font-semibold text-white">Admin</span> : <span className="text-teks-2">Pengantin</span>),
          },
        ]}
        aksi={(p) =>
          p.id === saya ? (
            <span className="text-xs text-teks-2">Akun Anda</span>
          ) : (
            <Tombol ukuran="sm" varian={p.peran === "admin" ? "sekunder" : "primer"} disabled={proses !== null} memuat={proses === p.id} onClick={() => setPilih(p)}>
              {p.peran === "admin" ? "Cabut admin" : "Jadikan admin"}
            </Tombol>
          )
        }
      />

      <Dialog
        terbuka={pilih !== null}
        onTutup={() => setPilih(null)}
        judul={pilih?.peran === "admin" ? "Cabut akses admin?" : "Jadikan admin?"}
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
        {pilih?.peran === "admin"
          ? `${pilih.nama} tidak bisa lagi membuka panel admin.`
          : `${pilih?.nama} akan bisa melihat semua data pengguna, transaksi, dan mengubah katalog.`}
      </Dialog>
    </div>
  );
}
