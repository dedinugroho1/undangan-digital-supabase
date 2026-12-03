import "server-only";
import { KOLEKSI, type NamaKoleksi, type SkemaKoleksi } from "@/lib/admin/koleksi";
import { wajibAdmin } from "@/lib/sesi";
import { buatClientAdmin } from "@/lib/supabase/admin";

// Halaman admin membaca lintas pemilik, jadi memakai service role setelah peran admin dipastikan.
export async function klienAdmin() {
  await wajibAdmin();
  return buatClientAdmin();
}

export function gagalBaca(konteks: string, error: { message: string; code?: string }): never {
  console.error(konteks, error.code, error.message);
  throw new Error(`${konteks}. Coba muat ulang halaman.`);
}

// Email tersimpan di Supabase Auth, bukan di tabel profiles.
export async function ambilEmailPengguna(): Promise<Map<string, { email: string; terakhirMasuk: string | null }>> {
  const klien = await klienAdmin();
  const hasil = new Map<string, { email: string; terakhirMasuk: string | null }>();
  for (let halaman = 1; ; halaman++) {
    const { data, error } = await klien.auth.admin.listUsers({ page: halaman, perPage: 1000 });
    if (error) gagalBaca("Gagal membaca akun", error);
    for (const u of data.users) hasil.set(u.id, { email: u.email ?? "", terakhirMasuk: u.last_sign_in_at ?? null });
    if (data.users.length < 1000) return hasil;
  }
}

export type BarisPengguna = {
  id: string;
  nama: string;
  email: string;
  peran: "admin" | "pengantin";
  diblokir: boolean;
  undangan: number;
  terdaftar: string;
  terakhirMasuk: string | null;
};

export async function ambilDaftarPengguna(): Promise<BarisPengguna[]> {
  const klien = await klienAdmin();
  const [profil, undangan, email] = await Promise.all([
    klien.from("profiles").select("id, nama, role, diblokir, created_at").order("created_at", { ascending: false }),
    klien.from("invitations").select("owner_id"),
    ambilEmailPengguna(),
  ]);
  if (profil.error) gagalBaca("Gagal membaca pengguna", profil.error);
  if (undangan.error) gagalBaca("Gagal membaca undangan", undangan.error);
  const jumlah = new Map<string, number>();
  for (const u of undangan.data) jumlah.set(u.owner_id, (jumlah.get(u.owner_id) ?? 0) + 1);
  return profil.data.map((p) => ({
    id: p.id,
    nama: p.nama,
    email: email.get(p.id)?.email ?? "",
    peran: p.role === "admin" ? "admin" : "pengantin",
    diblokir: p.diblokir,
    undangan: jumlah.get(p.id) ?? 0,
    terdaftar: p.created_at,
    terakhirMasuk: email.get(p.id)?.terakhirMasuk ?? null,
  }));
}

// Supabase membatasi 1000 baris per permintaan, jadi rekap lintas undangan dibaca per halaman.
export async function ambilSemua<T>(
  konteks: string,
  buat: (dari: number, sampai: number) => PromiseLike<{ data: T[] | null; error: { message: string; code?: string } | null }>,
): Promise<T[]> {
  const hasil: T[] = [];
  for (let dari = 0; ; dari += 1000) {
    const { data, error } = await buat(dari, dari + 999);
    if (error) gagalBaca(konteks, error);
    hasil.push(...(data ?? []));
    if (!data || data.length < 1000) return hasil;
  }
}

export async function ambilKoleksi(nama: NamaKoleksi): Promise<Record<string, unknown>[]> {
  const skema: SkemaKoleksi = KOLEKSI[nama];
  const klien = await klienAdmin();
  const { data, error } = await klien.from(skema.tabel).select("*").order(skema.urut, { ascending: skema.urut !== "created_at" });
  if (error) gagalBaca("Gagal membaca data", error);
  return data;
}
