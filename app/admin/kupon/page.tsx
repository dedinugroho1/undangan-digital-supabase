import { HalamanKoleksi } from "@/components/admin/halaman-koleksi";

export const metadata = { title: "Kupon" };

export default function HalamanKuponAdmin() {
  return <HalamanKoleksi nama="kupon" judul="Kupon" label="Kupon" deskripsi="Kode potongan harga untuk promo dan kerja sama." />;
}
