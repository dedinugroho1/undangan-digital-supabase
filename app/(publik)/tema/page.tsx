import type { Metadata } from "next";
import { KatalogTema } from "@/components/publik/katalog-tema";
import { ambilKatalogTema } from "@/lib/konten";

export const metadata: Metadata = {
  title: "Katalog Tema Undangan Pernikahan Digital",
  description: "Pilih tema undangan pernikahan digital: Islami, floral, elegan, dan minimalis. Lihat demo lengkap dengan musik dan auto scroll sebelum memesan.",
  alternates: { canonical: "/tema" },
};

export default async function HalamanKatalog() {
  const katalog = await ambilKatalogTema();
  return (
    <div className="mx-auto max-w-6xl px-5 pt-10 pb-24 md:pt-16">
      <p className="label-kecil text-aksen">Katalog Tema</p>
      <h1 className="mt-3 font-serif text-[38px] leading-tight font-semibold md:text-[52px]">Pilih tema undangan Anda</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-teks-2">
        Setiap tema bisa dicoba gratis. Buka demo untuk melihat undangan lengkap dengan musik dan auto scroll, lalu pakai tema yang paling Anda suka.
      </p>
      <section aria-labelledby="judul-daftar-tema" className="mt-10">
        <h2 id="judul-daftar-tema" className="sr-only">
          Daftar tema
        </h2>
        <KatalogTema tema={katalog.map(({ slug, nama, deskripsi, kategori, tier, baru }) => ({ slug, nama, deskripsi, kategori, tier, baru }))} />
      </section>
    </div>
  );
}
