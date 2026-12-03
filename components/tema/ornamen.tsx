import Image from "next/image";
import { useId } from "react";
import type { Ornamen } from "@/lib/tema/registry";

// Ornamen SVG buatan sendiri untuk keempat tema. Warna mengikuti token --u-* tema yang aktif,
// sehingga satu ornamen bisa dipakai di undangan penuh, miniatur katalog, dan mockup HP.
// Hiasan sampul memakai aset gambar berlisensi Envato Elements di public/themes/<slug>/.

type PropsSvg = { className?: string };

// Pola girih: bintang delapan dari dua persegi yang diputar 45 derajat.
export function PolaGirih({ className = "" }: PropsSvg) {
  const id = useId();
  return (
    <svg className={className} aria-hidden width="100%" height="100%">
      <defs>
        <pattern id={id} width="48" height="48" patternUnits="userSpaceOnUse">
          <g fill="none" className="stroke-u-emas" strokeWidth="1">
            <rect x="12" y="12" width="24" height="24" />
            <rect x="12" y="12" width="24" height="24" transform="rotate(45 24 24)" />
            <circle cx="24" cy="24" r="5" />
            <path d="M0 0 L12 12 M48 0 L36 12 M0 48 L12 36 M48 48 L36 36" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${id})`} />
    </svg>
  );
}

// Bingkai lengkung mihrab dengan garis ganda emas.
export function BingkaiLengkung({ className = "" }: PropsSvg) {
  return (
    <svg viewBox="0 0 200 300" preserveAspectRatio="none" className={className} aria-hidden fill="none">
      <path d="M8 300 V128 C8 70 58 38 100 8 C142 38 192 70 192 128 V300" className="stroke-u-emas" strokeWidth="1.6" vectorEffect="non-scaling-stroke" />
      <path d="M18 300 V132 C18 80 64 50 100 22 C136 50 182 80 182 132 V300" className="stroke-u-emas" strokeWidth="0.8" vectorEffect="non-scaling-stroke" opacity="0.7" />
    </svg>
  );
}

export function Lentera({ className = "" }: PropsSvg) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 110" className={className} aria-hidden>
      <defs>
        <radialGradient id={id} cx="50%" cy="60%" r="50%">
          <stop offset="0%" stopColor="#fff3c4" stopOpacity="0.95" />
          <stop offset="100%" stopColor="#f3d98b" stopOpacity="0.15" />
        </radialGradient>
      </defs>
      <line x1="20" y1="0" x2="20" y2="34" className="stroke-u-emas" strokeWidth="1" />
      <path d="M12 40 L20 32 L28 40 Z" className="fill-u-emas" />
      <path d="M10 42 H30 L33 74 L20 86 L7 74 Z" fill={`url(#${id})`} className="stroke-u-emas" strokeWidth="1.4" />
      <path d="M20 42 V86 M10 42 L7 74 M30 42 L33 74 M8.5 58 H31.5" className="stroke-u-emas" strokeWidth="0.7" fill="none" />
      <path d="M17 86 H23 L20 96 Z" className="fill-u-emas" />
      <circle cx="20" cy="100" r="2.5" className="fill-u-emas" />
    </svg>
  );
}

