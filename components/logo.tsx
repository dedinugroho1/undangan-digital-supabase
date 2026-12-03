import Link from "next/link";

// Logo: dua cincin bertaut sebagai tanda, lalu nama brand. Varian terang untuk latar gelap.
export function Logo({ href = "/", terang = false }: { href?: string; terang?: boolean }) {
  return (
    <Link
      href={href}
      className={`flex items-center gap-2.5 rounded-sm font-serif text-[22px] font-semibold tracking-tight focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen ${
        terang ? "text-white" : "text-teks"
      }`}
    >
      <svg viewBox="0 0 36 24" className="h-6 w-9" aria-hidden fill="none">
        <circle cx="13" cy="12" r="9" stroke="#c9a45c" strokeWidth="2.4" />
        <circle cx="23" cy="12" r="9" stroke={terang ? "#e7b3ba" : "#8e3b46"} strokeWidth="2.4" />
      </svg>
      <span>
        Undangan<span className={terang ? "text-emas" : "text-aksen"}>Digital</span>
      </span>
    </Link>
  );
}
