import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { ambilDaftarUndangan } from "@/lib/data";
import { wajibPengantin } from "@/lib/sesi";

const AKHIRAN: Record<string, string> = { editor: "", tamu: "/tamu", rsvp: "/rsvp", ucapan: "/ucapan", paket: "/paket" };

// Pintasan menu samping: buka bagian yang dipilih pada undangan terbaru, atau ajak membuat undangan.
export default function HalamanPintasan({ params }: PageProps<"/dashboard/ke/[bagian]">) {
  return (
    <Suspense fallback={<div className="h-40" aria-busy="true" />}>
      <Arahkan params={params} />
    </Suspense>
  );
}

async function Arahkan({ params }: Pick<PageProps<"/dashboard/ke/[bagian]">, "params">) {
  const { bagian } = await params;
  if (!(bagian in AKHIRAN)) notFound();
  const pengguna = await wajibPengantin();
  const daftar = await ambilDaftarUndangan(pengguna.id);
  if (daftar.length === 0) redirect("/dashboard/undangan/baru");
  redirect(`/dashboard/undangan/${daftar[0].id}${AKHIRAN[bagian]}`);
  return null;
}
