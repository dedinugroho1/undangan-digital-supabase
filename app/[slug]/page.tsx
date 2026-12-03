import type { Metadata } from "next";
import { io } from "next/cache";
import { Suspense } from "react";
import { Undangan } from "@/components/undangan";
import { FOTO_CONTOH, ambilTamuDariToken, ambilUndanganPublik } from "@/lib/data";
import { buatStempel } from "@/lib/keamanan";
import { ambilPengguna } from "@/lib/sesi";

const ROBOTS = { index: false, follow: false };

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await ambilUndanganPublik(slug);
  // Metadata undangan yang belum aktif tidak memuat nama, karena tamu juga tidak boleh melihatnya.
  if (!data || data.undangan.status !== "aktif") return { title: "Undangan Digital", robots: ROBOTS };
  const { undangan, galeri } = data;
  const judul = `Undangan Pernikahan ${undangan.mempelai1_nama ?? ""} dan ${undangan.mempelai2_nama ?? ""}`;
  const fotoPertama = galeri.find((f) => !f.is_contoh);
  return {
    title: judul,
    robots: ROBOTS,
    openGraph: { title: judul, images: fotoPertama ? [fotoPertama.url] : undefined },
  };
}

export default function HalamanUndangan({ params, searchParams }: PageProps<"/[slug]">) {
  return (
    <Suspense fallback={<div className="min-h-dvh bg-latar" aria-busy="true" />}>
      <IsiHalaman params={params} searchParams={searchParams} />
    </Suspense>
  );
}

function BelumTersedia() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-latar px-6 text-center">
      <h1 className="font-serif text-[32px] font-medium">Undangan belum tersedia.</h1>
      <p className="mt-3 max-w-[40ch] text-teks-2">Silakan hubungi pengirim undangan untuk memastikan link yang Anda terima.</p>
    </main>
  );
}

async function IsiHalaman({ params, searchParams }: Pick<PageProps<"/[slug]">, "params" | "searchParams">) {
  const [{ slug }, { tamu }] = await Promise.all([params, searchParams]);
  // Stempel waktu formulir dan status undangan harus dihitung per permintaan.
  await io();
  const data = await ambilUndanganPublik(slug);
  if (!data) return <BelumTersedia />;
  const { undangan: { owner_id: pemilik, ...undangan }, galeri, ucapan } = data;

  // Status diperiksa di server pada setiap permintaan: selain Aktif hanya untuk pemilik dan admin.
  const aktif = undangan.status === "aktif";
  if (!aktif) {
    const pengguna = await ambilPengguna();
    const boleh = pengguna !== null && (pengguna.id === pemilik || pengguna.role === "admin");
    if (!boleh) return <BelumTersedia />;
  }

  const token = typeof tamu === "string" ? tamu : null;
  const dataTamu = token ? await ambilTamuDariToken(undangan.id, token) : null;

  return (
    <Undangan
      undangan={undangan}
      galeri={galeri.length > 0 ? galeri : FOTO_CONTOH}
      ucapan={ucapan}
      namaTamu={dataTamu?.nama ?? null}
      bannerPreview={!aktif}
      kiriman={{ slug: undangan.link_slug, stempel: buatStempel(), tokenTamu: dataTamu ? token : null }}
    />
  );
}
