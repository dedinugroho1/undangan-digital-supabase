import Link from "next/link";
import { LoaderCircle } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

type Varian = "primer" | "sekunder" | "teks";
type Ukuran = "md" | "sm";

const DASAR =
  "inline-flex items-center justify-center gap-2 rounded-sm font-medium transition-colors duration-150 " +
  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen focus-visible:ring-offset-2 focus-visible:ring-offset-latar " +
  "disabled:cursor-not-allowed disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50";

const VARIAN: Record<Varian, string> = {
  primer: "bg-aksen text-white hover:bg-aksen-hover active:bg-primer-700 disabled:hover:bg-aksen",
  sekunder:
    "border border-garis bg-permukaan text-teks hover:border-aksen hover:text-aksen active:bg-kontras disabled:hover:border-garis disabled:hover:text-teks",
  teks: "text-aksen underline-offset-4 hover:underline active:text-aksen-hover",
};

const UKURAN: Record<Ukuran, string> = {
  md: "h-11 px-5 text-[15px]",
  sm: "h-9 px-3 text-sm",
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
