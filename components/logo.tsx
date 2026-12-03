import Link from "next/link";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link
      href={href}
      className="rounded-sm font-serif text-2xl font-medium tracking-tight text-teks focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen"
    >
      Undangan Digital
    </Link>
  );
}
