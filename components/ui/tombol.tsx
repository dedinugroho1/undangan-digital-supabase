import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Varian = "primer" | "sekunder" | "emas" | "teks";
type Ukuran = "lg" | "md" | "sm";

const DASAR =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold transition-[background-color,border-color,color,box-shadow,transform] duration-200 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-offset-2 focus-visible:ring-offset-latar " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const VARIAN: Record<Varian, string> = {
  primer: "bg-aksen text-white shadow-lembut hover:bg-aksen-hover hover:-translate-y-px active:translate-y-0 active:bg-primer-800 disabled:hover:bg-aksen disabled:hover:translate-y-0",
  sekunder:
    "border border-garis bg-permukaan text-teks hover:border-aksen hover:text-aksen active:bg-kontras disabled:hover:border-garis disabled:hover:text-teks",
  emas: "bg-emas text-gelap hover:bg-[#b8924c] active:bg-emas-gelap active:text-white",
  teks: "text-aksen underline-offset-4 hover:underline active:text-aksen-hover",
};

const UKURAN: Record<Ukuran, string> = {
  lg: "h-13 px-7 text-base",
  md: "h-11 px-6 text-[15px]",
  sm: "h-9 px-4 text-sm",
};

export function kelasTombol(varian: Varian = "primer", ukuran: Ukuran = "md", tambahan = "") {
  return `${DASAR} ${VARIAN[varian]} ${varian === "teks" ? "px-0" : UKURAN[ukuran]} ${tambahan}`;
}

type PropsTombol = ComponentProps<"button"> & {
  varian?: Varian;
  ukuran?: Ukuran;
  memuat?: boolean;
  ikon?: ReactNode;
};

export function Tombol({ varian, ukuran, memuat = false, ikon, className = "", disabled, children, type = "button", ...props }: PropsTombol) {
  return (
    <button
      type={type}
      className={kelasTombol(varian, ukuran, className)}
      disabled={disabled || memuat}
      aria-busy={memuat || undefined}
      {...props}
    >
      {memuat ? <LoaderCircle size={18} strokeWidth={1.5} className="animate-spin" aria-hidden /> : ikon}
      {children}
    </button>
  );
}

type PropsTautan = ComponentProps<typeof Link> & {
  varian?: Varian;
  ukuran?: Ukuran;
  ikon?: ReactNode;
};

export function TautanTombol({ varian, ukuran, ikon, className = "", children, ...props }: PropsTautan) {
  return (
    <Link className={kelasTombol(varian, ukuran, className)} {...props}>
      {ikon}
      {children}
    </Link>
  );
}
