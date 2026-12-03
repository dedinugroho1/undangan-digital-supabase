"use server";

import { createClient } from "@supabase/supabase-js";
import { wajibPengantin } from "@/lib/sesi";
import { buatClientServer } from "@/lib/supabase/server";
import { BATAS } from "@/lib/validasi";

export type HasilAkun = { ok?: boolean; error?: string; errors?: Record<string, string> };

export async function ubahNama(nama: string): Promise<HasilAkun> {
  const pengguna = await wajibPengantin();
  const bersih = String(nama ?? "").trim();
  if (bersih.length < 2 || bersih.length > 60) return { errors: { nama: "Nama 2 sampai 60 karakter." } };
  const supabase = await buatClientServer();
  const { error } = await supabase.from("profiles").update({ nama: bersih }).eq("id", pengguna.id);
  if (error) {
    console.error("Gagal mengubah nama", error.code, error.message);
    return { error: "Nama belum bisa disimpan. Coba lagi." };
  }
  return { ok: true };
}

// Password lama diperiksa dengan klien terpisah tanpa sesi, supaya sesi yang sedang dipakai tidak tersentuh.
export async function ubahPassword(lama: string, baru: string): Promise<HasilAkun> {
  const pengguna = await wajibPengantin();
  if (!lama) return { errors: { lama: "Isi password sekarang." } };
  if (String(baru ?? "").length < BATAS.password) return { errors: { baru: `Password baru minimal ${BATAS.password} karakter.` } };
  if (lama === baru) return { errors: { baru: "Password baru harus berbeda dari password sekarang." } };

  const pemeriksa = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { error: errorCek } = await pemeriksa.auth.signInWithPassword({ email: pengguna.email, password: lama });
  if (errorCek) return { errors: { lama: "Password sekarang tidak cocok." } };
  await pemeriksa.auth.signOut();

  const supabase = await buatClientServer();
  const { error } = await supabase.auth.updateUser({ password: baru });
  if (error) {
    if (error.code === "weak_password") return { errors: { baru: "Password terlalu lemah. Gunakan kombinasi huruf dan angka." } };
    console.error("Gagal mengubah password", error.code, error.message);
    return { error: "Password belum bisa diubah. Coba lagi." };
  }
  return { ok: true };
}
