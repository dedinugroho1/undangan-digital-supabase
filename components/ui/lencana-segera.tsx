// Penanda fitur yang belum tersedia. Fitur tetap ditampilkan agar pengguna tahu rencana produk.
// warna menggantikan warna bawaan (misalnya di latar gelap); className untuk jarak.
export function LencanaSegera({ warna = "bg-emas/15 text-emas-gelap", className = "" }: { warna?: string; className?: string }) {
  return <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide ${warna} ${className}`}>Segera</span>;
}
