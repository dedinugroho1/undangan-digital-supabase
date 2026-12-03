import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/dashboard/kepala-undangan";
import { ambilRsvpDanUcapan, ambilUndanganMilik } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";
import { KelolaUcapan } from "./kelola-ucapan";

export const metadata: Metadata = { title: "Buku Ucapan" };

export default function HalamanUcapan({ params }: PageProps<"/dashboard/undangan/[id]/ucapan">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: Pick<PageProps<"/dashboard/undangan/[id]/ucapan">, "params">) {
  const [{ id }, pengguna] = await Promise.all([params, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const { ucapan } = await ambilRsvpDanUcapan(undangan.id);
  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="ucapan" />
      <KelolaUcapan awal={ucapan} />
    </>
  );
}
