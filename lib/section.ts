// Section undangan yang bisa diurutkan dan disembunyikan pengantin. Salam pembuka dan penutup selalu tampil.
export const SECTION = ["ayat", "mempelai", "cerita", "acara", "turut", "video", "live", "galeri", "amplop", "dresscode", "rsvp", "ucapan"] as const;
export type KunciSection = (typeof SECTION)[number];

export const LABEL_SECTION: Record<KunciSection, string> = {
  ayat: "Ayat dan Doa",
  mempelai: "Mempelai",
  cerita: "Cerita Cinta",
  acara: "Acara dan Hitung Mundur",
  turut: "Turut Mengundang",
  video: "Video",
  live: "Live Streaming",
  galeri: "Galeri",
  amplop: "Amplop dan Kado",
  dresscode: "Dress Code",
  rsvp: "RSVP",
  ucapan: "Buku Ucapan",
};

export function urutkanSection(urutan: string[], tersembunyi: string[]): KunciSection[] {
  const tersimpan = urutan.filter((k): k is KunciSection => (SECTION as readonly string[]).includes(k));
  const lengkap = [...tersimpan, ...SECTION.filter((k) => !tersimpan.includes(k))];
  return lengkap.filter((k) => !tersembunyi.includes(k));
}

export const AYAT_BAWAAN = {
  arab: "وَمِنْ آيَاتِهِ أَنْ خَلَقَ لَكُمْ مِنْ أَنْفُسِكُمْ أَزْوَاجًا لِتَسْكُنُوا إِلَيْهَا وَجَعَلَ بَيْنَكُمْ مَوَدَّةً وَرَحْمَةً",
  arti: "Dan di antara tanda-tanda kekuasaan-Nya ialah Dia menciptakan untukmu pasangan hidup dari jenismu sendiri, supaya kamu merasa tenteram kepadanya, dan dijadikan-Nya di antaramu rasa kasih dan sayang.",
  sumber: "QS. Ar-Rum: 21",
};

// Ucapan tamu ditampilkan sebagai teks biasa; tag HTML dibuang saat disimpan maupun saat ditampilkan.
export function bersihkanTeks(teks: string): string {
  return teks.replace(/<[^>]*>/g, "").replace(/\s{3,}/g, "\n\n").trim();
}

export function idYoutube(url: string | null): string | null {
  if (!url) return null;
  const cocok = url.match(/(?:youtube\.com\/watch\?v=|youtu\.be\/)([A-Za-z0-9_-]{6,20})/);
  return cocok ? cocok[1] : null;
}
