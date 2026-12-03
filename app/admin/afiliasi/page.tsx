import { HalamanSegera } from "@/components/admin/halaman-segera";

export const metadata = { title: "Afiliasi" };

export default function HalamanAfiliasi() {
  return (
    <HalamanSegera
      judul="Afiliasi"
      deskripsi="Program komisi untuk vendor wedding organizer, MUA, dan fotografer."
      rencana={["Kode referral unik per mitra", "Komisi otomatis dari transaksi Lunas", "Laporan klik dan konversi per mitra", "Pencairan komisi bulanan"]}
    />
  );
}