// Rangkaian melati dan mawar untuk sudut bingkai Sakinah Emerald.
export function SudutMelati({ className = "" }: PropsSvg) {
  const bunga = [
    { x: 30, y: 30, r: 1 },
    { x: 62, y: 18, r: 0.8 },
    { x: 18, y: 64, r: 0.8 },
    { x: 86, y: 40, r: 0.6 },
    { x: 40, y: 88, r: 0.6 },
  ];
  return (
    <svg viewBox="0 0 120 120" className={className} aria-hidden>
      <path d="M4 4 C40 20 70 30 112 30 M4 4 C20 40 30 70 30 112" className="stroke-u-emas" strokeWidth="1.2" fill="none" />
      {[
        [48, 22, -20],
        [76, 28, 10],
        [22, 48, 70],
        [28, 76, 100],
      ].map(([x, y, rot]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="9" ry="3.6" transform={`rotate(${rot} ${x} ${y})`} fill="#5f8f6f" opacity="0.85" />
      ))}
      <circle cx="30" cy="30" r="13" className="fill-u-aksen" opacity="0.9" />
      <circle cx="30" cy="30" r="8" fill="#f6d3d6" />
      <circle cx="30" cy="30" r="3.5" className="fill-u-aksen" />
      {bunga.slice(1).map((b) => (
        <g key={`${b.x}-${b.y}`} transform={`translate(${b.x} ${b.y}) scale(${b.r})`}>
          {[0, 72, 144, 216, 288].map((sudut) => (
            <ellipse key={sudut} cx="0" cy="-6" rx="3.4" ry="6" transform={`rotate(${sudut})`} fill="#fffdf4" stroke="#e6d9b0" strokeWidth="0.6" />
          ))}
          <circle r="2" className="fill-u-emas" />
        </g>
      ))}
    </svg>
  );
}

// Bingkai oval berhias sulur untuk foto mempelai Garden Bloom.
export function BingkaiOval({ className = "" }: PropsSvg) {
  return (
    <svg viewBox="0 0 200 260" className={className} aria-hidden fill="none">
      <ellipse cx="100" cy="130" rx="92" ry="122" className="stroke-u-utama" strokeWidth="1.2" opacity="0.6" />
      <ellipse cx="100" cy="130" rx="84" ry="114" className="stroke-u-emas" strokeWidth="0.8" strokeDasharray="2 5" />
    </svg>
  );
}

export function RantingZaitun({ className = "" }: PropsSvg) {
  const daun: [number, number, number][] = [
    [30, 26, -40],
    [44, 38, 30],
    [62, 30, -30],
    [76, 44, 35],
    [96, 36, -25],
    [110, 50, 40],
    [128, 44, -20],
  ];
  return (
    <svg viewBox="0 0 160 70" className={className} aria-hidden>
      <path d="M10 40 C50 30 100 48 150 46" className="stroke-u-utama" strokeWidth="1.4" fill="none" />
      {daun.map(([x, y, rot]) => (
        <ellipse key={`${x}-${y}`} cx={x} cy={y} rx="10" ry="3.6" transform={`rotate(${rot} ${x} ${y})`} className="fill-u-aksen" />
      ))}
      <ellipse cx="88" cy="50" rx="4" ry="5" className="fill-u-utama" />
      <ellipse cx="120" cy="56" rx="3.5" ry="4.5" className="fill-u-emas" />
    </svg>
  );
}

