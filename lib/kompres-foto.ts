import { BATAS } from "@/lib/validasi";

// Foto di atas 2 MB dikecilkan di browser sebelum dikirim. Server tetap menolak berkas di atas 2 MB.
// Mengembalikan null bila berkas tidak bisa dibaca sebagai gambar.
export async function kompresFoto(file: File): Promise<File | null> {
  if (file.size <= BATAS.ukuranFotoByte) return file;
  const gambar = await createImageBitmap(file).catch(() => null);
  if (!gambar) return null;
  const skala = Math.min(1, 2000 / Math.max(gambar.width, gambar.height));
  const kanvas = document.createElement("canvas");
  kanvas.width = Math.round(gambar.width * skala);
  kanvas.height = Math.round(gambar.height * skala);
  kanvas.getContext("2d")?.drawImage(gambar, 0, 0, kanvas.width, kanvas.height);
  gambar.close();
  for (const kualitas of [0.85, 0.7, 0.55]) {
    const blob = await new Promise<Blob | null>((selesai) => kanvas.toBlob(selesai, "image/webp", kualitas));
    if (blob && blob.size <= BATAS.ukuranFotoByte) return new File([blob], file.name.replace(/\.\w+$/, ".webp"), { type: "image/webp" });
  }
  return file;
}
