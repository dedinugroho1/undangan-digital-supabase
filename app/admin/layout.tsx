import type { Metadata } from "next";
import { Suspense } from "react";
import { InfoPengguna, InfoPenggunaMemuat } from "@/components/tata-letak/info-pengguna";
import { Panel, type GrupMenu } from "@/components/tata-letak/panel";
import { inter } from "@/lib/tema/font";

export const metadata: Metadata = {
  title: "Admin",
  robots: { index: false, follow: false },
};

const MENU: GrupMenu[] = [
  { item: [{ href: "/admin", label: "Dashboard", ikon: "dashboard", tepat: true }] },
  {
    judul: "Operasional",
    item: [
      { href: "/admin/pengguna", label: "Pengguna", ikon: "pengguna" },
      { href: "/admin/undangan", label: "Undangan", ikon: "undangan" },
      { href: "/admin/tamu", label: "Tamu dan RSVP", ikon: "rsvp" },
      { href: "/admin/moderasi", label: "Moderasi Ucapan", ikon: "moderasi" },
      { href: "/admin/transaksi", label: "Transaksi", ikon: "transaksi" },
    ],
  },
  {
    judul: "Katalog",
    item: [
      { href: "/admin/paket", label: "Paket", ikon: "paket" },
      { href: "/admin/kupon", label: "Kupon", ikon: "kupon" },
      { href: "/admin/tema", label: "Tema", ikon: "tema" },
      { href: "/admin/musik", label: "Library Musik", ikon: "musik" },
    ],
  },
  {
    judul: "Pemasaran",
    item: [
      { href: "/admin/konten", label: "Konten Landing", ikon: "konten" },
      { href: "/admin/afiliasi", label: "Afiliasi", ikon: "afiliasi", segera: true },
      { href: "/admin/blog", label: "Blog", ikon: "blog", segera: true },
    ],
  },
  {
    judul: "Sistem",
    item: [
      { href: "/admin/laporan", label: "Laporan", ikon: "laporan" },
      { href: "/admin/pengaturan", label: "Pengaturan", ikon: "pengaturan" },
      { href: "/admin/peran", label: "Admin dan Peran", ikon: "peran" },
      { href: "/admin/log", label: "Log Aktivitas", ikon: "log" },
    ],
  },
];

export default function LayoutAdmin({ children }: LayoutProps<"/admin">) {
  return (
    <div data-skin="admin" className={`${inter.variable} min-h-dvh bg-latar font-sans text-teks`}>
      <Panel
        skin="admin"
        menu={MENU}
        tabBawah={["/admin", "/admin/transaksi", "/admin/pengguna", "/admin/undangan"]}
        beranda="/admin"
        infoPengguna={
          <Suspense fallback={<InfoPenggunaMemuat />}>
            <InfoPengguna />
          </Suspense>
        }
      >
        {children}
      </Panel>
    </div>
  );
}
