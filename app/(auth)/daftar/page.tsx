import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FormulirDaftar } from "./formulir-daftar";

export const metadata: Metadata = {
  title: "Daftar",
  description: "Buat akun gratis untuk mulai membuat undangan pernikahan digital.",
  alternates: { canonical: "/daftar" },
};

export default function HalamanDaftar() {
  return (
    <>
      <p className="font-script text-4xl text-emas-gelap">Mulai perjalanan kalian</p>
      <h1 className="mt-2 font-serif text-[36px] leading-tight font-semibold">Buat akun gratis</h1>
      <p className="mt-2 text-teks-2">Isi undangan tanpa biaya. Bayar hanya saat siap dibagikan.</p>
      <div className="mt-8">
        <Suspense fallback={<div className="h-80" aria-busy="true" />}>
          <FormulirDaftar />
        </Suspense>
      </div>
      <p className="mt-8 text-center text-[15px] text-teks-2">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="rounded-sm font-semibold text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
          Masuk
        </Link>
      </p>
    </>
  );
}
