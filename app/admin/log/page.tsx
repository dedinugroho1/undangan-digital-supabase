import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { gagalBaca, klienAdmin } from "@/lib/admin/data";
import { TabelLog, type BarisLog } from "./tabel-log";

export const metadata = { title: "Log Aktivitas" };

const BATAS = 500;

export default function HalamanLog() {
  return (
    <>
      <KepalaAdmin judul="Log Aktivitas" deskripsi={`Jejak setiap perubahan yang dilakukan admin. Menampilkan ${BATAS} aktivitas terbaru.`} />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiLog />
      </Suspense>
    </>
  );
}

async function IsiLog() {
  const klien = await klienAdmin();
  const { data, error } = await klien
    .from("admin_logs")
    .select("id, aksi, target, detail, created_at, profiles(nama)")
    .order("created_at", { ascending: false })
    .limit(BATAS)
    .returns<{ id: string; aksi: string; target: string | null; detail: Record<string, unknown>; created_at: string; profiles: { nama: string } | null }[]>();
  if (error) gagalBaca("Gagal membaca log", error);
  const baris: BarisLog[] = data.map((l) => ({
    id: l.id,
    aksi: l.aksi,
    target: l.target ?? "",
    detail: Object.entries(l.detail ?? {})
      .map(([k, v]) => `${k}: ${String(v)}`)
      .join(", "),
    admin: l.profiles?.nama ?? "Admin terhapus",
    waktu: l.created_at,
  }));
  return <TabelLog baris={baris} />;
}
