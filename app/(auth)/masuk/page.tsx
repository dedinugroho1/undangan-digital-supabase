import type { Metadata } from "next";
import Link from "next/link";
import { FormulirMasuk } from "./formulir-masuk";

export const metadata: Metadata = {
  title: "Masuk",
  description: "Masuk untuk mengelola undangan pernikahan digital Anda.",
  alternates: { canonical: "/masuk" },
};

export default function HalamanMasuk() {
  return (
    <>
      <p className="font-script text-4xl text-emas-gelap">Selamat datang kembali</p>
      <h1 className="mt-2 font-serif text-[36px] leading-tight font-semibold">Masuk ke akun Anda</h1>
      <p className="mt-2 text-teks-2">Kelola undangan, tamu, dan ucapan dari satu tempat.</p>
      <div className="mt-8">
        <FormulirMasuk />
      </div>
      <p className="mt-8 text-center text-[15px] text-teks-2">
        Belum punya akun?{" "}
        <Link href="/daftar" className="rounded-sm font-semibold text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
          Daftar gratis
        </Link>
      </p>
    </>
  );
}
