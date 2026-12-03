"use client";

import { KeyRound, LogIn } from "lucide-react";
import { useState } from "react";
import { useAksiAdmin } from "@/components/admin/pakai-aksi";
import { TabelData } from "@/components/admin/tabel-data";
import { Dialog } from "@/components/ui/dialog";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { TombolSalin } from "@/components/ui/tombol-salin";
import { Tombol } from "@/components/ui/tombol";
import { blokirPengguna, resetPassword } from "@/lib/aksi/admin";
import type { BarisPengguna } from "@/lib/admin/data";
import { formatWaktuSingkat } from "@/lib/format";

export function TabelPengguna({ baris, saya }: { baris: BarisPengguna[]; saya: string }) {
  const { proses, jalankan } = useAksiAdmin();
  const [konfirmasi, setKonfirmasi] = useState<{ jenis: "blokir" | "reset"; p: BarisPengguna } | null>(null);
  const [sandi, setSandi] = useState<{ nama: string; sandi: string } | null>(null);

  function lanjut() {
    if (!konfirmasi) return;
    const { jenis, p } = konfirmasi;
    setKonfirmasi(null);
    if (jenis === "blokir") jalankan(p.id, () => blokirPengguna(p.id, !p.diblokir), p.diblokir ? `Blokir ${p.nama} dibuka.` : `${p.nama} diblokir.`);
    else jalankan(p.id, () => resetPassword(p.id), "Password sementara dibuat.", (h) => h.sandi && setSandi({ nama: p.nama, sandi: h.sandi }));
  }

  return (
    <>
      <TabelData
        label="Daftar pengguna"
        baris={baris}
        idBaris={(p) => p.id}
        cari={(p) => `${p.nama} ${p.email}`}
        petunjukCari="Cari nama atau email"
        filter={[
          { kunci: "peran", label: "Peran", opsi: [{ nilai: "pengantin", label: "Pengantin" }, { nilai: "admin", label: "Admin" }], cocok: (p, v) => p.peran === v },
          { kunci: "status", label: "Status", opsi: [{ nilai: "aktif", label: "Aktif" }, { nilai: "diblokir", label: "Diblokir" }], cocok: (p, v) => p.diblokir === (v === "diblokir") },
        ]}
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
          { kunci: "peran", label: "Peran", isi: (p) => (p.peran === "admin" ? "Admin" : "Pengantin") },
          { kunci: "undangan", label: "Undangan", urut: (p) => p.undangan, isi: (p) => <span className="font-mono tabular-nums">{p.undangan}</span> },
          {
            kunci: "status",
            label: "Status",
            isi: (p) =>
              p.diblokir ? (
                <span className="rounded-full border border-error/30 bg-error/5 px-2.5 py-0.5 text-xs font-semibold text-error">Diblokir</span>
              ) : (
                <span className="rounded-full border border-sukses/30 bg-sukses/5 px-2.5 py-0.5 text-xs font-semibold text-sukses">Aktif</span>
              ),
          },
          {
            kunci: "masuk",
            label: "Terakhir masuk",
            urut: (p) => p.terakhirMasuk ?? "",
            kelas: "whitespace-nowrap",
            isi: (p) => (
              <>
                <p>{p.terakhirMasuk ? formatWaktuSingkat(p.terakhirMasuk) : "Belum pernah"}</p>
                <p className="text-xs text-teks-2">Daftar {formatWaktuSingkat(p.terdaftar)}</p>
              </>
            ),
          },
        ]}
        aksi={(p) =>
          p.id === saya ? (
            <span className="text-xs text-teks-2">Akun Anda</span>
          ) : (
            <div className="flex justify-end gap-2">
              <Tombol ukuran="sm" varian="sekunder" disabled={proses !== null} memuat={proses === p.id} onClick={() => setKonfirmasi({ jenis: "reset", p })} aria-label={`Reset password ${p.nama}`} ikon={<KeyRound size={14} aria-hidden />}>
                Reset
              </Tombol>
              <Tombol ukuran="sm" varian={p.diblokir ? "sekunder" : "primer"} disabled={proses !== null} onClick={() => setKonfirmasi({ jenis: "blokir", p })} aria-label={`${p.diblokir ? "Buka blokir" : "Blokir"} ${p.nama}`}>
                {p.diblokir ? "Buka blokir" : "Blokir"}
              </Tombol>
              <Tombol ukuran="sm" varian="sekunder" disabled aria-label={`Masuk sebagai ${p.nama}, segera hadir`} title="Masuk sebagai pengguna ini" className="px-3">
                <LogIn size={14} aria-hidden />
                <LencanaSegera />
              </Tombol>
            </div>
          )
        }
      />

      <Dialog
        terbuka={konfirmasi !== null}
        onTutup={() => setKonfirmasi(null)}
        judul={konfirmasi?.jenis === "reset" ? "Reset password?" : konfirmasi?.p.diblokir ? "Buka blokir?" : "Blokir pengguna?"}
        aksi={
          <>
            <Tombol varian="sekunder" ukuran="sm" onClick={() => setKonfirmasi(null)}>
              Batal
            </Tombol>
            <Tombol ukuran="sm" onClick={lanjut}>
              Lanjutkan
            </Tombol>
          </>
        }
      >
        {konfirmasi?.jenis === "reset"
          ? `Password ${konfirmasi.p.nama} diganti dengan password sementara. Password lama tidak bisa dipakai lagi.`
          : konfirmasi?.p.diblokir
            ? `${konfirmasi.p.nama} bisa masuk kembali setelah blokir dibuka.`
            : `${konfirmasi?.p.nama} tidak bisa masuk ke akunnya. Undangan yang sudah aktif tetap bisa dibuka tamu.`}
      </Dialog>

      <Dialog
        terbuka={sandi !== null}
        onTutup={() => setSandi(null)}
        judul="Password sementara"
        aksi={
          <Tombol ukuran="sm" onClick={() => setSandi(null)}>
            Selesai
          </Tombol>
        }
      >
        <p>Kirim password ini ke {sandi?.nama}. Password hanya ditampilkan sekali, minta pengguna menggantinya di menu Akun.</p>
        <div className="mt-3 flex items-center justify-between gap-3 rounded-lg border border-garis bg-latar px-3 py-2">
          <code className="font-mono text-base text-teks">{sandi?.sandi}</code>
          {sandi ? <TombolSalin teks={sandi.sandi} label="Salin" labelAria="Salin password sementara" /> : null}
        </div>
      </Dialog>
    </>
  );
}
