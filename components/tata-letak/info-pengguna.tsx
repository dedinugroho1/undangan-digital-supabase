import { ambilPengguna } from "@/lib/sesi";

export async function InfoPengguna() {
  const pengguna = await ambilPengguna();
  if (!pengguna) return null;
  return (
    <>
      <p className="font-medium break-words text-teks">{pengguna.nama}</p>
      <p className="text-teks-2">{pengguna.role === "admin" ? "Admin" : "Pengantin"}</p>
    </>
  );
}

export function InfoPenggunaMemuat() {
  return <div className="h-10 w-32 rounded-sm bg-kontras" aria-busy="true" aria-label="Memuat" />;
}
