"use server";

import { randomInt } from "node:crypto";
import { updateTag } from "next/cache";
import { KOLEKSI, periksaBaris, type NamaKoleksi } from "@/lib/admin/koleksi";
import { tagUndangan } from "@/lib/data";
import { teksAcak } from "@/lib/keamanan";
import { TAG_KONTEN } from "@/lib/konten";
import { wajibAdmin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import type { Profile, StatusUndangan } from "@/lib/types";

export type HasilAdmin = { ok?: boolean; error?: string; errors?: Record<string, string>; sandi?: string };

const TIDAK_BOLEH: HasilAdmin = { error: "Anda tidak memiliki akses." };

// Dua lapis pemeriksaan: peran di profil, lalu fungsi is_admin() di database dengan sesi pengguna.
async function pastikanAdmin(): Promise<Profile | null> {
  const admin = await wajibAdmin();
  const supabase = await buatClientServer();
  const { data, error } = await supabase.rpc("is_admin");
  if (error || data !== true) {
    console.warn("Penolakan aksi admin", { pengguna: admin.id });
    return null;
  }
  return admin;
}

// Setiap aksi admin dicatat di admin_logs; kegagalan mencatat tidak membatalkan aksi.
async function catat(adminId: string, aksi: string, target: string, detail: Record<string, unknown> = {}) {
  const { error } = await buatClientAdmin().from("admin_logs").insert({ admin_id: adminId, aksi, target: target.slice(0, 120), detail });
  if (error) console.error("Gagal mencatat log admin", aksi, error.message);
}

function gagal(konteks: string, error: { message: string; code?: string }): HasilAdmin {
  console.error(konteks, error.code, error.message);
  return { error: `${konteks}. Coba lagi.` };
}

export async function ubahStatusUndangan(invitationId: string, aktifkan: boolean): Promise<HasilAdmin & { status?: StatusUndangan }> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  // Nonaktifkan mengembalikan status ke Draft.
  const status: StatusUndangan = aktifkan ? "aktif" : "draft";
  const { data, error } = await buatClientAdmin().from("invitations").update({ status }).eq("id", invitationId).select("link_slug").maybeSingle();
  if (error) return gagal("Status belum bisa diubah", error);
  if (!data) return { error: "Undangan tidak ditemukan." };
  await catat(admin.id, aktifkan ? "aktifkan_undangan" : "nonaktifkan_undangan", data.link_slug);
  updateTag(tagUndangan(data.link_slug));
  return { ok: true, status };
}

// Blokir memakai larangan masuk dari Supabase Auth, sehingga sesi tidak bisa diperpanjang.
export async function blokirPengguna(userId: string, blokir: boolean): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  if (userId === admin.id) return { error: "Anda tidak bisa memblokir akun sendiri." };
  const klien = buatClientAdmin();
  const { error: errorAuth } = await klien.auth.admin.updateUserById(userId, { ban_duration: blokir ? "876000h" : "none" });
  if (errorAuth) return gagal("Status blokir belum bisa diubah", errorAuth);
  const { error } = await klien.from("profiles").update({ diblokir: blokir }).eq("id", userId);
  if (error) return gagal("Status blokir belum tersimpan", error);
  await catat(admin.id, blokir ? "blokir_pengguna" : "buka_blokir_pengguna", userId);
  return { ok: true };
}

// Password sementara ditampilkan sekali ke admin untuk diteruskan ke pengguna.
export async function resetPassword(userId: string): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const sandi = `${teksAcak(6, "ABCDEFGHJKLMNPQRSTUVWXYZ")}${randomInt(1000, 9999)}${teksAcak(2, "abcdefghjkmnpqrstuvwxyz")}`;
  const { error } = await buatClientAdmin().auth.admin.updateUserById(userId, { password: sandi });
  if (error) return gagal("Password belum bisa direset", error);
  await catat(admin.id, "reset_password", userId);
  return { ok: true, sandi };
}

