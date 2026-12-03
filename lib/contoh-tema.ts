// Data contoh untuk halaman preview tema (Bab 6 B): tetap, tidak bisa diisi, dan tidak tersimpan.
import type { Foto, Invitation, Wish } from "./types";

const UNDANGAN_CONTOH: Omit<Invitation, "owner_id"> = {
  id: "contoh",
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
  paket: "premium",
  musik_slug: null,
  musik_upload_path: null,
  musik_mulai: 0,
  auto_scroll: true,
  auto_scroll_kecepatan: "normal",
  zona_waktu: "WIB",
  cover_path: null,
  mempelai1_foto_path: null,
  mempelai2_foto_path: null,
  mempelai1_instagram: "rizkyramadhan",
  mempelai2_instagram: "ayulestari",
  tampilkan_ayat: true,
  ayat_teks: null,
  ayat_sumber: null,
  cerita: [
    { judul: "Pertama Bertemu", waktu: "Maret 2021", isi: "Kami dipertemukan di sebuah kegiatan relawan di Bandung. Obrolan singkat tentang buku berlanjut menjadi pertemanan." },
    { judul: "Saling Mengenal", waktu: "Januari 2024", isi: "Setelah bertahun-tahun berteman, kami memutuskan untuk saling mengenal lebih serius bersama keluarga." },
    { judul: "Lamaran", waktu: "Desember 2026", isi: "Dengan restu kedua keluarga, lamaran berlangsung sederhana dan hangat di rumah keluarga Ayu." },
  ],
  acara_tambahan: [],
  turut_mengundang: "Keluarga Besar Bapak Hendra Ramadhan\nKeluarga Besar Bapak Wahyu Hidayat\nRekan kerja dan sahabat kedua mempelai",
  video_url: null,
  ewallet_nama: "GoPay",
  ewallet_nomor: "081200001234",
  ewallet_atas_nama: "Ayu Lestari",
  kado_penerima: "Rizky dan Ayu",
  kado_alamat: "Jl. Melati No. 5, Kel. Cipaganti, Kec. Coblong, Bandung 40131",
  dress_code: "Nuansa sage, krem, atau putih tulang. Mohon tidak memakai warna hitam.",
  section_tersembunyi: [],
  urutan_section: [],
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

const ucapan = (id: string, nama: string, pesan: string, kehadiran: Wish["kehadiran"], created_at: string, disematkan = false): Wish => ({
  id,
  invitation_id: "contoh",
  nama,
  pesan,
  kehadiran,
  disematkan,
  disembunyikan: false,
  created_at,
});

const UCAPAN_CONTOH: Wish[] = [
  ucapan("e1", "Bapak Dedi Kurniawan", "Selamat menempuh hidup baru, semoga menjadi keluarga yang sakinah. Barakallah.", "hadir", "2026-11-03T08:12:00+07:00", true),
  ucapan("e6", "Mbak Sari dan Keluarga", "Ikut bahagia untuk kalian berdua. Semoga langgeng sampai kakek nenek.", "hadir", "2026-11-06T09:20:00+07:00"),
  ucapan("e5", "Tim Kantor Rizky", "Selamat Rizky dan Ayu. Kami tunggu cerita bahagianya di kantor.", "masih_ragu", "2026-11-05T15:02:00+07:00"),
  ucapan("e4", "Sdri. Wulan Sari", "Mohon maaf belum bisa datang. Doa terbaik dari Surabaya.", "tidak_hadir", "2026-11-05T07:33:00+07:00"),
  ucapan("e3", "Sdr. Fajar Nugroho", "Barakallahu lakuma wa baraka alaikuma. Sampai jumpa di Bandung.", "hadir", "2026-11-04T19:07:00+07:00"),
  ucapan("e2", "Ibu Rina Marlina", "Selamat untuk Rizky dan Ayu. Semoga lancar sampai hari H dan rumah tangganya penuh berkah.", null, "2026-11-03T12:45:00+07:00"),
];

export const CONTOH_TEMA = { undangan: UNDANGAN_CONTOH, galeri: FOTO_CONTOH, ucapan: UCAPAN_CONTOH };