// Pembatas antar section sesuai karakter tema.
export function Pembatas({ ornamen, className = "" }: { ornamen: Ornamen; className?: string }) {
  if (ornamen === "olive") return <RantingZaitun className={`h-8 w-28 ${className}`} />;
  if (ornamen === "bloom") {
    return (
      <svg viewBox="0 0 200 24" className={`h-6 w-44 ${className}`} aria-hidden fill="none">
        <path d="M4 12 C40 0 60 24 100 12 C140 0 160 24 196 12" className="stroke-u-utama" strokeWidth="1" opacity="0.7" />
        {[52, 100, 148].map((x) => (
          <circle key={x} cx={x} cy="12" r="3.5" className="fill-u-emas" />
        ))}
      </svg>
    );
  }
  if (ornamen === "emerald") {
    return (
      <svg viewBox="0 0 200 24" className={`h-6 w-44 ${className}`} aria-hidden fill="none">
        <path d="M4 12 H82 M118 12 H196" className="stroke-u-emas" strokeWidth="1" />
        <rect x="92" y="4" width="16" height="16" transform="rotate(45 100 12)" className="stroke-u-emas" strokeWidth="1" />
        <rect x="95" y="7" width="10" height="10" transform="rotate(45 100 12)" className="fill-u-emas" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 200 12" className={`h-3 w-36 ${className}`} aria-hidden fill="none">
      <path d="M4 6 H90 M110 6 H196" className="stroke-u-emas" strokeWidth="0.8" />
      <circle cx="100" cy="6" r="3" className="fill-u-emas" />
    </svg>
  );
}

// Hiasan sampul lengkap per tema. Posisi absolut di dalam wadah relative.
export function HiasanSampul({ ornamen, ringan = false }: { ornamen: Ornamen; ringan?: boolean }) {
  if (ornamen === "emerald") {
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <PolaGirih className="absolute inset-0 opacity-[0.06]" />
        <Image src="/themes/sakinah-emerald/mandala.webp" alt="" width={640} height={640} sizes="(max-width: 480px) 80vw, 384px" className="absolute top-1/2 left-1/2 w-[80%] -translate-x-1/2 -translate-y-1/2 opacity-[0.14]" />
        <BingkaiLengkung className="absolute inset-x-[6%] top-[5%] bottom-[3%] h-[92%] w-[88%]" />
        <SudutMelati className="absolute top-0 left-0 w-[30%]" />
        <SudutMelati className="absolute top-0 right-0 w-[30%] -scale-x-100" />
        {ringan ? null : (
          <>
            <Lentera className="absolute top-0 left-[16%] w-[9%] origin-top animate-ayun" />
            <Lentera className="absolute top-0 right-[16%] w-[9%] origin-top animate-ayun [animation-delay:-1.6s]" />
          </>
        )}
      </div>
    );
  }
  if (ornamen === "bloom") {
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <Image src="/themes/garden-bloom/sudut-kiri.webp" alt="" width={700} height={631} sizes="(max-width: 480px) 55vw, 264px" className="absolute top-0 left-0 w-[55%] -scale-y-100" />
        <Image src="/themes/garden-bloom/sudut-kanan.webp" alt="" width={700} height={672} sizes="(max-width: 480px) 58vw, 280px" className="absolute right-0 bottom-0 w-[58%]" />
        {ringan ? null : <KelopakJatuh />}
      </div>
    );
  }
  if (ornamen === "olive") {
    return (
      <div className="pointer-events-none absolute inset-0" aria-hidden>
        <div className="absolute inset-[5%] border border-u-emas/50" />
        <Image src="/themes/classic-olive/ranting.webp" alt="" width={600} height={770} sizes="(max-width: 480px) 26vw, 125px" className="absolute top-0 left-0 w-[26%]" />
        <Image src="/themes/classic-olive/ranting.webp" alt="" width={600} height={770} sizes="(max-width: 480px) 26vw, 125px" className="absolute right-0 bottom-0 w-[26%] rotate-180" />
      </div>
    );
  }
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden>
      <Image src="/themes/editorial-cream/lengkung.webp" alt="" width={900} height={486} sizes="(max-width: 480px) 60vw, 288px" className="absolute top-[1%] left-1/2 w-[60%] -translate-x-1/2 opacity-50" />
      <Image src="/themes/editorial-cream/lengkung.webp" alt="" width={900} height={486} sizes="(max-width: 480px) 60vw, 288px" className="absolute bottom-[1%] left-1/2 w-[60%] -translate-x-1/2 rotate-180 opacity-50" />
    </div>
  );
}

// Kelopak jatuh, maksimal 12 elemen, hanya CSS sehingga ringan. Dimatikan saat reduced motion.
export function KelopakJatuh() {
  const kelopak = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden [container-type:size] motion-reduce:hidden" aria-hidden>
      {kelopak.map((i) => (
        <span
          key={i}
          className="absolute -top-6 block h-3 w-2.5 animate-jatuh rounded-[60%_0_60%_0] opacity-70"
          style={{
            left: `${(i * 37) % 100}%`,
            background: i % 3 === 0 ? "#f4a688" : i % 3 === 1 ? "#e88aa6" : "#cfc4ea",
            animationDelay: `${-(i * 1.3)}s`,
            animationDuration: `${9 + (i % 4) * 2}s`,
          }}
        />
      ))}
    </div>
  );
}
