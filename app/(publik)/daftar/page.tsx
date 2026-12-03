import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { FormulirDaftar } from "./formulir-daftar";

export const metadata: Metadata = {
  title: "Daftar | Undangan Digital",
  description: "Buat akun untuk mulai membuat undangan pernikahan digital.",
};

export default function HalamanDaftar() {
  return (
    <div className="mx-auto max-w-md px-5 py-16">
      <h1 className="font-serif text-[40px] leading-tight font-medium">Buat akun</h1>
      <p className="mt-2 text-teks-2">Daftar untuk membuat dan mengelola undangan Anda.</p>
      <div className="mt-8 rounded-md border border-garis bg-permukaan p-6">
        <Suspense fallback={<div className="h-80" aria-busy="true" />}>
          <FormulirDaftar />
        </Suspense>
      </div>
      <p className="mt-6 text-[15px] text-teks-2">
        Sudah punya akun?{" "}
        <Link href="/masuk" className="rounded-sm text-aksen underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-aksen">
          Masuk
        </Link>
      </p>
    </div>
  );
}
