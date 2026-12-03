import Link from "next/link";
import { Logo } from "@/components/logo";
import { TautanTombol } from "@/components/ui/tombol";

const KELAS_TAUTAN =
  "rounded-sm text-[15px] text-teks-2 transition-colors hover:text-aksen focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen";

export default function LayoutPublik({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-col">
      <header className="border-b border-garis bg-latar">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-x-6 gap-y-3 px-5 py-4">
          <Logo />
          <nav aria-label="Navigasi utama" className="flex items-center gap-5">
            <Link href="/#katalog" className={KELAS_TAUTAN}>
              Katalog Tema
            </Link>
            <TautanTombol href="/masuk" varian="sekunder" ukuran="sm">
              Masuk
            </TautanTombol>
            <TautanTombol href="/daftar" ukuran="sm">
              Daftar
            </TautanTombol>
          </nav>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="border-t border-garis">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-5 py-6 text-sm text-teks-2">
          <span className="font-serif text-lg text-teks">Undangan Digital</span>
          <Link href="/masuk" className={KELAS_TAUTAN}>
            Masuk ke akun Anda
          </Link>
        </div>
      </footer>
    </div>
  );
}
