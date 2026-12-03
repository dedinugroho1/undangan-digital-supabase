import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { Undangan } from "@/components/undangan/undangan";
import { CONTOH_TEMA } from "@/lib/contoh-tema";
import { mediaUndangan } from "@/lib/media";
import { adalahSlugTema, SLUG_TEMA, TEMA } from "@/lib/tema/registry";

export function generateStaticParams() {
  return SLUG_TEMA.map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/tema/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  if (!adalahSlugTema(slug)) return {};
  const tema = TEMA[slug];
  return {
    title: `Demo Tema ${tema.nama}`,
    description: `${tema.deskripsi} Lihat contoh undangan lengkap dengan musik dan auto scroll.`,
    alternates: { canonical: `/tema/${slug}` },
  };
}

// Demo tema memakai data contoh tetap; formulir RSVP dan ucapan tidak bisa dikirim.
export default function HalamanDemoTema({ params }: PageProps<"/tema/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-latar" aria-busy="true" />}>
      <IsiDemo params={params} />
    </Suspense>
  );
}

async function IsiDemo({ params }: Pick<PageProps<"/tema/[slug]">, "params">) {
  const { slug } = await params;
  if (!adalahSlugTema(slug)) notFound();
  const undangan = { ...CONTOH_TEMA.undangan, tema: slug };
  const { media } = await mediaUndangan(undangan);
  return (
    <main>
      <Undangan
        undangan={undangan}
        galeri={CONTOH_TEMA.galeri}
        ucapan={CONTOH_TEMA.ucapan}
        namaTamu="Bapak Dedi Kurniawan"
        media={media}
        watermark={false}
        modeContoh
        demo={{ hrefPakai: `/daftar?tema=${slug}` }}
      />
    </main>
  );
}
