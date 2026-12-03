import type { Metadata } from "next";
import { PreviewTema } from "@/components/preview-tema";

export const metadata: Metadata = {
  title: "Tema Editorial Cream untuk Undangan Pernikahan Digital",
  description: "Contoh undangan pernikahan digital bergaya krem dengan garis halus, huruf serif, dan aksen hijau sage.",
};

export default function HalamanTemaEditorialCream() {
  return <PreviewTema tema="editorial-cream" keterangan="Latar krem, garis halus, dan huruf serif. Tenang seperti kartu cetak di atas kertas." />;
}
