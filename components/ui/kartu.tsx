import type { ComponentProps } from "react";

export function Kartu({ className = "", ...props }: ComponentProps<"section">) {
  return <section className={`rounded-md border border-garis bg-permukaan ${className}`} {...props} />;
}

export function JudulKartu({ className = "", ...props }: ComponentProps<"h2">) {
  return <h2 className={`font-serif text-2xl font-medium text-teks ${className}`} {...props} />;
}
