"use client";

import { useActionState } from "react";
import { Banner } from "@/components/ui/banner";
import { Input } from "@/components/ui/input";
import { Tombol } from "@/components/ui/tombol";
import { masuk, type HasilAuth } from "@/lib/aksi/auth";

export function FormulirMasuk() {
  const [hasil, aksi, memuat] = useActionState<HasilAuth, FormData>(masuk, {});

  return (
    <form action={aksi} noValidate className="flex flex-col gap-5">
      {hasil.umum ? <Banner jenis="error">{hasil.umum}</Banner> : null}
      <Input id="email" name="email" type="email" label="Email" autoComplete="email" defaultValue={hasil.nilai?.email} error={hasil.error?.email} />
      <Input id="password" name="password" type="password" label="Password" autoComplete="current-password" error={hasil.error?.password} />
      <Tombol type="submit" memuat={memuat} className="mt-1">
        {memuat ? "Memeriksa..." : "Masuk"}
      </Tombol>
    </form>
  );
}
