import type { Metadata } from "next";
import { PreviewTema } from "@/components/preview-tema";

export const metadata: Metadata = {
  title: "Tema Classic Olive untuk Undangan Pernikahan Digital",
  description: "Contoh undangan pernikahan digital bergaya hijau zaitun dengan aksen emas tua dan huruf serif klasik.",
};

export default function HalamanTemaClassicOlive() {
  return <PreviewTema tema="classic-olive" keterangan="Hijau zaitun dengan aksen emas tua. Klasik, hangat, dan mudah dibaca di HP." />;
}
