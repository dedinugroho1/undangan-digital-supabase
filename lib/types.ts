import type { SlugTema } from "./tema/registry";

export type Tema = SlugTema;

export type StatusUndangan = "draft" | "menunggu_pembayaran" | "aktif";

export type StatusTransaksi = "menunggu" | "lunas" | "gagal" | "kedaluwarsa" | "refund";

export type Kehadiran = "hadir" | "tidak_hadir" | "masih_ragu";

export type Invitation = {
  id: string;
  owner_id: string;
  link_slug: string;
  tema: Tema;
  status: StatusUndangan;
  mempelai1_nama: string | null;
  mempelai1_panggilan: string | null;
  mempelai1_ayah: string | null;
  mempelai1_ibu: string | null;
  mempelai2_nama: string | null;
  mempelai2_panggilan: string | null;
  mempelai2_ayah: string | null;
  mempelai2_ibu: string | null;
  akad_waktu: string | null;
  akad_lokasi: string | null;
  akad_maps_url: string | null;
  resepsi_waktu: string | null;
  resepsi_lokasi: string | null;
  resepsi_maps_url: string | null;
  rekening_bank: string | null;
  rekening_nomor: string | null;
  rekening_atas_nama: string | null;
  paket: string;
  musik_slug: string | null;
  musik_upload_path: string | null;
  musik_mulai: number;
  auto_scroll: boolean;
  auto_scroll_kecepatan: KecepatanGulir;
  zona_waktu: ZonaWaktu;
  cover_path: string | null;
  mempelai1_foto_path: string | null;
  mempelai2_foto_path: string | null;
  mempelai1_instagram: string | null;
  mempelai2_instagram: string | null;
  tampilkan_ayat: boolean;
  ayat_teks: string | null;
  ayat_sumber: string | null;
  cerita: Cerita[];
  acara_tambahan: AcaraTambahan[];
  turut_mengundang: string | null;
  video_url: string | null;
  ewallet_nama: string | null;
  ewallet_nomor: string | null;
  ewallet_atas_nama: string | null;
  kado_penerima: string | null;
  kado_alamat: string | null;
  dress_code: string | null;
  section_tersembunyi: string[];
  urutan_section: string[];
  created_at: string;
  updated_at: string;
};

export type KecepatanGulir = "pelan" | "normal" | "cepat";
export type ZonaWaktu = "WIB" | "WITA" | "WIT";
export type Cerita = { judul: string; waktu: string; isi: string };
export type AcaraTambahan = { nama: string; waktu: string; lokasi: string; maps_url: string };

export type Profile = {
  id: string;
  nama: string;
  email: string;
  role: "pengantin" | "admin";
};

export type Foto = {
  id: string;
  invitation_id: string;
  url: string;
  is_contoh: boolean;
  urutan: number;
};

export type Guest = {
  id: string;
  invitation_id: string;
  nama: string;
  token: string;
  grup: string | null;
  dikirim_at: string | null;
  dibuka_at: string | null;
  dibuka_kali: number;
  created_at: string;
};

export type Rsvp = {
  id: string;
  invitation_id: string;
  nama: string;
  kehadiran: Kehadiran;
  jumlah_tamu: number;
  created_at: string;
};

export type Wish = {
  id: string;
  invitation_id: string;
  nama: string;
  pesan: string;
  kehadiran: Kehadiran | null;
  disematkan: boolean;
  disembunyikan: boolean;
  created_at: string;
};

export type Transaction = {
  id: string;
  invitation_id: string;
  owner_id: string;
  order_id: string;
  jumlah: number;
  status: StatusTransaksi;
  metode: string | null;
  payment_url: string | null;
  paket: string | null;
  jenis: "aktivasi" | "upgrade";
  kupon: string | null;
  diskon: number;
  catatan_admin: string | null;
  paid_at: string | null;
  created_at: string;
};

export type Paket = {
  kode: string;
  nama: string;
  harga: number;
  harga_coret: number | null;
  deskripsi: string;
  fitur: string[];
  batas_foto: number;
  tema_premium: boolean;
  pilih_musik: boolean;
  upload_musik: boolean;
  tanpa_watermark: boolean;
  populer: boolean;
  aktif: boolean;
  urutan: number;
};

export type Testimoni = { id: string; nama: string; kota: string; kutipan: string; rating: number; aktif: boolean; urutan: number };

export type Faq = { id: string; tanya: string; jawab: string; aktif: boolean; urutan: number };

export type TrekMusik = {
  slug: string;
  judul: string;
  artis: string;
  kategori: "islami" | "romantis" | "instrumental";
  berkas: string;
  sumber_url: string | null;
  lisensi: string;
  is_trending: boolean;
  aktif: boolean;
  urutan: number;
};

export type BarisTema = {
  slug: string;
  nama: string;
  kategori: string;
  tier: "basic" | "premium";
  deskripsi: string;
  musik_default: string | null;
  aktif: boolean;
  baru: boolean;
  urutan: number;
};

export type StatistikLanding = { undangan: number; tamu: number; ucapan: number; rating: number; pasangan: string };

export type Pengaturan = {
  brand: { nama: string; tagline: string; email: string };
  whatsapp_admin: string;
  template_wa: string;
  statistik_landing: StatistikLanding;
};
