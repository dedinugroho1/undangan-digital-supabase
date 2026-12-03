// Data contoh untuk halaman preview tema (Bab 6 B): tetap, tidak bisa diisi, dan tidak tersimpan.
import type { Foto, Invitation, Wish } from "./types";

const UNDANGAN_CONTOH: Invitation = {
  id: "contoh",
  owner_id: "contoh",
  link_slug: "rizky-ayu",
  tema: "editorial-cream",
  status: "aktif",
  mempelai1_nama: "Rizky Ramadhan",
  mempelai1_panggilan: "Rizky",
  mempelai1_ayah: "Bapak Hendra Ramadhan",
  mempelai1_ibu: "Ibu Susanti",
  mempelai2_nama: "Ayu Lestari",
  mempelai2_panggilan: "Ayu",
  mempelai2_ayah: "Bapak Wahyu Hidayat",
  mempelai2_ibu: "Ibu Endang Lestari",
  akad_waktu: "2027-06-12T08:00:00+07:00",
  akad_lokasi: "Masjid Al Ikhlas, Jl. Cihampelas No. 12, Bandung",
  akad_maps_url: "https://maps.google.com/?q=Masjid+Al+Ikhlas+Bandung",
  resepsi_waktu: "2027-06-12T11:00:00+07:00",
  resepsi_lokasi: "Gedung Serba Guna Melati, Jl. Melati No. 5, Bandung",
  resepsi_maps_url: "https://maps.google.com/?q=Gedung+Serba+Guna+Melati+Bandung",
  rekening_bank: "BCA",
  rekening_nomor: "00XXXXXXXXXX",
  rekening_atas_nama: "Rizky Ramadhan",
  created_at: "2026-10-28T09:12:00+07:00",
  updated_at: "2026-11-01T10:05:00+07:00",
};

// Foto contoh netral di /public/contoh, dipakai juga saat galeri undangan kosong.
export const FOTO_CONTOH: Foto[] = [1, 2, 3, 4].map((urutan) => ({
  id: `contoh-${urutan}`,
  invitation_id: "",
  url: `/contoh/foto-contoh-${urutan}.svg`,
  is_contoh: true,
  urutan,
}));

const UCAPAN_CONTOH: Wish[] = [
  { id: "e4", invitation_id: "contoh", nama: "Sdri. Wulan Sari", pesan: "Mohon maaf belum bisa datang. Doa terbaik dari Surabaya.", created_at: "2026-11-05T07:33:00+07:00" },
  { id: "e3", invitation_id: "contoh", nama: "Sdr. Fajar Nugroho", pesan: "Barakallahu lakuma wa baraka alaikuma. Sampai jumpa di Bandung.", created_at: "2026-11-04T19:07:00+07:00" },
  { id: "e2", invitation_id: "contoh", nama: "Ibu Rina Marlina", pesan: "Selamat untuk Rizky dan Ayu. Semoga lancar sampai hari H dan rumah tangganya penuh berkah.", created_at: "2026-11-03T12:45:00+07:00" },
  { id: "e1", invitation_id: "contoh", nama: "Bapak Dedi Kurniawan", pesan: "Selamat menempuh hidup baru, semoga menjadi keluarga yang sakinah. Barakallah.", created_at: "2026-11-03T08:12:00+07:00" },
];

export const CONTOH_TEMA = { undangan: UNDANGAN_CONTOH, galeri: FOTO_CONTOH, ucapan: UCAPAN_CONTOH };
