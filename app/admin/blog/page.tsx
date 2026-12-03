import { HalamanSegera } from "@/components/admin/halaman-segera";

export const metadata = { title: "Blog" };

export default function HalamanBlog() {
  return (
    <HalamanSegera
      judul="Blog"
      deskripsi="Artikel inspirasi pernikahan untuk menarik pengunjung dari mesin pencari."
      rencana={["Editor artikel dengan gambar", "Kategori dan tag", "Jadwal terbit", "Pengaturan SEO per artikel"]}
    />
  );
}
