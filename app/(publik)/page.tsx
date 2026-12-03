import type { Metadata } from "next";
import Link from "next/link";
import { BookHeart, CalendarClock, Gift, Images, Link2, ListChecks, MapPin, Music } from "lucide-react";
import { ContohSampulTema } from "@/components/contoh-sampul-tema";
import { TautanTombol } from "@/components/ui/tombol";
import { LABEL_TEMA } from "@/lib/format";
import type { Tema } from "@/lib/types";

export const metadata: Metadata = {
  title: "Undangan Digital: Undangan Pernikahan Online Rp99.000 Sekali Bayar",
  description: "Buat undangan pernikahan digital dengan dua tema, RSVP, dan galeri foto. Harga Rp99.000 sekali bayar.",
};

const LANGKAH = [
  { judul: "Pilih tema", isi: "Pilih Editorial Cream atau Classic Olive, lalu tentukan link undangan Anda sendiri." },
  { judul: "Isi data acara", isi: "Isi nama mempelai, orang tua, waktu Akad dan Resepsi, lokasi Google Maps, dan rekening amplop." },
  { judul: "Bagikan ke tamu", isi: "Tempel daftar nama tamu, lalu salin link atau pesan WhatsApp yang sudah menyebut nama masing-masing." },
];

const FITUR = [
  { ikon: Link2, judul: "Link per tamu", isi: "Sampul undangan menyebut nama setiap tamu yang Anda undang." },
  { ikon: ListChecks, judul: "RSVP dan rekap", isi: "Tamu memilih Hadir, Tidak Hadir, atau Masih Ragu. Jumlah tamu terhitung otomatis." },
  { ikon: BookHeart, judul: "Buku ucapan", isi: "Ucapan terbaru tampil di atas. Ucapan yang tidak pantas bisa Anda hapus." },
  { ikon: CalendarClock, judul: "Hitung mundur", isi: "Tamu melihat sisa hari menuju Akad dan bisa menyimpan acara ke kalender." },
  { ikon: MapPin, judul: "Lokasi Google Maps", isi: "Tombol peta untuk Akad dan Resepsi, langsung terbuka di aplikasi Maps." },
  { ikon: Images, judul: "Galeri foto", isi: "Unggah hingga 6 foto. Tamu bisa memperbesar foto dengan satu ketukan." },
  { ikon: Gift, judul: "Amplop digital", isi: "Nomor rekening dengan tombol Salin Nomor untuk tamu yang ingin memberi tanda kasih." },
  { ikon: Music, judul: "Musik latar", isi: "Musik bebas hak cipta mulai berputar saat tamu membuka undangan." },
];

const TEMA: { tema: Tema; isi: string }[] = [
  { tema: "editorial-cream", isi: "Latar krem, garis halus, dan aksen hijau sage. Tenang seperti kartu cetak." },
  { tema: "classic-olive", isi: "Hijau zaitun dengan aksen emas tua. Klasik dan hangat." },
];

export default function HalamanDepan() {
  return (
    <>
      <section className="mx-auto max-w-6xl px-5 pt-16 pb-20 md:pt-24">
        <div className="max-w-[44rem]">
          <h1 className="font-serif text-[40px] leading-[1.15] font-medium md:text-[44px]">Undangan pernikahan digital yang siap dibagikan hari ini</h1>
          <p className="mt-5 max-w-[56ch] text-lg text-teks-2">Pilih tema, isi data acara, lalu bagikan link undangan untuk setiap tamu.</p>
          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
            <TautanTombol href="/daftar">Buat Undangan</TautanTombol>
            <p className="font-mono text-[15px] text-teks">Rp99.000 sekali bayar, aktif selamanya</p>
          </div>
        </div>
      </section>

      <section className="border-t border-garis bg-kontras/50">
        <div className="mx-auto grid max-w-6xl gap-8 px-5 py-16 md:grid-cols-3">
          {LANGKAH.map((l, i) => (
            <div key={l.judul}>
              <p className="font-mono text-sm text-aksen">Langkah {i + 1}</p>
              <h2 className="mt-2 font-serif text-2xl font-medium">{l.judul}</h2>
              <p className="mt-2 text-teks-2">{l.isi}</p>
            </div>
          ))}
        </div>
      </section>

      <section id="katalog" className="scroll-mt-6 border-t border-garis">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-serif text-[32px] font-medium">Katalog Tema</h2>
          <p className="mt-2 text-teks-2">Dua tema yang bisa Anda lihat contohnya sebelum mendaftar.</p>
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            {TEMA.map((t) => (
              <article key={t.tema} className="overflow-hidden rounded-md border border-garis bg-permukaan">
                <ContohSampulTema tema={t.tema} />
                <div className="border-t border-garis px-6 py-5">
                  <h3 className="font-serif text-2xl font-medium">{LABEL_TEMA[t.tema]}</h3>
                  <p className="mt-1 text-[15px] text-teks-2">{t.isi}</p>
                  <div className="mt-5 flex flex-wrap gap-3">
                    <TautanTombol href={`/tema/${t.tema}`} varian="sekunder" ukuran="sm">
                      Lihat Contoh
                    </TautanTombol>
                    <TautanTombol href={`/daftar?tema=${t.tema}`} ukuran="sm">
                      Pakai Tema Ini
                    </TautanTombol>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-garis bg-kontras/50">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <h2 className="font-serif text-[32px] font-medium">Isi setiap undangan</h2>
          <div className="mt-10 grid gap-x-8 gap-y-8 sm:grid-cols-2 lg:grid-cols-4">
            {FITUR.map((f) => (
              <div key={f.judul}>
                <f.ikon size={20} strokeWidth={1.5} className="text-aksen" aria-hidden />
                <h3 className="mt-3 font-medium">{f.judul}</h3>
                <p className="mt-1 text-[15px] text-teks-2">{f.isi}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="border-t border-garis">
        <div className="mx-auto max-w-6xl px-5 py-20">
          <div className="max-w-xl rounded-md border border-garis bg-permukaan px-8 py-10">
            <h2 className="font-serif text-[32px] font-medium">Harga</h2>
            <p className="mt-3 font-mono text-base">Rp99.000 sekali bayar, aktif selamanya</p>
            <p className="mt-3 text-teks-2">
              Satu kali bayar untuk satu undangan. Buat dan isi undangan tanpa biaya, lalu bayar lewat Virtual Account atau QRIS saat undangan siap dibagikan.
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-5">
              <TautanTombol href="/daftar">Buat Undangan</TautanTombol>
              <Link href="/masuk" className="rounded-sm text-[15px] text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
                Sudah punya akun? Masuk
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
