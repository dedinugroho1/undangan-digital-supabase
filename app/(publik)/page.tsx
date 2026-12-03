import type { Metadata } from "next";
import Link from "next/link";
import {
  BookHeart,
  Check,
  ChevronDown,
  Gift,
  Images,
  Link2,
  ListChecks,
  MapPin,
  Music,
  Palette,
  PenLine,
  QrCode,
  Radio,
  Send,
  ShieldCheck,
  Star,
  UserPlus,
} from "lucide-react";
import { CarouselTestimoni } from "@/components/publik/carousel-testimoni";
import { HitungNaik } from "@/components/publik/hitung-naik";
import { KatalogTema } from "@/components/publik/katalog-tema";
import { MockupHp } from "@/components/publik/mockup-hp";
import { PolaGirih } from "@/components/tema/ornamen";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { TautanTombol } from "@/components/ui/tombol";
import { formatRupiah } from "@/lib/format";
import { ambilFaq, ambilKatalogTema, ambilPaket, ambilPengaturan, ambilTestimoni } from "@/lib/konten";
import type { Paket } from "@/lib/types";

export const metadata: Metadata = {
  title: { absolute: "Undangan Digital: Undangan Pernikahan Online Elegan, Mulai Rp99.000" },
  description:
    "Buat undangan pernikahan digital dengan tema Islami, floral, dan elegan. Link khusus per tamu, RSVP, amplop digital, musik, dan auto scroll. Sekali bayar, aktif selamanya.",
  alternates: { canonical: "/" },
};

const FITUR = [
  { ikon: Link2, judul: "Link khusus per tamu", isi: "Nama setiap tamu tampil di sampul undangan, terasa lebih personal." },
  { ikon: ListChecks, judul: "RSVP dan rekap", isi: "Konfirmasi kehadiran dan jumlah tamu terhitung otomatis, siap diunduh CSV." },
  { ikon: BookHeart, judul: "Buku ucapan", isi: "Doa dan ucapan tamu tampil rapi. Anda bisa menyematkan atau menyembunyikannya." },
  { ikon: Gift, judul: "Amplop digital", isi: "Rekening, e-wallet, dan alamat kado dengan tombol salin satu ketukan." },
  { ikon: Images, judul: "Galeri dan video", isi: "Galeri foto masonry dengan lightbox geser, plus video prewedding YouTube." },
  { ikon: Music, judul: "Musik dan auto scroll", isi: "Musik latar pilihan dan undangan yang bergulir sendiri seperti video." },
  { ikon: MapPin, judul: "Hitung mundur dan peta", isi: "Hitung mundur menuju hari H dan tombol Google Maps untuk setiap acara." },
  { ikon: Radio, judul: "Live streaming", isi: "Tamu yang jauh bisa ikut menyaksikan akad secara langsung.", segera: true },
  { ikon: QrCode, judul: "QR check-in tamu", isi: "Tamu menunjukkan QR di pintu masuk, kehadiran tercatat otomatis.", segera: true },
];

const LANGKAH = [
  { ikon: UserPlus, judul: "Daftar gratis", isi: "Buat akun dengan email dalam satu menit." },
  { ikon: Palette, judul: "Pilih tema", isi: "Pilih dari katalog tema dan tentukan link undangan Anda." },
  { ikon: PenLine, judul: "Isi data acara", isi: "Lengkapi mempelai, acara, galeri, dan amplop. Pratinjau langsung terlihat." },
  { ikon: Send, judul: "Bagikan", isi: "Aktifkan, lalu kirim undangan ke setiap tamu lewat WhatsApp." },
];

