// Daftar tab editor dipisah dari komponen client supaya bisa dibaca juga oleh halaman server.
export const TAB_EDITOR = [
  { kunci: "mempelai", label: "Mempelai" },
  { kunci: "acara", label: "Acara" },
  { kunci: "sampul", label: "Cover dan Pembuka" },
  { kunci: "galeri", label: "Galeri dan Video" },
  { kunci: "cerita", label: "Cerita Cinta" },
  { kunci: "amplop", label: "Amplop dan Kado" },
  { kunci: "musik", label: "Musik" },
  { kunci: "tema", label: "Tema" },
  { kunci: "pengaturan", label: "Pengaturan" },
] as const;

export type KunciTab = (typeof TAB_EDITOR)[number]["kunci"];
