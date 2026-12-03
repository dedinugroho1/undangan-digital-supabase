import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/dashboard/kepala-undangan";
import { ambilRsvpDanUcapan, ambilUndanganMilik } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";
import { RekapRsvp } from "./rekap-rsvp";

export const metadata: Metadata = { title: "RSVP" };

export default function HalamanRsvp({ params }: PageProps<"/dashboard/undangan/[id]/rsvp">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: Pick<PageProps<"/dashboard/undangan/[id]/rsvp">, "params">) {
  const [{ id }, pengguna] = await Promise.all([params, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const { rsvp } = await ambilRsvpDanUcapan(undangan.id);
  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="rsvp" />
      <RekapRsvp rsvp={rsvp} namaBerkas={`rsvp-${undangan.link_slug}.csv`} />
    </>
  );
}
