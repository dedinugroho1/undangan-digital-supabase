"use server";

import { redirect } from "next/navigation";
import { adalahSlugTema } from "@/lib/tema/registry";
import { buatClientAdmin } from "@/lib/supabase/admin";
import { buatClientServer } from "@/lib/supabase/server";
import { BATAS } from "@/lib/validasi";

export type HasilAuth = {
  error?: { nama?: string; email?: string; password?: string };
  umum?: string;
  emailTerdaftar?: boolean;
  nilai?: { nama?: string; email?: string };
};

const POLA_EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function daftar(_: HasilAuth, formData: FormData): Promise<HasilAuth> {
  const nama = String(formData.get("nama") ?? "").trim();
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const tema = String(formData.get("tema") ?? "");
  const nilai = { nama, email };

  const error = {
    nama: nama.length === 0 ? "Isi nama Anda." : nama.length > BATAS.namaAkun ? `Nama maksimal ${BATAS.namaAkun} karakter.` : undefined,
    email: POLA_EMAIL.test(email) ? undefined : "Isi email yang valid, misalnya nama@email.com.",
    password: password.length < BATAS.password ? `Password minimal ${BATAS.password} karakter.` : undefined,
  };
  if (error.nama || error.email || error.password) return { error, nilai };

  // Akun dibuat lewat Admin API dengan email langsung terkonfirmasi, sehingga pengantin
  // bisa langsung masuk ke dashboard sesuai alur PRD tanpa menunggu email verifikasi.
  const admin = buatClientAdmin();
  const { error: errorBuat } = await admin.auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { nama },
  });
  if (errorBuat) {
    if (errorBuat.code === "email_exists" || errorBuat.code === "user_already_exists") {
      return { umum: "Email ini sudah terdaftar. Silakan masuk.", emailTerdaftar: true, nilai };
    }
    if (errorBuat.code === "weak_password") {
      return { error: { password: "Password terlalu lemah. Gunakan kombinasi huruf dan angka." }, nilai };
    }
    console.error("Gagal membuat akun", errorBuat.code, errorBuat.message);
    return { umum: "Akun belum bisa dibuat. Coba lagi beberapa saat lagi.", nilai };
  }

  const supabase = await buatClientServer();
  const { error: errorMasuk } = await supabase.auth.signInWithPassword({ email, password });
  if (errorMasuk) {
    console.error("Gagal masuk setelah daftar", errorMasuk.code, errorMasuk.message);
    return { umum: "Akun sudah dibuat, tetapi gagal masuk otomatis. Silakan masuk.", nilai };
  }

  redirect(adalahSlugTema(tema) ? `/dashboard/undangan/baru?tema=${tema}` : "/dashboard");
}

export async function masuk(_: HasilAuth, formData: FormData): Promise<HasilAuth> {
  const email = String(formData.get("email") ?? "").trim().toLowerCase();
  const password = String(formData.get("password") ?? "");
  const nilai = { email };

  const error = {
    email: email.length === 0 ? "Isi email Anda." : undefined,
    password: password.length === 0 ? "Isi password Anda." : undefined,
  };
  if (error.email || error.password) return { error, nilai };

  const supabase = await buatClientServer();
  const { data, error: errorMasuk } = await supabase.auth.signInWithPassword({ email, password });
  if (errorMasuk || !data.user) {
    if (errorMasuk && errorMasuk.code !== "invalid_credentials") {
      console.error("Gagal masuk", errorMasuk.code, errorMasuk.message);
    }
    return { umum: "Email atau password salah. Periksa kembali lalu coba lagi.", nilai };
  }

  const { data: profil } = await supabase.from("profiles").select("role").eq("id", data.user.id).single();
  redirect(profil?.role === "admin" ? "/admin" : "/dashboard");
}

export async function keluar() {
  const supabase = await buatClientServer();
  const { error } = await supabase.auth.signOut();
  if (error) console.error("Gagal keluar", error.code, error.message);
  redirect("/masuk");
}
