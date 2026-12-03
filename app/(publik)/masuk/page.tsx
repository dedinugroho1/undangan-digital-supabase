import type { Metadata } from "next";
import Link from "next/link";
import { FormulirMasuk } from "./formulir-masuk";

export const metadata: Metadata = {
  title: "Masuk | Undangan Digital",
  description: "Masuk untuk mengelola undangan pernikahan digital Anda.",
};

export default function HalamanMasuk() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="font-serif text-[40px] leading-tight font-medium">Masuk</h1>
      <p className="mt-2 text-teks-2">Masuk untuk mengelola undangan Anda.</p>
      <div className="mt-8 rounded-md border border-garis bg-permukaan p-6">
        <FormulirMasuk />
      </div>
      <p className="mt-6 text-[15px] text-teks-2">
        Belum punya akun?{" "}
        <Link href="/daftar" className="rounded-sm text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
          Daftar
        </Link>
      </p>
    </div>
  );
}
