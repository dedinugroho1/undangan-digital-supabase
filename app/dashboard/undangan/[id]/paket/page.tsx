import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/dashboard/kepala-undangan";
import { ambilRiwayatTransaksi, ambilUndanganMilik } from "@/lib/data";
import { ambilMetodeAktif } from "@/lib/duitku";
import { dataIntiLengkap } from "@/lib/format";
import { ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { PilihPaket } from "./pilih-paket";

export const metadata: Metadata = { title: "Paket dan Pembayaran" };

export default function HalamanPaket({ params, searchParams }: PageProps<"/dashboard/undangan/[id]/paket">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function IsiHalaman({ params, searchParams }: Pick<PageProps<"/dashboard/undangan/[id]/paket">, "params" | "searchParams">) {
  const [{ id }, { paket }, pengguna] = await Promise.all([params, searchParams, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const [semuaPaket, riwayat, metodeAktif] = await Promise.all([
    ambilPaket(),
    ambilRiwayatTransaksi(undangan.id),
    ambilMetodeAktif().catch((error: unknown) => {
      console.error("Gagal membaca metode pembayaran Duitku", error);
      return null;
    }),
  ]);

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="paket" />
      <PilihPaket
        key={`${undangan.status}:${undangan.paket}`}
        undangan={undangan}
        semuaPaket={semuaPaket}
        riwayat={riwayat}
        metodeAktif={metodeAktif}
        paketAwal={typeof paket === "string" ? paket : null}
        intiLengkap={dataIntiLengkap(undangan)}
      />
    </>
  );
}
