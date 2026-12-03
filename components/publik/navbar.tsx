"use client";

import Link from "next/link";
import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Logo } from "@/components/logo";
import { TautanTombol } from "@/components/ui/tombol";

const MENU = [
  { href: "/#fitur", label: "Fitur" },
  { href: "/tema", label: "Tema" },
  { href: "/#harga", label: "Harga" },
  { href: "/#testimoni", label: "Testimoni" },
  { href: "/#faq", label: "FAQ" },
];

const KELAS_TAUTAN =
  "rounded-full px-3 py-2 text-[15px] font-medium text-teks-2 transition-colors hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export function Navbar() {
  const [tergulir, setTergulir] = useState(false);
  const [terbuka, setTerbuka] = useState(false);
  const tombolTutup = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const cek = () => setTergulir(window.scrollY > 8);
    cek();
    window.addEventListener("scroll", cek, { passive: true });
    return () => window.removeEventListener("scroll", cek);
  }, []);

  useEffect(() => {
    if (!terbuka) return;
    document.body.style.overflow = "hidden";
    tombolTutup.current?.focus();
    const tutup = (e: KeyboardEvent) => e.key === "Escape" && setTerbuka(false);
    window.addEventListener("keydown", tutup);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", tutup);
    };
  }, [terbuka]);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-300 ${
        tergulir
          ? "border-b border-garis/70 bg-latar/80 shadow-[0_8px_24px_-18px_rgb(43_36_34/0.35)] backdrop-blur-md"
          : "border-b border-transparent bg-latar/0"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-6 px-5 md:h-[72px]">
        <Logo />
        <nav
          aria-label="Navigasi utama"
          className="hidden items-center gap-1 lg:flex"
        >
          {MENU.map((m) => (
            <Link key={m.href} href={m.href} className={KELAS_TAUTAN}>
              {m.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-3 lg:flex">
          <TautanTombol href="/masuk" varian="sekunder" ukuran="sm">
            Masuk
          </TautanTombol>
          <TautanTombol href="/daftar" ukuran="sm">
            Buat Undangan
          </TautanTombol>
        </div>
        <button
          type="button"
          onClick={() => setTerbuka(true)}
          aria-expanded={terbuka}
          aria-controls="laci-menu"
          aria-label="Buka menu"
          className="flex h-11 w-11 items-center justify-center rounded-full border border-garis bg-permukaan text-teks hover:border-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen lg:hidden"
        >
          <Menu size={20} strokeWidth={1.75} aria-hidden />
        </button>
      </div>

      {/* Laci dirender ke body: backdrop-blur pada header membuat posisi fixed di dalamnya ikut terpotong. */}
      {terbuka
        ? createPortal(
            <div
              className="fixed inset-0 z-50 lg:hidden"
              role="dialog"
              aria-modal="true"
              aria-label="Menu"
            >
              <button
                type="button"
                aria-label="Tutup menu"
                tabIndex={-1}
                onClick={() => setTerbuka(false)}
                className="absolute inset-0 animate-pudar-masuk bg-gelap/50 backdrop-blur-[2px]"
              />
              <div
                id="laci-menu"
                className="absolute inset-y-0 right-0 flex w-[min(20rem,86vw)] animate-[laci_280ms_ease-out] flex-col bg-latar px-5 py-4 shadow-angkat"
              >
                <div className="flex items-center justify-between">
                  <Logo />
                  <button
                    ref={tombolTutup}
                    type="button"
                    onClick={() => setTerbuka(false)}
                    aria-label="Tutup menu"
                    className="flex h-11 w-11 items-center justify-center rounded-full border border-garis bg-permukaan focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
                  >
                    <X size={20} strokeWidth={1.75} aria-hidden />
                  </button>
                </div>
                <nav aria-label="Navigasi utama" className="mt-8 flex flex-col">
                  {MENU.map((m) => (
                    <Link
                      key={m.href}
                      href={m.href}
                      onClick={() => setTerbuka(false)}
                      className="rounded-lg border-b border-garis/70 px-2 py-4 font-serif text-xl text-teks hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
                    >
                      {m.label}
                    </Link>
                  ))}
                </nav>
                <div className="mt-auto flex flex-col gap-3 pb-4">
                  <TautanTombol
                    href="/daftar"
                    onClick={() => setTerbuka(false)}
                  >
                    Buat Undangan
                  </TautanTombol>
                  <TautanTombol
                    href="/masuk"
                    varian="sekunder"
                    onClick={() => setTerbuka(false)}
                  >
                    Masuk
                  </TautanTombol>
                </div>
              </div>
            </div>,
            document.body,
          )
        : null}
    </header>
  );
}
