import { CircleAlert, CircleCheck, Info, TriangleAlert } from "lucide-react";
import type { ReactNode } from "react";

type Jenis = "info" | "sukses" | "peringatan" | "error";

const GAYA: Record<Jenis, string> = {
  info: "border-primer-200 bg-primer-50 text-primer-800",
  sukses: "border-sukses/30 bg-sukses/5 text-sukses",
  peringatan: "border-peringatan/40 bg-peringatan/5 text-teks [&>svg]:text-peringatan",
  error: "border-error/30 bg-error/5 text-error",
};

const IKON: Record<Jenis, typeof Info> = {
  info: Info,
  sukses: CircleCheck,
  peringatan: TriangleAlert,
  error: CircleAlert,
};

export function Banner({ jenis = "info", children, className = "" }: { jenis?: Jenis; children: ReactNode; className?: string }) {
  const Ikon = IKON[jenis];
  return (
    <div
      role={jenis === "error" ? "alert" : "status"}
      className={`flex items-start gap-3 rounded-lg border px-4 py-3 text-sm leading-relaxed ${GAYA[jenis]} ${className}`}
    >
      <Ikon size={20} strokeWidth={1.5} className="mt-px shrink-0" aria-hidden />
      <div>{children}</div>
    </div>
  );
}
