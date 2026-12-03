import { HalamanKoleksi } from "@/components/admin/halaman-koleksi";

export const metadata = { title: "Library Musik" };

export default function HalamanMusikAdmin() {
  return (
    <HalamanKoleksi
      nama="musik"
      judul="Library Musik"
      label="Musik"
      deskripsi="Daftar lagu yang bisa dipilih pengantin."
      catatan="Berkas MP3 diletakkan di folder public/music dengan nama yang sama seperti kolom Nama berkas. Pakai lagu bebas lisensi, misalnya dari Pixabay Music."
    />
  );
}
