import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { FOTO_CONTOH } from "@/lib/contoh-tema";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import type { Foto, Guest, Invitation, Rsvp, Transaction, Wish } from "@/lib/types";

export const KOLOM_UNDANGAN =
  "id, owner_id, link_slug, tema, status, mempelai1_nama, mempelai1_panggilan, mempelai1_ayah, mempelai1_ibu, mempelai2_nama, mempelai2_panggilan, mempelai2_ayah, mempelai2_ibu, akad_waktu, akad_lokasi, akad_maps_url, resepsi_waktu, resepsi_lokasi, resepsi_maps_url, rekening_bank, rekening_nomor, rekening_atas_nama, " +
  "paket, musik_slug, musik_upload_path, musik_mulai, auto_scroll, auto_scroll_kecepatan, zona_waktu, cover_path, mempelai1_foto_path, mempelai2_foto_path, " +
  "mempelai1_instagram, mempelai2_instagram, tampilkan_ayat, ayat_teks, ayat_sumber, cerita, acara_tambahan, turut_mengundang, video_url, " +
  "ewallet_nama, ewallet_nomor, ewallet_atas_nama, kado_penerima, kado_alamat, dress_code, section_tersembunyi, urutan_section, created_at, updated_at";

export const KOLOM_UCAPAN = "id, invitation_id, nama, pesan, kehadiran, disematkan, disembunyikan, created_at";

export { FOTO_CONTOH };

export const tagUndangan = (slug: string) => `undangan:${slug}`;

type BarisGaleri = { id: string; invitation_id: string; storage_path: string; is_contoh: boolean; urutan: number };

export function keFoto(baris: BarisGaleri): Foto {
  // Foto contoh disimpan sebagai path statis di /public, foto unggahan sebagai path di bucket galeri.
  const url = baris.is_contoh
    ? baris.storage_path
    : `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/galeri/${baris.storage_path}`;
  return { id: baris.id, invitation_id: baris.invitation_id, url, is_contoh: baris.is_contoh, urutan: baris.urutan };
}

function gagal(konteks: string, error: { message: string; code?: string }): never {
  console.error(konteks, error.code, error.message);
  throw new Error(`${konteks}. Coba muat ulang halaman.`);
}

export type DataPublik = { undangan: Invitation; galeri: Foto[]; ucapan: Wish[] };

