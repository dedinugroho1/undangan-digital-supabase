"use client";

import { Check, Copy } from "lucide-react";
import { useEffect, useState } from "react";
import { Tombol } from "./tombol";

type Props = {
  teks: string;
  label: string;
  labelAria?: string;
  ukuran?: "md" | "sm";
};

export function TombolSalin({ teks, label, labelAria, ukuran = "sm" }: Props) {
  const [keadaan, setKeadaan] = useState<"awal" | "tersalin" | "gagal">("awal");

  useEffect(() => {
    if (keadaan === "awal") return;
    const jeda = setTimeout(() => setKeadaan("awal"), 2000);
    return () => clearTimeout(jeda);
  }, [keadaan]);

  async function salin() {
    try {
      await navigator.clipboard.writeText(teks);
      setKeadaan("tersalin");
    } catch {
      setKeadaan("gagal");
    }
  }

  return (
    <Tombol
      varian="sekunder"
      ukuran={ukuran}
      onClick={salin}
      aria-label={labelAria}
      ikon={keadaan === "tersalin" ? <Check size={16} strokeWidth={1.5} aria-hidden /> : <Copy size={16} strokeWidth={1.5} aria-hidden />}
      className={keadaan === "gagal" ? "border-error text-error" : ""}
    >
      <span aria-live="polite">{keadaan === "tersalin" ? "Tersalin" : keadaan === "gagal" ? "Gagal menyalin" : label}</span>
    </Tombol>
  );
}
