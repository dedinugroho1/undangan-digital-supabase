import { ambilPengguna } from "@/lib/sesi";

export async function InfoPengguna() {
  const pengguna = await ambilPengguna();
  if (!pengguna) return null;
  return (
    <div className="flex items-center gap-3">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-aksen font-serif text-lg text-white" aria-hidden>
        {pengguna.nama.trim()[0]?.toUpperCase()}
      </span>
      <div className="min-w-0">
        <p className="truncate font-semibold">{pengguna.nama}</p>
        <p className="truncate text-xs opacity-70">{pengguna.role === "admin" ? "Admin" : pengguna.email}</p>
      </div>
    </div>
  );
}

export function InfoPenggunaMemuat() {
  return <div className="h-10 w-36 rounded-xl bg-current/10" aria-busy="true" aria-label="Memuat" />;
}
