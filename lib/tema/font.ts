import { Amiri, Cinzel, Inter, Parisienne, Quicksand } from "next/font/google";

// Font khusus tema dan admin tidak di-preload, sehingga hanya diunduh di halaman yang memakainya.
export const amiri = Amiri({ variable: "--font-amiri", subsets: ["arabic", "latin"], weight: ["400", "700"], preload: false });
export const cinzel = Cinzel({ variable: "--font-cinzel", subsets: ["latin"], weight: ["500", "600", "700"], preload: false });
export const quicksand = Quicksand({ variable: "--font-quicksand", subsets: ["latin"], weight: ["400", "500", "600"], preload: false });
export const parisienne = Parisienne({ variable: "--font-parisienne", subsets: ["latin"], weight: "400", preload: false });
export const inter = Inter({ variable: "--font-inter", subsets: ["latin"], preload: false });

export const KELAS_FONT_TEMA = `${amiri.variable} ${cinzel.variable} ${quicksand.variable} ${parisienne.variable}`;
