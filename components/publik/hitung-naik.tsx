"use client";

import { useEffect, useRef, useState } from "react";

type Format = "ribuan" | "ringkas" | "desimal";

function tulis(nilai: number, format: Format) {
  if (format === "desimal") return nilai.toLocaleString("id-ID", { minimumFractionDigits: 1, maximumFractionDigits: 1 });
  if (format === "ringkas") return new Intl.NumberFormat("id-ID", { notation: "compact", maximumFractionDigits: 2 }).format(nilai);
  return Math.round(nilai).toLocaleString("id-ID");
}

// Angka yang menghitung naik saat pertama terlihat. Tanpa animasi bila pengguna memilih reduced motion.
export function HitungNaik({ nilai, format = "ribuan", akhiran = "" }: { nilai: number; format?: Format; akhiran?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const [tampil, setTampil] = useState(nilai);

  useEffect(() => {
    const el = ref.current;
    if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let bingkai = 0;
    const amati = new IntersectionObserver(
      ([entri]) => {
        if (!entri.isIntersecting) return;
        amati.disconnect();
        const mulai = performance.now();
        const langkah = (sekarang: number) => {
          const t = Math.min(1, (sekarang - mulai) / 1600);
          setTampil(nilai * (1 - Math.pow(1 - t, 3)));
          if (t < 1) bingkai = requestAnimationFrame(langkah);
        };
        setTampil(0);
        bingkai = requestAnimationFrame(langkah);
      },
      { threshold: 0.4 },
    );
    amati.observe(el);
    return () => {
      amati.disconnect();
      cancelAnimationFrame(bingkai);
    };
  }, [nilai]);

  return (
    <span ref={ref} className="tabular-nums">
      {tulis(tampil, format)}
      {akhiran}
    </span>
  );
}