export async function ubahPeran(userId: string, peran: "admin" | "pengantin"): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  if (userId === admin.id) return { error: "Anda tidak bisa mengubah peran akun sendiri." };
  if (peran !== "admin" && peran !== "pengantin") return { error: "Peran tidak dikenal." };
  const { error } = await buatClientAdmin().from("profiles").update({ role: peran }).eq("id", userId);
  if (error) return gagal("Peran belum bisa diubah", error);
  await catat(admin.id, peran === "admin" ? "jadikan_admin" : "cabut_admin", userId);
  return { ok: true };
}

export async function moderasiUcapan(ucapanId: string, aksi: "sembunyikan" | "tampilkan" | "hapus"): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const klien = buatClientAdmin();
  const { data: ucapan, error: errorBaca } = await klien.from("wishes").select("id, nama, invitations(link_slug)").eq("id", ucapanId).maybeSingle<{ id: string; nama: string; invitations: { link_slug: string } | null }>();
  if (errorBaca) return gagal("Ucapan belum bisa dibaca", errorBaca);
  if (!ucapan) return { error: "Ucapan tidak ditemukan." };
  const { error } = aksi === "hapus" ? await klien.from("wishes").delete().eq("id", ucapanId) : await klien.from("wishes").update({ disembunyikan: aksi === "sembunyikan" }).eq("id", ucapanId);
  if (error) return gagal("Ucapan belum bisa diubah", error);
  await catat(admin.id, `${aksi}_ucapan`, ucapan.invitations?.link_slug ?? ucapanId, { nama: ucapan.nama });
  if (ucapan.invitations) updateTag(tagUndangan(ucapan.invitations.link_slug));
  return { ok: true };
}

// Konfirmasi manual memakai fungsi tandai_lunas yang sama dengan callback Duitku, jadi paket dan kupon ikut diproses.
export async function konfirmasiManual(orderId: string, catatan: string): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const alasan = String(catatan ?? "").trim();
  if (alasan.length < 5 || alasan.length > 300) return { errors: { catatan: "Tulis alasan 5 sampai 300 karakter, misalnya bukti transfer." } };
  const klien = buatClientAdmin();
  const { data: slug, error } = await klien.rpc("tandai_lunas", { p_order_id: orderId, p_reference: `MANUAL-${admin.id.slice(0, 8)}`, p_metode: null });
  if (error) return gagal("Transaksi belum bisa dikonfirmasi", error);
  if (!slug) return { error: "Transaksi tidak ditemukan atau tidak berstatus Menunggu." };
  const { error: errorCatat } = await klien.from("transactions").update({ catatan_admin: alasan }).eq("order_id", orderId);
  if (errorCatat) console.error("Gagal menyimpan catatan admin", orderId, errorCatat.message);
  await catat(admin.id, "konfirmasi_manual", orderId, { alasan });
  updateTag(tagUndangan(String(slug)));
  return { ok: true };
}

// Refund hanya penanda pembukuan; pengembalian dana dilakukan di luar aplikasi.
export async function tandaiRefund(orderId: string, catatan: string): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const alasan = String(catatan ?? "").trim();
  if (alasan.length < 5 || alasan.length > 300) return { errors: { catatan: "Tulis alasan refund 5 sampai 300 karakter." } };
  const { data, error } = await buatClientAdmin().from("transactions").update({ status: "refund", catatan_admin: alasan }).eq("order_id", orderId).eq("status", "lunas").select("id");
  if (error) return gagal("Transaksi belum bisa ditandai refund", error);
  if (data.length === 0) return { error: "Hanya transaksi Lunas yang bisa ditandai refund." };
  await catat(admin.id, "tandai_refund", orderId, { alasan });
  return { ok: true };
}

