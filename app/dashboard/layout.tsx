import type { Metadata } from "next";
import { Suspense } from "react";
import { InfoPengguna, InfoPenggunaMemuat } from "@/components/tata-letak/info-pengguna";
import { Panel, type GrupMenu } from "@/components/tata-letak/panel";
import { KELAS_FONT_TEMA } from "@/lib/tema/font";

export const metadata: Metadata = {
  title: "Dashboard",
  robots: { index: false, follow: false },
};

const MENU: GrupMenu[] = [
  {
    item: [
      { href: "/dashboard", label: "Beranda", ikon: "beranda", tepat: true },
      { href: "/dashboard/undangan", label: "Undangan Saya", ikon: "undangan", pola: "^/dashboard/undangan(/baru)?$" },
    ],
  },
  {
    judul: "Kelola Undangan",
    item: [
      { href: "/dashboard/ke/editor", pola: "^/dashboard/undangan/[0-9a-f-]{36}$", label: "Editor", ikon: "editor" },
      { href: "/dashboard/ke/tamu", pola: "^/dashboard/undangan/[0-9a-f-]{36}/tamu$", label: "Tamu dan Kirim", ikon: "tamu" },
      { href: "/dashboard/ke/rsvp", pola: "^/dashboard/undangan/[0-9a-f-]{36}/rsvp$", label: "RSVP", ikon: "rsvp" },
      { href: "/dashboard/ke/ucapan", pola: "^/dashboard/undangan/[0-9a-f-]{36}/ucapan$", label: "Buku Ucapan", ikon: "ucapan" },
    ],
  },
  {
    judul: "Akun",
    item: [
      { href: "/dashboard/ke/paket", pola: "^/dashboard/undangan/[0-9a-f-]{36}/paket$", label: "Paket dan Pembayaran", ikon: "paket" },
      { href: "/dashboard/akun", label: "Akun", ikon: "akun" },
      { href: "/dashboard/bantuan", label: "Bantuan", ikon: "bantuan" },
    ],
  },
];

export default function LayoutDashboard({ children }: LayoutProps<"/dashboard">) {
  return (
    <div className={KELAS_FONT_TEMA}>
    <Panel
      skin="brand"
      menu={MENU}
      tabBawah={["/dashboard", "/dashboard/undangan", "/dashboard/ke/tamu", "/dashboard/akun"]}
      beranda="/dashboard"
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
