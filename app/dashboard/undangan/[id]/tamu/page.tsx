import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/dashboard/kepala-undangan";
import { ambilTamuMilik, ambilUndanganMilik } from "@/lib/data";
import { ambilPengaturan } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { KelolaTamu } from "./kelola-tamu";

export const metadata: Metadata = { title: "Tamu dan Kirim" };

export default function HalamanTamu({ params }: PageProps<"/dashboard/undangan/[id]/tamu">) {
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
  const [tamu, pengaturan] = await Promise.all([ambilTamuMilik(undangan.id), ambilPengaturan()]);

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="tamu" />
      <KelolaTamu
        invitationId={undangan.id}
        tamuAwal={tamu}
        dasarLink={`${process.env.APP_URL ?? "http://localhost:3000"}/${undangan.link_slug}`}
        templateBawaan={pengaturan.template_wa}
        aktif={undangan.status === "aktif"}
      />
    </>
  );
}
