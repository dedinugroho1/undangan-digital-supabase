import Link from "next/link";
import { Logo } from "@/components/logo";
import type { Pengaturan } from "@/lib/types";

const KOLOM = [
  {
    judul: "Produk",
    tautan: [
      { href: "/tema", label: "Katalog Tema" },
      { href: "/#fitur", label: "Fitur" },
      { href: "/#harga", label: "Harga" },
      { href: "/tema/sakinah-emerald", label: "Contoh Undangan" },
    ],
  },
  {
    judul: "Bantuan",
    tautan: [
      { href: "/#faq", label: "Pertanyaan Umum" },
      { href: "/#cara-kerja", label: "Cara Membuat" },
      { href: "/masuk", label: "Masuk" },
      { href: "/daftar", label: "Daftar" },
    ],
  },
];

const KELAS_TAUTAN = "rounded-sm text-[15px] text-[#cfc6d6] transition-colors hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emas";

export function Footer({ pengaturan }: { pengaturan: Pengaturan }) {
  return (
    <footer className="bg-gelap text-[#cfc6d6]">
      <div className="mx-auto grid max-w-6xl gap-10 px-5 pt-16 pb-10 md:grid-cols-[1.4fr_1fr_1fr_1.2fr]">
        <div>
          <Logo terang />
          <p className="mt-4 max-w-[32ch] text-[15px] leading-relaxed">{pengaturan.brand.tagline}</p>
        </div>
        {KOLOM.map((k) => (
          <div key={k.judul}>
            <h2 className="label-kecil text-emas">{k.judul}</h2>
            <ul className="mt-4 flex flex-col gap-3">
              {k.tautan.map((t) => (
                <li key={t.href}>
                  <Link href={t.href} className={KELAS_TAUTAN}>
                    {t.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
        <div>
          <h2 className="label-kecil text-emas">Kontak</h2>
          <ul className="mt-4 flex flex-col gap-3">
            <li>
              <a href={`https://wa.me/${pengaturan.whatsapp_admin}`} target="_blank" rel="noopener noreferrer" className={KELAS_TAUTAN}>
                WhatsApp Admin
              </a>
            </li>
            <li>
              <a href={`mailto:${pengaturan.brand.email}`} className={KELAS_TAUTAN}>
                {pengaturan.brand.email}
              </a>
            </li>
            <li className="text-[15px]">Senin sampai Sabtu, 08.00 sampai 20.00 WIB</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm">
          <p>{pengaturan.brand.nama}. Hak cipta dilindungi.</p>
          <p>Pembayaran aman lewat Virtual Account dan QRIS</p>
        </div>
      </div>
    </footer>
  );
}