function JudulSection({ label, judul, isi, tengah = false }: { label: string; judul: string; isi?: string; tengah?: boolean }) {
  return (
    <div className={tengah ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <p className="label-kecil text-aksen">{label}</p>
      <h2 className="mt-3 font-serif text-[32px] leading-tight font-semibold text-balance md:text-[42px]">{judul}</h2>
      {isi ? <p className="mt-4 text-lg text-teks-2">{isi}</p> : null}
    </div>
  );
}

function KartuPaket({ paket }: { paket: Paket }) {
  const populer = paket.populer;
  return (
    <li
      className={`relative flex flex-col rounded-3xl border p-7 md:p-8 ${
        populer ? "border-aksen bg-gelap text-white shadow-angkat lg:-my-4 lg:py-12" : "border-garis bg-permukaan shadow-lembut"
      }`}
    >
      {populer ? (
        <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 rounded-full bg-emas px-4 py-1 text-xs font-bold tracking-wide whitespace-nowrap text-gelap">
          Paling Populer
        </span>
      ) : null}
      <h3 className="font-serif text-2xl font-semibold">{paket.nama}</h3>
      <p className={`mt-2 text-[15px] ${populer ? "text-[#cfc6d6]" : "text-teks-2"}`}>{paket.deskripsi}</p>
      <div className="mt-6">
        {paket.harga_coret ? (
          <p className={`text-sm line-through ${populer ? "text-[#cfc6d6]" : "text-teks-2"}`}>
            <span className="sr-only">Harga normal </span>
            {formatRupiah(paket.harga_coret)}
          </p>
        ) : null}
        <p className="flex items-baseline gap-2">
          <span className="font-serif text-[40px] leading-none font-semibold">{formatRupiah(paket.harga)}</span>
          <span className={`text-sm ${populer ? "text-[#cfc6d6]" : "text-teks-2"}`}>sekali bayar</span>
        </p>
      </div>
      <ul className="mt-7 flex flex-1 flex-col gap-3">
        {paket.fitur.map((f) => {
          const segera = /\(segera\)/i.test(f);
          return (
            <li key={f} className="flex items-start gap-3 text-[15px]">
              <Check size={18} strokeWidth={2.2} className={`mt-0.5 shrink-0 ${populer ? "text-emas" : "text-sukses"}`} aria-hidden />
              <span>
                {f.replace(/\s*\(segera\)/i, "")}
                {segera ? <LencanaSegera className="ml-2" /> : null}
              </span>
            </li>
          );
        })}
      </ul>
      <TautanTombol href={`/daftar?paket=${paket.kode}`} varian={populer ? "emas" : "sekunder"} className="mt-8 w-full">
        Pilih {paket.nama}
      </TautanTombol>
    </li>
  );
}

export default async function HalamanDepan() {
  const [katalog, paket, testimoni, faq, pengaturan] = await Promise.all([ambilKatalogTema(), ambilPaket(), ambilTestimoni(), ambilFaq(), ambilPengaturan()]);
  const statistik = pengaturan.statistik_landing;
  const hargaTermurah = paket.length ? Math.min(...paket.map((p) => p.harga)) : 99000;
  const asal = process.env.APP_URL ?? "http://localhost:3000";

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "Organization", name: pengaturan.brand.nama, url: asal, email: pengaturan.brand.email },
      { "@type": "WebSite", name: pengaturan.brand.nama, url: asal, inLanguage: "id-ID" },
      {
        "@type": "Product",
        name: "Undangan Pernikahan Digital",
        description: "Undangan pernikahan digital dengan link per tamu, RSVP, amplop digital, musik, dan auto scroll.",
        brand: { "@type": "Brand", name: pengaturan.brand.nama },
        offers: paket.map((p) => ({ "@type": "Offer", name: `Paket ${p.nama}`, price: p.harga, priceCurrency: "IDR", url: `${asal}/daftar?paket=${p.kode}` })),
      },
      {
        "@type": "FAQPage",
        mainEntity: faq.map((f) => ({ "@type": "Question", name: f.tanya, acceptedAnswer: { "@type": "Answer", text: f.jawab } })),
      },
    ],
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }} />

      {/* Hero */}
      <section className="relative -mt-16 overflow-hidden pt-16 md:-mt-[72px] md:pt-[72px]">
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,#f4e3e5,transparent_55%),radial-gradient(ellipse_at_bottom_left,#efe6d4,transparent_50%)]" aria-hidden />
        <div className="mx-auto grid max-w-6xl items-center gap-14 px-5 pt-10 pb-20 md:pt-16 lg:grid-cols-[1.15fr_1fr] lg:pb-28">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-garis bg-permukaan/80 px-4 py-1.5 text-sm font-medium text-teks-2 backdrop-blur">
              <span className="flex" aria-hidden>
                {Array.from({ length: 5 }, (_, i) => (
                  <Star key={i} size={14} className="fill-emas text-emas" />
                ))}
              </span>
              Dipercaya {statistik.pasangan} pasangan
            </p>
            <h1 className="mt-6 font-serif text-[42px] leading-[1.08] font-semibold text-balance md:text-[60px]">
              Kabarkan hari bahagia dengan undangan yang{" "}
              <span className="font-italik font-medium text-aksen italic">berkesan</span>
            </h1>
            <p className="mt-6 max-w-[52ch] text-lg leading-relaxed text-teks-2">
              Undangan pernikahan digital dengan tema elegan, link khusus untuk setiap tamu, RSVP, amplop digital, musik, dan auto scroll. Siap dibagikan hari ini.
            </p>
            <div className="mt-9 flex flex-wrap items-center gap-3">
              <TautanTombol href="/daftar" ukuran="lg">
                Buat Undangan Gratis
              </TautanTombol>
              <TautanTombol href="/tema" varian="sekunder" ukuran="lg">
                Lihat Katalog Tema
              </TautanTombol>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[15px] text-teks-2">
              <li className="flex items-center gap-2">
                <Check size={18} className="text-sukses" aria-hidden />
                Mulai {formatRupiah(hargaTermurah)}
              </li>
              <li className="flex items-center gap-2">
                <Check size={18} className="text-sukses" aria-hidden />
                Sekali bayar, aktif selamanya
              </li>
              <li className="flex items-center gap-2">
                <Check size={18} className="text-sukses" aria-hidden />
                Coba gratis sebelum bayar
              </li>
            </ul>
          </div>
          <MockupHp slug={katalog.map((t) => t.slug)} />
        </div>
      </section>

      {/* Statistik */}
      <section aria-label="Statistik" className="border-y border-garis bg-permukaan">
        <dl className="mx-auto grid max-w-6xl grid-cols-2 gap-y-8 px-5 py-10 md:grid-cols-4">
          {[
            { label: "Undangan dibuat", isi: <HitungNaik nilai={statistik.undangan} akhiran="+" /> },
            { label: "Tamu diundang", isi: <HitungNaik nilai={statistik.tamu} format="ringkas" akhiran="+" /> },
            { label: "Ucapan dan doa", isi: <HitungNaik nilai={statistik.ucapan} format="ringkas" akhiran="+" /> },
            { label: "Rating pengguna", isi: <HitungNaik nilai={statistik.rating} format="desimal" akhiran="/5" /> },
          ].map((s) => (
            <div key={s.label} className="text-center">
              <dd className="font-serif text-[34px] leading-none font-semibold text-aksen md:text-[42px]">{s.isi}</dd>
              <dt className="mt-2 text-sm text-teks-2">{s.label}</dt>
            </div>
          ))}
        </dl>
      </section>

      {/* Fitur */}
      <section id="fitur" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <JudulSection label="Fitur" judul="Semua yang dibutuhkan undangan modern" isi="Dirancang agar tamu mudah membuka di HP dan Anda mudah mengelola dari satu dashboard." tengah />
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {FITUR.map((f) => (
              <li key={f.judul} className="group rounded-2xl border border-garis bg-permukaan p-6 transition-[box-shadow,transform] duration-300 hover:-translate-y-1 hover:shadow-lembut">
                <div className="flex items-start justify-between gap-3">
                  <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-aksen-lembut text-aksen transition-colors group-hover:bg-aksen group-hover:text-white">
                    <f.ikon size={22} strokeWidth={1.75} aria-hidden />
                  </span>
                  {f.segera ? <LencanaSegera /> : null}
                </div>
                <h3 className="mt-5 text-lg font-semibold">{f.judul}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-teks-2">{f.isi}</p>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Katalog */}
      <section id="katalog" className="scroll-mt-20 bg-kontras/60">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <JudulSection label="Katalog Tema" judul="Temukan tema yang paling mewakili kalian" isi="Arahkan kursor ke kartu untuk melihat undangan bergulir." />
            <TautanTombol href="/tema" varian="sekunder">
              Lihat Semua Tema
            </TautanTombol>
          </div>
          <div className="mt-10">
            <KatalogTema tema={katalog.map(({ slug, nama, deskripsi, kategori, tier, baru }) => ({ slug, nama, deskripsi, kategori, tier, baru }))} />
          </div>
        </div>
      </section>

      {/* Cara kerja */}
      <section id="cara-kerja" className="scroll-mt-20">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <JudulSection label="Cara Kerja" judul="Empat langkah, undangan siap dibagikan" tengah />
          <ol className="relative mt-14 grid gap-8 md:grid-cols-4">
            <div className="absolute top-7 right-[12%] left-[12%] hidden border-t-2 border-dashed border-garis md:block" aria-hidden />
            {LANGKAH.map((l, i) => (
              <li key={l.judul} className="relative text-center">
                <span className="relative mx-auto flex h-14 w-14 items-center justify-center rounded-full border-4 border-latar bg-aksen text-white shadow-lembut">
                  <l.ikon size={22} strokeWidth={1.75} aria-hidden />
                </span>
                <p className="label-kecil mt-5 text-emas-gelap">Langkah {i + 1}</p>
                <h3 className="mt-2 font-serif text-xl font-semibold">{l.judul}</h3>
                <p className="mx-auto mt-2 max-w-[26ch] text-[15px] text-teks-2">{l.isi}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Harga */}
      <section id="harga" className="scroll-mt-20 bg-kontras/60">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <JudulSection label="Harga" judul="Sekali bayar, aktif selamanya" isi="Buat dan isi undangan tanpa biaya. Bayar hanya saat undangan siap dibagikan." tengah />
          <ul className="mt-16 grid items-stretch gap-8 lg:grid-cols-3 lg:gap-6">
            {paket.map((p) => (
              <KartuPaket key={p.kode} paket={p} />
            ))}
          </ul>
          <p className="mt-10 flex items-center justify-center gap-2 text-center text-sm text-teks-2">
            <ShieldCheck size={18} className="text-sukses" aria-hidden />
            Pembayaran aman lewat Virtual Account dan QRIS. Upgrade paket kapan saja dengan membayar selisihnya.
          </p>
        </div>
      </section>

      {/* Testimoni */}
      <section id="testimoni" className="scroll-mt-20 overflow-hidden">
        <div className="mx-auto max-w-6xl px-5 py-20 md:py-28">
          <JudulSection label="Testimoni" judul="Cerita dari pasangan yang sudah memakai" />
          <div className="mt-12">
            <CarouselTestimoni data={testimoni} />
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 bg-kontras/60">
        <div className="mx-auto grid max-w-6xl gap-12 px-5 py-20 md:py-28 lg:grid-cols-[1fr_1.4fr]">
          <div>
            <JudulSection label="FAQ" judul="Pertanyaan yang sering diajukan" isi="Belum menemukan jawabannya? Tanya admin lewat WhatsApp." />
            <a
              href={`https://wa.me/${pengaturan.whatsapp_admin}`}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-6 inline-flex rounded-sm font-semibold text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
            >
              Hubungi admin
            </a>
          </div>
          <div className="flex flex-col gap-3">
            {faq.map((f, i) => (
              <details key={f.id} name="faq" open={i === 0} className="group rounded-2xl border border-garis bg-permukaan open:shadow-lembut">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-2xl px-6 py-5 text-left font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen [&::-webkit-details-marker]:hidden">
                  {f.tanya}
                  <ChevronDown size={20} strokeWidth={1.75} className="shrink-0 text-aksen transition-transform duration-300 group-open:rotate-180" aria-hidden />
                </summary>
                <p className="px-6 pb-6 leading-relaxed text-teks-2">{f.jawab}</p>
              </details>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="px-5 py-20 md:py-28">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-3xl bg-[linear-gradient(135deg,#8e3b46,#5c2730)] px-6 py-16 text-center text-white md:px-16 md:py-20">
          <div className="[--u-emas:#f3d98b]">
            <PolaGirih className="absolute inset-0 opacity-[0.12]" />
          </div>
          <div className="relative">
            <p className="font-script text-4xl text-emas md:text-5xl">Siap menyebar kabar bahagia?</p>
            <h2 className="mx-auto mt-4 max-w-[22ch] font-serif text-[30px] leading-tight font-semibold md:text-[44px]">
              Buat undangan pertama Anda sekarang, gratis sampai siap dibagikan
            </h2>
            <div className="mt-9 flex flex-wrap justify-center gap-3">
              <TautanTombol href="/daftar" varian="emas" ukuran="lg">
                Buat Undangan Gratis
              </TautanTombol>
              <Link
                href="/tema/sakinah-emerald"
                className="inline-flex h-13 items-center rounded-full border border-white/40 px-7 font-semibold text-white transition-colors hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
              >
                Lihat Contoh Undangan
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
