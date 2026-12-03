export type Tema = "editorial-cream" | "classic-olive";

export type StatusUndangan = "draft" | "menunggu_pembayaran" | "aktif";

export type StatusTransaksi = "menunggu" | "lunas" | "gagal" | "kedaluwarsa";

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
  created_at: string;
  updated_at: string;
};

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
  paid_at: string | null;
  created_at: string;
};
