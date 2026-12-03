import { HalamanKoleksi } from "@/components/admin/halaman-koleksi";

export const metadata = { title: "Paket" };

export default function HalamanPaketAdmin() {
  return (
    <HalamanKoleksi
      nama="paket"
      judul="Paket"
      label="Paket"
      deskripsi="Harga dan fitur tiga paket undangan."
      catatan="Perubahan harga berlaku untuk tagihan baru. Tagihan yang sudah dibuat tetap memakai harga lama."
    />
  );
}
