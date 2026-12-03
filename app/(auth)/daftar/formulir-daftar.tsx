"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useActionState } from "react";
import { Banner } from "@/components/ui/banner";
import { Input } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { daftar, type HasilAuth } from "@/lib/aksi/auth";
import { BATAS } from "@/lib/validasi";

export function FormulirDaftar() {
  const tema = useSearchParams().get("tema") ?? "";
  const [hasil, aksi, memuat] = useActionState<HasilAuth, FormData>(daftar, {});

  return (
    <form action={aksi} noValidate className="flex flex-col gap-5">
      <input type="hidden" name="tema" value={tema} />
      {hasil.umum ? (
        <Banner jenis="error">
          {hasil.umum}{" "}
          {hasil.emailTerdaftar ? (
            <Link href="/masuk" className="font-medium underline underline-offset-4">
              Masuk sekarang
            </Link>
          ) : null}
        </Banner>
      ) : null}
      <Input id="nama" name="nama" label="Nama lengkap" autoComplete="name" maxLength={BATAS.namaAkun} defaultValue={hasil.nilai?.nama} error={hasil.error?.nama} />
      <Input id="email" name="email" type="email" label="Email" autoComplete="email" defaultValue={hasil.nilai?.email} error={hasil.error?.email} />
      <Input id="password" name="password" type="password" label="Password" autoComplete="new-password" petunjuk="Minimal 8 karakter." error={hasil.error?.password} />
      <Tombol type="submit" memuat={memuat} className="mt-1">
        {memuat ? "Membuat akun..." : "Daftar"}
      </Tombol>
    </form>
  );
}
