import { Suspense } from "react";
import { KepalaAdmin, MemuatAdmin } from "@/components/admin/kepala";
import { ambilPengaturan } from "@/lib/konten";
import { wajibAdmin } from "@/lib/sesi";
import { FormulirPengaturan } from "./formulir-pengaturan";

export const metadata = { title: "Pengaturan" };

export default function HalamanPengaturan() {
  return (
    <>
      <KepalaAdmin judul="Pengaturan" deskripsi="Identitas brand, kontak admin, dan template pesan WhatsApp." />
      <Suspense fallback={<MemuatAdmin />}>
        <IsiPengaturan />
      </Suspense>
    </>
  );
}

async function IsiPengaturan() {
  await wajibAdmin();
  const p = await ambilPengaturan();
  return <FormulirPengaturan brand={p.brand} whatsapp={p.whatsapp_admin} template={p.template_wa} duitkuSandbox={(process.env.DUITKU_BASE_URL ?? "").includes("sandbox")} />;
}
