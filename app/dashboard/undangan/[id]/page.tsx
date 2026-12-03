import type { Metadata } from "next";
import { Suspense } from "react";
import { KepalaUndangan, MemuatHalaman, UndanganTidakDitemukan } from "@/components/dashboard/kepala-undangan";
import { ambilGaleriMilik, ambilUndanganMilik } from "@/lib/data";
import { ambilMusik, ambilPaket } from "@/lib/konten";
import { wajibPengantin } from "@/lib/sesi";
import { Editor } from "./editor/editor";
import { TAB_EDITOR, type KunciTab } from "./editor/tab";

export const metadata: Metadata = { title: "Editor Undangan" };

export default function HalamanEditor({ params, searchParams }: PageProps<"/dashboard/undangan/[id]">) {
  return (
    <Suspense fallback={<MemuatHalaman />}>
      <IsiHalaman params={params} searchParams={searchParams} />
    </Suspense>
  );
}

async function IsiHalaman({ params, searchParams }: Pick<PageProps<"/dashboard/undangan/[id]">, "params" | "searchParams">) {
  const [{ id }, { tab, baru }, pengguna] = await Promise.all([params, searchParams, wajibPengantin()]);
  const undangan = await ambilUndanganMilik(id, pengguna.id);
  if (!undangan) return <UndanganTidakDitemukan />;
  const [galeri, semuaPaket, musik] = await Promise.all([ambilGaleriMilik(undangan.id), ambilPaket(), ambilMusik()]);
  const tabAwal: KunciTab = TAB_EDITOR.find((t) => t.kunci === tab)?.kunci ?? "mempelai";

  return (
    <>
      <KepalaUndangan undangan={undangan} aktif="editor" />
      <Editor undangan={undangan} semuaPaket={semuaPaket} musik={musik} galeri={galeri} tabAwal={tabAwal} baru={baru === "1"} />
    </>
  );
}
