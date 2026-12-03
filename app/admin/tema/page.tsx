import { HalamanKoleksi } from "@/components/admin/halaman-koleksi";

export const metadata = { title: "Tema" };

export default function HalamanTemaAdmin() {
  return (
    <HalamanKoleksi
      nama="tema"
      judul="Tema"
      label="Tema"
      deskripsi="Nama, kategori, tier, dan urutan tema di katalog."
      catatan="Tampilan tema ditulis di kode (lib/tema/registry.ts). Di sini Anda mengatur info katalognya dan menyembunyikan tema lewat Aktif."
    />
  );
}
