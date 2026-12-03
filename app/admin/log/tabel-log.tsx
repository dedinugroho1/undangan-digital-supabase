"use client";

import { TabelData } from "@/components/admin/tabel-data";
import { formatWaktuSingkat } from "@/lib/format";

export type BarisLog = { id: string; aksi: string; target: string; detail: string; admin: string; waktu: string };

const LABEL_AKSI: Record<string, string> = {
  aktifkan_undangan: "Mengaktifkan undangan",
  nonaktifkan_undangan: "Menonaktifkan undangan",
  blokir_pengguna: "Memblokir pengguna",
  buka_blokir_pengguna: "Membuka blokir pengguna",
  reset_password: "Reset password",
  jadikan_admin: "Menjadikan admin",
  cabut_admin: "Mencabut admin",
  sembunyikan_ucapan: "Menyembunyikan ucapan",
  tampilkan_ucapan: "Menampilkan ucapan",
  hapus_ucapan: "Menghapus ucapan",
  konfirmasi_manual: "Konfirmasi bayar manual",
  tandai_refund: "Menandai refund",
  ubah_pengaturan: "Mengubah pengaturan",
};

// Aksi katalog berpola tambah_/ubah_/hapus_ diikuti nama data, misalnya tambah_kupon.
function labelAksi(aksi: string) {
  if (LABEL_AKSI[aksi]) return LABEL_AKSI[aksi];
  const [kerja, ...data] = aksi.split("_");
  const kata = { tambah: "Menambah", ubah: "Mengubah", hapus: "Menghapus" }[kerja];
  return kata ? `${kata} ${data.join(" ")}` : aksi;
}

const GRUP = [
  { nilai: "undangan", label: "Undangan" },
  { nilai: "pengguna", label: "Pengguna" },
  { nilai: "transaksi", label: "Transaksi" },
  { nilai: "konten", label: "Katalog dan konten" },
];

function grup(aksi: string) {
  if (aksi.endsWith("undangan")) return "undangan";
  if (/pengguna|password|admin/.test(aksi)) return "pengguna";
  if (/manual|refund/.test(aksi)) return "transaksi";
  return "konten";
}

export function TabelLog({ baris }: { baris: BarisLog[] }) {
  return (
    <TabelData
      label="Log aktivitas admin"
      baris={baris}
      idBaris={(l) => l.id}
      cari={(l) => `${l.admin} ${labelAksi(l.aksi)} ${l.target} ${l.detail}`}
      petunjukCari="Cari admin, aksi, atau target"
      filter={[{ kunci: "grup", label: "Jenis", opsi: GRUP, cocok: (l, v) => grup(l.aksi) === v }]}
      perHalaman={30}
      kosong="Belum ada aktivitas admin."
      kolom={[
        { kunci: "waktu", label: "Waktu", urut: (l) => l.waktu, kelas: "whitespace-nowrap text-teks-2", isi: (l) => formatWaktuSingkat(l.waktu) },
        { kunci: "admin", label: "Admin", urut: (l) => l.admin, kelas: "whitespace-nowrap font-semibold", isi: (l) => l.admin },
        { kunci: "aksi", label: "Aksi", urut: (l) => l.aksi, kelas: "whitespace-nowrap", isi: (l) => labelAksi(l.aksi) },
        { kunci: "target", label: "Target", isi: (l) => <span className="font-mono text-xs break-all">{l.target}</span> },
        { kunci: "detail", label: "Detail", isi: (l) => <span className="line-clamp-2 min-w-40 text-teks-2">{l.detail || "Tidak ada"}</span> },
      ]}
    />
  );
}
