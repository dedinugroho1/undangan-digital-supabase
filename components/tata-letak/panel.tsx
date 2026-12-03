"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BadgePercent,
  BarChart3,
  BookHeart,
  CircleHelp,
  CreditCard,
  FileText,
  History,
  Home,
  Image as IkonGambar,
  LayoutDashboard,
  LifeBuoy,
  ListChecks,
  LogOut,
  Mail,
  Megaphone,
  Menu,
  MessageSquareText,
  Music,
  Package,
  Palette,
  PenLine,
  Receipt,
  Settings,
  Share2,
  ShieldCheck,
  UserRound,
  Users,
  X,
} from "lucide-react";
import { Suspense, useEffect, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/logo";
import { LencanaSegera } from "@/components/ui/lencana-segera";
import { PenyediaToast } from "@/components/ui/toast";
import { keluar } from "@/lib/aksi/auth";

// Nama ikon dikirim sebagai teks karena komponen ikon tidak bisa dikirim dari Server Component.
const IKON = {
  beranda: Home,
  dashboard: LayoutDashboard,
  undangan: Mail,
  editor: PenLine,
  tamu: Users,
  rsvp: ListChecks,
  ucapan: BookHeart,
  paket: Package,
  akun: UserRound,
  bantuan: CircleHelp,
  pengguna: Users,
  transaksi: Receipt,
  kupon: BadgePercent,
  afiliasi: Share2,
  tema: Palette,
  musik: Music,
  konten: Megaphone,
  blog: FileText,
  laporan: BarChart3,
  pengaturan: Settings,
  peran: ShieldCheck,
  log: History,
  moderasi: MessageSquareText,
  pembayaran: CreditCard,
  galeri: IkonGambar,
  dukungan: LifeBuoy,
} as const;

export type NamaIkon = keyof typeof IKON;
// pola: ekspresi reguler alamat halaman yang membuat item ini aktif, untuk menu pintasan.
export type ItemMenu = { href: string; label: string; ikon: NamaIkon; segera?: boolean; tepat?: boolean; pola?: string };
export type GrupMenu = { judul?: string; item: ItemMenu[] };

type Props = {
  skin: "brand" | "admin";
  menu: GrupMenu[];
  // Item yang tampil di tab bawah HP (maksimal 4), sisanya ada di laci menu.
  tabBawah: string[];
  beranda: string;
  infoPengguna: ReactNode;
  children: ReactNode;
};

function aktif(pathname: string, item: ItemMenu) {
  if (item.pola) return new RegExp(item.pola).test(pathname);
  return item.tepat ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);
}

export function Panel({ skin, menu, tabBawah, beranda, infoPengguna, children }: Props) {
  const [laci, setLaci] = useState(false);
  const gelap = skin === "admin";
  const semua = menu.flatMap((g) => g.item);
  const itemTab = tabBawah.map((href) => semua.find((m) => m.href === href)).filter((m): m is ItemMenu => Boolean(m));

  useEffect(() => {
    if (!laci) return;
    document.body.style.overflow = "hidden";
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setLaci(false);
    window.addEventListener("keydown", tutup);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", tutup);
    };
  }, [laci]);

  const kaki = (
    <div className={`mt-auto flex items-center gap-3 border-t pt-4 text-sm ${gelap ? "border-white/10 text-[#cfc6d6]" : "border-garis"}`}>
      <div className="min-w-0 flex-1">{infoPengguna}</div>
      <form action={keluar}>
        <button
          type="submit"
          aria-label="Keluar"
          title="Keluar"
          className={`flex h-10 w-10 items-center justify-center rounded-full transition-colors focus-visible:outline-none focus-visible:ring-2 ${
            gelap ? "hover:bg-white/10 focus-visible:ring-emas" : "text-teks-2 hover:bg-aksen-lembut hover:text-aksen focus-visible:ring-aksen"
          }`}
        >
          <LogOut size={18} strokeWidth={1.75} aria-hidden />
        </button>
      </form>
    </div>
  );

  return (
    <div className="flex min-h-dvh">
      <aside
        className={`hidden w-[264px] shrink-0 flex-col gap-7 px-4 py-6 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:overflow-y-auto ${
          gelap ? "bg-gelap" : "border-r border-garis bg-permukaan"
        }`}
      >
        <div className="px-2">
          <Logo href={beranda} terang={gelap} />
          {gelap ? <p className="label-kecil mt-2 text-[10px] text-emas">Panel Admin</p> : null}
        </div>
        <Suspense fallback={<DaftarMenu menu={menu} gelap={gelap} pathname="" />}>
          <DaftarMenuAktif menu={menu} gelap={gelap} />
        </Suspense>
        {kaki}
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className={`sticky top-0 z-30 flex h-16 items-center justify-between px-4 lg:hidden ${gelap ? "bg-gelap" : "border-b border-garis bg-permukaan/90 backdrop-blur"}`}>
          <Logo href={beranda} terang={gelap} />
          <button
            type="button"
            onClick={() => setLaci(true)}
            aria-expanded={laci}
            aria-controls="laci-panel"
            aria-label="Buka menu"
            className={`flex h-11 w-11 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 ${
              gelap ? "text-white hover:bg-white/10 focus-visible:ring-emas" : "border border-garis bg-permukaan focus-visible:ring-aksen"
            }`}
          >
            <Menu size={20} strokeWidth={1.75} aria-hidden />
          </button>
        </header>

        <main id="konten" className="min-w-0 flex-1 px-4 pt-6 pb-28 sm:px-6 lg:px-10 lg:pt-8 lg:pb-12">
          <PenyediaToast>
            <div className="mx-auto max-w-6xl">{children}</div>
          </PenyediaToast>
        </main>

        <nav aria-label="Menu cepat" className={`fixed inset-x-0 bottom-0 z-30 border-t lg:hidden ${gelap ? "border-white/10 bg-gelap" : "border-garis bg-permukaan/95 backdrop-blur"}`}>
          <ul className="mx-auto flex max-w-md items-stretch justify-around px-2 pt-1.5 pb-[max(0.375rem,env(safe-area-inset-bottom))]">
            <Suspense fallback={<TabBawah item={itemTab} gelap={gelap} pathname="" />}>
              <TabBawahAktif item={itemTab} gelap={gelap} />
            </Suspense>
            <li className="flex-1">
              <button
                type="button"
                onClick={() => setLaci(true)}
                className={`flex w-full flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 ${
                  gelap ? "text-[#8f8599] focus-visible:ring-emas" : "text-teks-2 focus-visible:ring-aksen"
                }`}
              >
                <Menu size={20} strokeWidth={1.75} aria-hidden />
                Menu
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {laci
        ? createPortal(
            <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menu">
              <button type="button" tabIndex={-1} aria-label="Tutup menu" onClick={() => setLaci(false)} className="absolute inset-0 animate-pudar-masuk bg-gelap/50" />
              <div
                id="laci-panel"
                data-skin={gelap ? "admin" : undefined}
                className={`absolute inset-y-0 left-0 flex w-[min(19rem,86vw)] animate-[laci-kiri_260ms_ease-out] flex-col gap-6 overflow-y-auto px-4 py-5 shadow-angkat ${
                  gelap ? "bg-gelap" : "bg-permukaan"
                }`}
              >
                <div className="flex items-center justify-between px-2">
                  <Logo href={beranda} terang={gelap} />
                  <button
                    type="button"
                    onClick={() => setLaci(false)}
                    aria-label="Tutup menu"
                    className={`flex h-10 w-10 items-center justify-center rounded-full focus-visible:outline-none focus-visible:ring-2 ${gelap ? "text-white focus-visible:ring-emas" : "focus-visible:ring-aksen"}`}
                  >
                    <X size={20} strokeWidth={1.75} aria-hidden />
                  </button>
                </div>
                <Suspense fallback={<DaftarMenu menu={menu} gelap={gelap} pathname="" />}>
                  <DaftarMenuAktif menu={menu} gelap={gelap} onPilih={() => setLaci(false)} />
                </Suspense>
                {kaki}
              </div>
            </div>,
            document.body,
          )
        : null}
    </div>
  );
}

