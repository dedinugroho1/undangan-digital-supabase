import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { ambilDaftarPengguna } from "@/lib/admin/data";
import { wajibAdmin } from "@/lib/sesi";
import { KelolaPeran } from "./kelola-peran";

export const metadata = { title: "Admin dan Peran" };

export default function HalamanPeran() {
  return (
    <>
      <KepalaAdmin judul="Admin dan Peran" deskripsi="Atur siapa yang bisa masuk ke panel admin." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiPeran />
      </Suspense>
    </>
  );
}

async function IsiPeran() {
  const [saya, daftar] = await Promise.all([wajibAdmin(), ambilDaftarPengguna()]);
  return <KelolaPeran baris={daftar} saya={saya.id} />;
}