export async function simpanKoleksi(nama: NamaKoleksi, masukan: Record<string, unknown>, kunciLama: string | null): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const skema = KOLEKSI[nama];
  if (!skema) return { error: "Data tidak dikenal." };
  if (!kunciLama && !skema.bolehBuat) return { error: "Data ini tidak bisa ditambah dari panel." };
  const hasil = periksaBaris(skema, masukan);
  if ("errors" in hasil) return { errors: hasil.errors };
  const klien = buatClientAdmin();
  const { error } = kunciLama ? await klien.from(skema.tabel).update(hasil.data).eq(skema.kunci, kunciLama) : await klien.from(skema.tabel).insert(hasil.data);
  if (error) {
    if (error.code === "23505") return { errors: { [skema.kunci]: "Sudah dipakai. Gunakan yang lain." } };
    if (error.code === "23503") return { error: "Ada isian yang merujuk data yang tidak ada (misalnya slug musik)." };
    return gagal("Data belum bisa disimpan", error);
  }
  await catat(admin.id, `${kunciLama ? "ubah" : "tambah"}_${nama}`, String(kunciLama ?? hasil.data[skema.kunci] ?? hasil.data.nama ?? hasil.data.tanya ?? ""));
  updateTag(TAG_KONTEN);
  return { ok: true };
}

export async function hapusKoleksi(nama: NamaKoleksi, kunci: string): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const skema = KOLEKSI[nama];
  if (!skema?.bolehHapus) return { error: "Data ini tidak bisa dihapus." };
  const { error } = await buatClientAdmin().from(skema.tabel).delete().eq(skema.kunci, kunci);
  if (error) {
    if (error.code === "23503") return { error: "Data masih dipakai di tempat lain. Nonaktifkan saja." };
    return gagal("Data belum bisa dihapus", error);
  }
  await catat(admin.id, `hapus_${nama}`, kunci);
  updateTag(TAG_KONTEN);
  return { ok: true };
}

const KUNCI_PENGATURAN = ["brand", "whatsapp_admin", "template_wa", "statistik_landing"] as const;

function periksaPengaturan(kunci: (typeof KUNCI_PENGATURAN)[number], v: unknown): { nilai: unknown } | { error: string } {
  if (kunci === "whatsapp_admin") return typeof v === "string" && /^62\d{8,13}$/.test(v) ? { nilai: v } : { error: "Nomor diawali 62, contoh 6281234567890." };
  if (kunci === "template_wa") {
    const s = typeof v === "string" ? v.trim() : "";
    if (!s.includes("{link}")) return { error: "Template wajib memuat {link}." };
    return s.length <= 1500 ? { nilai: s } : { error: "Template maksimal 1500 karakter." };
  }
  if (typeof v !== "object" || v === null) return { error: "Nilai tidak valid." };
  const o = v as Record<string, unknown>;
  if (kunci === "brand") {
    const nama = String(o.nama ?? "").trim();
    const tagline = String(o.tagline ?? "").trim();
    const email = String(o.email ?? "").trim();
    if (!nama || nama.length > 40) return { error: "Nama brand 1 sampai 40 karakter." };
    if (tagline.length > 120) return { error: "Tagline maksimal 120 karakter." };
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return { error: "Email tidak valid." };
    return { nilai: { nama, tagline, email } };
  }
  const angka = (k: string) => Number(o[k]);
  const statistik = { undangan: angka("undangan"), tamu: angka("tamu"), ucapan: angka("ucapan"), rating: angka("rating"), pasangan: String(o.pasangan ?? "").trim().slice(0, 20) };
  if ([statistik.undangan, statistik.tamu, statistik.ucapan].some((n) => !Number.isInteger(n) || n < 0) || !(statistik.rating >= 1 && statistik.rating <= 5)) {
    return { error: "Isi angka statistik dengan benar (rating 1 sampai 5)." };
  }
  return { nilai: statistik };
}

export async function simpanPengaturan(kunci: string, nilai: unknown): Promise<HasilAdmin> {
  const admin = await pastikanAdmin();
  if (!admin) return TIDAK_BOLEH;
  const k = KUNCI_PENGATURAN.find((x) => x === kunci);
  if (!k) return { error: "Pengaturan tidak dikenal." };
  const hasil = periksaPengaturan(k, nilai);
  if ("error" in hasil) return { errors: { [k]: hasil.error } };
  const { error } = await buatClientAdmin().from("settings").upsert({ kunci: k, nilai: hasil.nilai, updated_at: new Date().toISOString() });
  if (error) return gagal("Pengaturan belum bisa disimpan", error);
  await catat(admin.id, "ubah_pengaturan", k);
  updateTag(TAG_KONTEN);
  return { ok: true };
}