// Data undangan publik di-cache 60 detik dan dibersihkan lewat updateTag saat data atau status berubah.
// Status tetap ikut dibaca agar pemeriksaan Aktif atau pemilik dilakukan di halaman setiap permintaan.
export async function ambilUndanganPublik(slug: string): Promise<DataPublik | null> {
  "use cache";
  cacheLife({ stale: 60, revalidate: 60, expire: 300 });
  cacheTag(tagUndangan(slug));

  const admin = buatClientAdmin();
  const { data: undangan, error } = await admin.from("invitations").select(KOLOM_UNDANGAN).eq("link_slug", slug).maybeSingle<Invitation>();
  if (error) gagal("Gagal membaca undangan", error);
  if (!undangan) return null;

  const [galeri, ucapan] = await Promise.all([
    admin.from("galeri").select("id, invitation_id, storage_path, is_contoh, urutan").eq("invitation_id", undangan.id).order("urutan"),
    admin
      .from("wishes")
      .select(KOLOM_UCAPAN)
      .eq("invitation_id", undangan.id)
      .eq("disembunyikan", false)
      .order("disematkan", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(200),
  ]);
  if (galeri.error) gagal("Gagal membaca galeri", galeri.error);
  if (ucapan.error) gagal("Gagal membaca ucapan", ucapan.error);

  return { undangan, galeri: (galeri.data as BarisGaleri[]).map(keFoto), ucapan: ucapan.data as Wish[] };
}

export async function ambilTamuDariToken(invitationId: string, token: string): Promise<Pick<Guest, "id" | "nama"> | null> {
  if (!/^[A-Za-z0-9]{10}$/.test(token)) return null;
  const { data, error } = await buatClientAdmin().from("guests").select("id, nama").eq("token", token).eq("invitation_id", invitationId).maybeSingle();
  if (error) gagal("Gagal membaca tamu", error);
  return data;
}

// Data dashboard selalu dibaca dengan sesi pengantin sehingga RLS ikut membatasi, ditambah cek pemilik di kode.
export async function ambilUndanganMilik(id: string, ownerId: string): Promise<Invitation | null> {
  if (!/^[0-9a-f-]{36}$/.test(id)) return null;
  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("invitations").select(KOLOM_UNDANGAN).eq("id", id).eq("owner_id", ownerId).maybeSingle<Invitation>();
  if (error) gagal("Gagal membaca undangan", error);
  return data;
}

export const KOLOM_TRANSAKSI = "id, invitation_id, owner_id, order_id, jumlah, status, metode, payment_url, paket, jenis, kupon, diskon, catatan_admin, paid_at, created_at";

export async function ambilRiwayatTransaksi(invitationId: string): Promise<Transaction[]> {
  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("transactions").select(KOLOM_TRANSAKSI).eq("invitation_id", invitationId).order("created_at", { ascending: false });
  if (error) gagal("Gagal membaca riwayat transaksi", error);
  return data as Transaction[];
}

export async function ambilTransaksiTerakhir(invitationId: string): Promise<Transaction | null> {
  const supabase = await buatClientServer();
  const { data, error } = await supabase
    .from("transactions")
    .select(KOLOM_TRANSAKSI)
    .eq("invitation_id", invitationId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle<Transaction>();
  if (error) gagal("Gagal membaca transaksi", error);
  return data;
}

export async function ambilDaftarUndangan(ownerId: string): Promise<Invitation[]> {
  const supabase = await buatClientServer();
  const { data, error } = await supabase
    .from("invitations")
    .select(KOLOM_UNDANGAN)
    .eq("owner_id", ownerId)
    .order("created_at", { ascending: false })
    .overrideTypes<Invitation[], { merge: false }>();
  if (error) gagal("Gagal membaca daftar undangan", error);
  return data as Invitation[];
}

export async function ambilGaleriMilik(invitationId: string): Promise<Foto[]> {
  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("galeri").select("id, invitation_id, storage_path, is_contoh, urutan").eq("invitation_id", invitationId).order("urutan");
  if (error) gagal("Gagal membaca galeri", error);
  return (data as BarisGaleri[]).map(keFoto);
}

export async function ambilTamuMilik(invitationId: string): Promise<Guest[]> {
  const supabase = await buatClientServer();
  const { data, error } = await supabase.from("guests").select("id, invitation_id, nama, token, grup, dikirim_at, dibuka_at, dibuka_kali, created_at").eq("invitation_id", invitationId).order("created_at").order("nama");
  if (error) gagal("Gagal membaca daftar tamu", error);
  return data as Guest[];
}

export async function ambilRsvpDanUcapan(invitationId: string): Promise<{ rsvp: Rsvp[]; ucapan: Wish[] }> {
  const supabase = await buatClientServer();
  const [rsvp, ucapan] = await Promise.all([
    supabase.from("rsvps").select("id, invitation_id, nama, kehadiran, jumlah_tamu, created_at").eq("invitation_id", invitationId).order("created_at", { ascending: false }),
    supabase.from("wishes").select(KOLOM_UCAPAN).eq("invitation_id", invitationId).order("disematkan", { ascending: false }).order("created_at", { ascending: false }),
  ]);
  if (rsvp.error) gagal("Gagal membaca RSVP", rsvp.error);
  if (ucapan.error) gagal("Gagal membaca ucapan", ucapan.error);
  return { rsvp: rsvp.data as Rsvp[], ucapan: ucapan.data as Wish[] };
}
