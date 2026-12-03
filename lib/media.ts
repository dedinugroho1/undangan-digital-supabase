import "server-only";
import { ambilKatalogTema, ambilMusik, ambilPaket } from "@/lib/konten";
import { ambilTema } from "@/lib/tema/registry";
import type { Invitation } from "@/lib/types";

function urlBucket(bucket: "galeri" | "musik", path: string | null): string | null {
  return path ? `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/${bucket}/${path}` : null;
}

// Musik: unggahan sendiri (Eksklusif), lalu pilihan library, lalu musik bawaan tema.
// Berkas library ada di public/music; bila belum diunduh, pemutar menyembunyikan diri.
export async function mediaUndangan(undangan: Pick<Invitation, "tema" | "paket" | "musik_slug" | "musik_upload_path" | "cover_path" | "mempelai1_foto_path" | "mempelai2_foto_path">) {
  const [musik, katalog, paket] = await Promise.all([ambilMusik(), ambilKatalogTema(), ambilPaket()]);
  const fitur = paket.find((p) => p.kode === undangan.paket);
  const bawaanTema = katalog.find((t) => t.slug === undangan.tema)?.musik ?? ambilTema(undangan.tema).musik;
  // Pilihan musik library dan unggahan sendiri hanya berlaku bila paketnya mendukung.
  const pilihan = fitur?.pilih_musik ? undangan.musik_slug : null;
  const trek = musik.find((m) => m.slug === (pilihan ?? bawaanTema));
  const unggahan = fitur?.upload_musik ? urlBucket("musik", undangan.musik_upload_path) : null;
  const urlMusik = unggahan ?? (trek ? `/music/${trek.berkas}` : null);
  const tanpaWatermark = fitur?.tanpa_watermark ?? false;
  return {
    media: {
      musik: urlMusik,
      cover: urlBucket("galeri", undangan.cover_path),
      foto1: urlBucket("galeri", undangan.mempelai1_foto_path),
      foto2: urlBucket("galeri", undangan.mempelai2_foto_path),
    },
    watermark: !tanpaWatermark,
    ceritaAktif: fitur?.kode !== "basic",
  };
}
