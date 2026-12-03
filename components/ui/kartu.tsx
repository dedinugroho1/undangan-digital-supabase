import type { ComponentProps } from "react";

export function Kartu({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`rounded-xl border border-garis bg-permukaan shadow-lembut ${className}`} {...props} />;
}

export function JudulKartu({ className = "", ...props }: ComponentProps<"h2">) {
  return <h2 className={`font-serif text-2xl font-medium text-teks ${className}`} {...props} />;
}
