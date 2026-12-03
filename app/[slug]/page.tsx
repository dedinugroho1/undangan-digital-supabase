import type { Metadata } from "next";
import { io } from "next/cache";
import { after } from "next/server";
import { Suspense } from "react";
import { Undangan } from "@/components/undangan/undangan";
import { FOTO_CONTOH, ambilTamuDariToken, ambilUndanganPublik } from "@/lib/data";
import { buatStempel } from "@/lib/keamanan";
import { mediaUndangan } from "@/lib/media";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { formatTanggal } from "@/lib/format";
import { ambilPengguna } from "@/lib/sesi";

const ROBOTS = { index: false, follow: false };

export async function generateMetadata({ params }: PageProps<"/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const data = await ambilUndanganPublik(slug);
  // Metadata undangan yang belum aktif tidak memuat nama, karena tamu juga tidak boleh melihatnya.
  if (!data || data.undangan.status !== "aktif") return { title: { absolute: "Undangan Digital" }, robots: ROBOTS };
  const { undangan } = data;
  const judul = `Undangan Pernikahan ${undangan.mempelai1_nama ?? ""} dan ${undangan.mempelai2_nama ?? ""}`;
  const tanggal = undangan.akad_waktu ? formatTanggal(undangan.akad_waktu, undangan.zona_waktu) : "";
  const deskripsi = `Kami mengundang Anda untuk hadir di hari bahagia kami${tanggal ? `, ${tanggal}` : ""}. Buka undangan untuk detail acara.`;
  return {
    title: { absolute: judul },
    description: deskripsi,
    robots: ROBOTS,
    openGraph: { title: judul, description: deskripsi, type: "website" },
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
  const [{ slug }, { tamu, pratinjau }] = await Promise.all([params, searchParams]);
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
  const [dataTamu, { media, watermark, ceritaAktif }] = await Promise.all([token ? ambilTamuDariToken(undangan.id, token) : null, mediaUndangan(undangan)]);

  // Status "Dibuka" di daftar tamu dicatat setelah respons terkirim agar tidak memperlambat halaman.
  if (dataTamu && aktif && !pratinjau) {
    after(async () => {
      const admin = buatClientAdmin();
      const { data } = await admin.from("guests").select("dibuka_at, dibuka_kali").eq("id", dataTamu.id).single();
      if (!data) return;
      const { error } = await admin
        .from("guests")
        .update({ dibuka_at: data.dibuka_at ?? new Date().toISOString(), dibuka_kali: data.dibuka_kali + 1 })
        .eq("id", dataTamu.id);
      if (error) console.error("Gagal mencatat tamu membuka undangan", error.code, error.message);
    });
  }

  return (
    <Undangan
      undangan={ceritaAktif ? undangan : { ...undangan, cerita: [] }}
      galeri={galeri.length > 0 ? galeri : FOTO_CONTOH}
      ucapan={ucapan}
      namaTamu={dataTamu?.nama ?? null}
      media={media}
      watermark={watermark}
      bannerPreview={!aktif && !pratinjau}
      pratinjau={pratinjau === "1"}
      kiriman={{ slug: undangan.link_slug, stempel: buatStempel(), tokenTamu: dataTamu ? token : null }}
    />
  );
}
