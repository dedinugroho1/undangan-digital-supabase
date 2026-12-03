import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/kepala-undangan";
import { ambilGaleriMilik, ambilTransaksiTerakhir, ambilUndanganMilik } from "@/lib/data";
import { ambilMetodeAktif } from "@/lib/duitku";
import { wajibPengantin } from "@/lib/sesi";
import { FormulirEdit } from "./formulir-edit";

export default function HalamanEditUndangan({ params }: PageProps<"/dashboard/undangan/[id]">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: Pick<PageProps<"/dashboard/undangan/[id]">, "params">) {
  const [{ id }, pengguna] = await Promise.all([params, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const [galeri, transaksi, metodeAktif] = await Promise.all([
    ambilGaleriMilik(undangan.id),
    ambilTransaksiTerakhir(undangan.id),
    undangan.status === "aktif"
      ? []
      : ambilMetodeAktif().catch((error: unknown) => {
          console.error("Gagal membaca metode pembayaran Duitku", error);
          return null;
        }),
  ]);

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="edit" />
      {/* Kunci ikut status supaya formulir dimuat ulang saat pembayaran diterima. */}
      <FormulirEdit key={`${undangan.id}:${undangan.status}`} undangan={undangan} galeri={galeri} transaksi={transaksi} metodeAktif={metodeAktif} />
    </>
  );
}
