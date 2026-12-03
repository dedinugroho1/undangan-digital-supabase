import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/kepala-undangan";
import { ambilTamuMilik, ambilUndanganMilik } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";
import { PembuatLink } from "./pembuat-link";

export default function HalamanLinkTamu({ params }: PageProps<"/dashboard/undangan/[id]/tamu">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} />
    </Suspense>
  );
}

async function IsiHalaman({ params }: Pick<PageProps<"/dashboard/undangan/[id]/tamu">, "params">) {
  const [{ id }, pengguna] = await Promise.all([params, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const tamu = await ambilTamuMilik(undangan.id);
  const domain = process.env.APP_URL ?? "http://localhost:3000";

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="tamu" />
      <PembuatLink tamuAwal={tamu} dasarLink={`${domain}/${undangan.link_slug}`} invitationId={undangan.id} />
    </>
  );
}
