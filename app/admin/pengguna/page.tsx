import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { ambilDaftarPengguna } from "@/lib/admin/data";
import { wajibAdmin } from "@/lib/sesi";
import { TabelPengguna } from "./tabel-pengguna";

export const metadata = { title: "Pengguna" };

export default function HalamanPengguna() {
  return (
    <>
      <KepalaAdmin judul="Pengguna" deskripsi="Cari akun, blokir penyalahgunaan, dan reset password." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiPengguna />
      </Suspense>
    </>
  );
}

async function IsiPengguna() {
  const [saya, daftar] = await Promise.all([wajibAdmin(), ambilDaftarPengguna()]);
  return <TabelPengguna baris={daftar} saya={saya.id} />;
}
