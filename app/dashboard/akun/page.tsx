import type { Metadata } from "next";
import { Suspense } from "react";
import { MemuatHalaman } from "@/components/dashboard/kepala-undangan";
import { wajibPengantin } from "@/lib/sesi";
import { FormulirAkun } from "./formulir-akun";

export const metadata: Metadata = { title: "Akun" };

export default function HalamanAkun() {
  return (
    <>
      <h1 className="font-serif text-[34px] leading-tight font-medium">Akun</h1>
      <p className="mt-1 mb-6 text-teks-2">Ubah nama profil dan password Anda.</p>
      <Suspense fallback={<MemuatHalaman />}>
        <IsiAkun />
      </Suspense>
    </>
  );
}

async function IsiAkun() {
  const pengguna = await wajibPengantin();
  return <FormulirAkun nama={pengguna.nama} email={pengguna.email} />;
}
