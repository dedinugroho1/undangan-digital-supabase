"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition, type FormEvent } from "react";
import { Banner } from "@/components/ui/banner";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { Tombol } from "@/components/ui/tombol";
import { ubahNama, ubahPassword, type HasilAkun } from "@/lib/aksi/akun";
import { BATAS } from "@/lib/validasi";

export function FormulirAkun({ nama: namaAwal, email }: { nama: string; email: string }) {
  const router = useRouter();
  const toast = useToast();
  const [nama, setNama] = useState(namaAwal);
  const [hasilNama, setHasilNama] = useState<HasilAkun>({});
  const [hasilPass, setHasilPass] = useState<HasilAkun>({});
  const [memuatNama, mulaiNama] = useTransition();
  const [memuatPass, mulaiPass] = useTransition();

  function simpanNama(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    mulaiNama(async () => {
      try {
        const hasil = await ubahNama(nama);
        setHasilNama(hasil);
        if (hasil.ok) {
          toast("Nama disimpan.");
          router.refresh();
        }
      } catch {
        setHasilNama({ error: "Koneksi terputus. Coba lagi." });
      }
    });
  }

  function simpanPassword(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    const data = new FormData(form);
    const baru = String(data.get("baru") ?? "");
    if (baru !== String(data.get("ulang") ?? "")) return setHasilPass({ errors: { ulang: "Ulangi password baru dengan sama persis." } });
    mulaiPass(async () => {
      try {
        const hasil = await ubahPassword(String(data.get("lama") ?? ""), baru);
        setHasilPass(hasil);
        if (hasil.ok) {
          form.reset();
          toast("Password diganti.");
        }
      } catch {
        setHasilPass({ error: "Koneksi terputus. Coba lagi." });
      }
    });
  }

  return (
    <div className="grid gap-5 lg:grid-cols-2">
      <form onSubmit={simpanNama} noValidate className="flex flex-col gap-4 rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
        <h2 className="font-serif text-[22px]">Profil</h2>
        <Input id="nama" label="Nama" value={nama} onChange={(e) => setNama(e.target.value)} maxLength={60} autoComplete="name" error={hasilNama.errors?.nama} />
        <Input id="email" label="Email" value={email} disabled petunjuk="Email dipakai untuk masuk dan tidak bisa diubah." />
        {hasilNama.error ? <Banner jenis="error">{hasilNama.error}</Banner> : null}
        <Tombol type="submit" memuat={memuatNama} disabled={nama.trim() === namaAwal} className="self-start">
          Simpan Nama
        </Tombol>
      </form>

      <form onSubmit={simpanPassword} noValidate className="flex flex-col gap-4 rounded-2xl border border-garis bg-permukaan px-5 py-5 shadow-lembut sm:px-6">
        <h2 className="font-serif text-[22px]">Ganti password</h2>
        <Input id="lama" name="lama" type="password" label="Password sekarang" autoComplete="current-password" error={hasilPass.errors?.lama} />
        <Input id="baru" name="baru" type="password" label="Password baru" autoComplete="new-password" petunjuk={`Minimal ${BATAS.password} karakter.`} error={hasilPass.errors?.baru} />
        <Input id="ulang" name="ulang" type="password" label="Ulangi password baru" autoComplete="new-password" error={hasilPass.errors?.ulang} />
        {hasilPass.error ? <Banner jenis="error">{hasilPass.error}</Banner> : null}
        <Tombol type="submit" memuat={memuatPass} className="self-start">
          Ganti Password
        </Tombol>
      </form>
    </div>
  );
}
