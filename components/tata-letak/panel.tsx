"use client";

import Link from "next/link";
import { LayoutDashboard, LogOut, Menu, X } from "lucide-react";
import { useState, type ReactNode } from "react";
import { Logo } from "@/components/logo";
import { keluar } from "@/lib/aksi/auth";

type Props = {
  menu: { href: string; label: string };
  infoPengguna: ReactNode;
  children: ReactNode;
};

const KELAS_MENU =
  "flex items-center gap-3 rounded-sm px-3 py-2.5 text-[15px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export function Panel({ menu, infoPengguna, children }: Props) {
  const [menuTerbuka, setMenuTerbuka] = useState(false);

  const isiMenu = (
    <>
      <nav aria-label="Menu panel" className="flex flex-col gap-1">
        <Link href={menu.href} aria-current="page" className={`${KELAS_MENU} bg-primer-50 font-medium text-primer-800 hover:bg-primer-100`}>
          <LayoutDashboard size={20} strokeWidth={1.5} aria-hidden />
          {menu.label}
        </Link>
        <form action={keluar}>
          <button type="submit" className={`${KELAS_MENU} w-full text-teks-2 hover:bg-kontras hover:text-teks`}>
            <LogOut size={20} strokeWidth={1.5} aria-hidden />
            Keluar
          </button>
        </form>
      </nav>
      <div className="mt-auto border-t border-garis pt-4 text-sm">{infoPengguna}</div>
    </>
  );

  return (
    <div className="flex min-h-dvh flex-col md:flex-row">
      <aside className="hidden w-64 shrink-0 flex-col gap-8 border-r border-garis bg-latar px-4 py-6 md:sticky md:top-0 md:flex md:h-dvh">
        <div className="px-3">
          <Logo href={menu.href} />
        </div>
        {isiMenu}
      </aside>

      <div className="sticky top-0 z-30 border-b border-garis bg-latar md:hidden">
        <div className="flex items-center justify-between px-4 py-3">
          <Logo href={menu.href} />
          <button
            type="button"
            onClick={() => setMenuTerbuka((v) => !v)}
            aria-expanded={menuTerbuka}
            aria-controls="menu-hp"
            aria-label={menuTerbuka ? "Tutup menu" : "Buka menu"}
            className="flex h-11 w-11 items-center justify-center rounded-sm border border-garis bg-permukaan hover:border-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
          >
            {menuTerbuka ? <X size={20} strokeWidth={1.5} aria-hidden /> : <Menu size={20} strokeWidth={1.5} aria-hidden />}
          </button>
        </div>
        {menuTerbuka ? (
          <div id="menu-hp" className="flex animate-muncul flex-col gap-4 border-t border-garis px-4 py-4">
            {isiMenu}
          </div>
        ) : null}
      </div>

      <main className="min-w-0 flex-1 px-5 py-8 md:px-10 md:py-10">
        <div className="mx-auto max-w-5xl">{children}</div>
      </main>
    </div>
  );
}