// Bagian yang membaca alamat halaman dipisah dan dibungkus Suspense, supaya kerangka panel tetap bisa dirender lebih dulu.
function DaftarMenuAktif(props: { menu: GrupMenu[]; gelap: boolean; onPilih?: () => void }) {
  return <DaftarMenu {...props} pathname={usePathname()} />;
}

function DaftarMenu({ menu, gelap, onPilih, pathname }: { menu: GrupMenu[]; gelap: boolean; onPilih?: () => void; pathname: string }) {
  const kelasItem = (on: boolean) =>
    `group flex items-center gap-3 rounded-xl px-3 py-2.5 text-[14px] font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 ${
      gelap
        ? `focus-visible:ring-emas ${on ? "bg-aksen text-white" : "text-[#cfc6d6] hover:bg-white/5 hover:text-white"}`
        : `focus-visible:ring-aksen ${on ? "bg-aksen text-white shadow-lembut" : "text-teks-2 hover:bg-aksen-lembut hover:text-aksen"}`
    }`;
  return (
    <nav aria-label="Menu panel" className="flex flex-col gap-5">
      {menu.map((g, i) => (
        <div key={g.judul ?? i}>
          {g.judul ? <p className={`label-kecil mb-2 px-3 text-[10.5px] ${gelap ? "text-[#8f8599]" : "text-teks-2/80"}`}>{g.judul}</p> : null}
          <ul className="flex flex-col gap-0.5">
            {g.item.map((m) => {
              const Ikon = IKON[m.ikon];
              const on = aktif(pathname, m);
              return (
                <li key={m.href}>
                  <Link href={m.href} onClick={onPilih} aria-current={on ? "page" : undefined} className={kelasItem(on)}>
                    <Ikon size={18} strokeWidth={1.75} aria-hidden />
                    <span className="flex-1">{m.label}</span>
                    {m.segera ? <LencanaSegera warna={on ? "bg-white/20 text-white" : gelap ? "bg-emas/15 text-emas" : undefined} /> : null}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

function TabBawahAktif(props: { item: ItemMenu[]; gelap: boolean }) {
  return <TabBawah {...props} pathname={usePathname()} />;
}

function TabBawah({ item, gelap, pathname }: { item: ItemMenu[]; gelap: boolean; pathname: string }) {
  return item.map((m) => {
    const Ikon = IKON[m.ikon];
    const on = aktif(pathname, m);
    return (
      <li key={m.href} className="flex-1">
        <Link
          href={m.href}
          aria-current={on ? "page" : undefined}
          className={`flex flex-col items-center gap-0.5 rounded-xl py-1.5 text-[11px] font-semibold focus-visible:outline-none focus-visible:ring-2 ${
            gelap ? (on ? "text-white" : "text-[#8f8599]") : on ? "text-aksen" : "text-teks-2"
          } ${gelap ? "focus-visible:ring-emas" : "focus-visible:ring-aksen"}`}
        >
          <Ikon size={20} strokeWidth={on ? 2.2 : 1.75} aria-hidden />
          {m.label.split(" ")[0]}
        </Link>
      </li>
    );
  });
}
