import "server-only";
import { redirect } from "next/navigation";
import { io } from "next/cache";
import { cache } from "react";
import { buatClientServer } from "@/lib/supabase/server";
import type { Profile } from "@/lib/types";

export const ambilPengguna = cache(async (): Promise<Profile | null> => {
  // Cookie sesi ikut dirender di App Shell (Partial Prefetching), jadi validasi token ke Supabase
  // (yang memakai waktu saat ini) harus ditandai sebagai kerja saat permintaan.
  await io();
  const supabase = await buatClientServer();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;
  const { data, error } = await supabase.from("profiles").select("id, nama, role").eq("id", user.id).single<Omit<Profile, "email">>();
  if (error) {
    console.error("Gagal membaca profil", user.id, error.message);
    return null;
  }
  return { ...data, email: user.email ?? "" };
});

// Bab 5: dashboard hanya untuk pengantin, admin diarahkan ke panel admin.
export async function wajibPengantin(): Promise<Profile> {
  const pengguna = await ambilPengguna();
  if (!pengguna) redirect("/masuk");
  if (pengguna.role === "admin") redirect("/admin");
  return pengguna;
}

export async function wajibAdmin(): Promise<Profile> {
  const pengguna = await ambilPengguna();
  if (!pengguna) redirect("/masuk");
  if (pengguna.role !== "admin") redirect("/dashboard");
  return pengguna;
}
