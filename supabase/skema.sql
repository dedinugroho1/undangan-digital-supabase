-- Skema Undangan Digital. Jalankan sekali di Supabase Dashboard > SQL Editor.
-- Dasar: Bab 10 PRD, ditambah pengaman yang diperlukan agar RLS tidak bisa dilewati lewat API langsung.

create extension if not exists pgcrypto;

-- Profil pengguna, peran hanya diubah lewat database
create table profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  nama varchar(80) not null,
  role text not null default 'pengantin' check (role in ('pengantin', 'admin')),
  created_at timestamptz not null default now()
);

-- Undangan utama
create table invitations (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references profiles(id) on delete cascade,
  link_slug varchar(40) not null unique
    check (char_length(link_slug) >= 3 and link_slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  tema text not null default 'editorial-cream' check (tema in ('editorial-cream', 'classic-olive')),
  status text not null default 'draft' check (status in ('draft', 'menunggu_pembayaran', 'aktif')),
  mempelai1_nama varchar(60),
  mempelai1_panggilan varchar(30),
  mempelai1_ayah varchar(80),
  mempelai1_ibu varchar(80),
  mempelai2_nama varchar(60),
  mempelai2_panggilan varchar(30),
  mempelai2_ayah varchar(80),
  mempelai2_ibu varchar(80),
  akad_waktu timestamptz,
  akad_lokasi varchar(200),
  akad_maps_url text,
  resepsi_waktu timestamptz,
  resepsi_lokasi varchar(200),
  resepsi_maps_url text,
  rekening_bank varchar(40),
  rekening_nomor varchar(20),
  rekening_atas_nama varchar(60),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- Tambahan: tautan Maps dirender sebagai href, jadi domain dikunci juga di database.
  constraint akad_maps_valid check (akad_maps_url is null or akad_maps_url ~ '^https://(maps\.google\.com|www\.google\.com/maps|maps\.app\.goo\.gl)'),
  constraint resepsi_maps_valid check (resepsi_maps_url is null or resepsi_maps_url ~ '^https://(maps\.google\.com|www\.google\.com/maps|maps\.app\.goo\.gl)'),
  constraint rekening_nomor_valid check (rekening_nomor is null or rekening_nomor ~ '^[0-9]{6,20}$')
);

-- Foto galeri, maksimal 6 per undangan
create table galeri (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  storage_path text not null,
  is_contoh boolean not null default false,
  urutan smallint not null check (urutan between 1 and 6),
  unique (invitation_id, urutan)
);

-- Tamu dan token link personal
create table guests (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  nama varchar(60) not null,
  token varchar(10) not null unique,
  created_at timestamptz not null default now()
);

-- RSVP
create table rsvps (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  guest_id uuid references guests(id) on delete set null,
  nama varchar(60) not null,
  kehadiran text not null check (kehadiran in ('hadir', 'tidak_hadir', 'masih_ragu')),
  jumlah_tamu smallint not null check (jumlah_tamu between 1 and 5),
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- Buku ucapan
create table wishes (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  nama varchar(60) not null,
  pesan varchar(500) not null,
  ip_hash text not null,
  created_at timestamptz not null default now()
);

-- Pembatas kiriman per IP
create table rate_limits (
  kunci text primary key,
  jumlah int not null default 0,
  mulai timestamptz not null default now()
);

-- Tagihan aktivasi Duitku
create table transactions (
  id uuid primary key default gen_random_uuid(),
  invitation_id uuid not null references invitations(id) on delete cascade,
  owner_id uuid not null references profiles(id) on delete cascade,
  order_id varchar(50) not null unique,
  jumlah int not null check (jumlah = 99000),
  status text not null default 'menunggu' check (status in ('menunggu', 'lunas', 'gagal', 'kedaluwarsa')),
  metode text,
  duitku_reference text,
  payment_url text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create index invitations_owner_idx on invitations (owner_id);
create index guests_invitation_idx on guests (invitation_id);
create index rsvps_invitation_idx on rsvps (invitation_id);
create index wishes_invitation_idx on wishes (invitation_id, created_at desc);
create index transactions_invitation_idx on transactions (invitation_id);

-- Peran admin dicek di server dan database
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- Tambahan: profil dibuat otomatis saat akun Auth dibuat, selalu dengan peran pengantin.
create or replace function buat_profil_baru() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  insert into profiles (id, nama, role)
  values (new.id, left(coalesce(nullif(trim(new.raw_user_meta_data->>'nama'), ''), split_part(new.email, '@', 1)), 80), 'pengantin');
  return new;
end;
$$;

create trigger saat_user_dibuat
  after insert on auth.users
  for each row execute function buat_profil_baru();

-- Tambahan: updated_at diperbarui otomatis.
create or replace function perbarui_updated_at() returns trigger
language plpgsql set search_path = public as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger invitations_updated_at
  before update on invitations
  for each row execute function perbarui_updated_at();

-- Tambahan: batas 300 tamu per undangan juga dijaga database.
create or replace function batasi_jumlah_tamu() returns trigger
language plpgsql set search_path = public as $$
begin
  if (select count(*) from guests where invitation_id = new.invitation_id) >= 300 then
    raise exception 'Maksimal 300 tamu per undangan.' using errcode = 'P0001';
  end if;
  return new;
end;
$$;

create trigger guests_batas_300
  before insert on guests
  for each row execute function batasi_jumlah_tamu();

-- Tambahan: pembatas kiriman atomik. Mengembalikan true bila kiriman masih diizinkan.
create or replace function pakai_kuota_kiriman(p_kunci text, p_batas int, p_jendela_detik int) returns boolean
language plpgsql set search_path = public as $$
declare
  v_jumlah int;
begin
  insert into rate_limits as r (kunci, jumlah, mulai)
  values (p_kunci, 1, now())
  on conflict (kunci) do update
    set jumlah = case when r.mulai < now() - make_interval(secs => p_jendela_detik) then 1 else r.jumlah + 1 end,
        mulai = case when r.mulai < now() - make_interval(secs => p_jendela_detik) then now() else r.mulai end
  returning jumlah into v_jumlah;
  return v_jumlah <= p_batas;
end;
$$;

revoke execute on function pakai_kuota_kiriman(text, int, int) from public, anon, authenticated;

-- Tambahan: tandai transaksi lunas dan aktifkan undangannya dalam satu pernyataan.
-- Kondisi status = 'menunggu' membuat notifikasi Duitku yang terkirim ulang tidak mengubah apa pun.
-- Mengembalikan slug undangan yang baru diaktifkan, atau null bila tidak ada yang berubah.
create or replace function tandai_lunas(p_order_id text, p_reference text, p_metode text) returns text
language sql set search_path = public as $$
  with lunas as (
    update transactions
       set status = 'lunas', paid_at = now(), duitku_reference = p_reference, metode = coalesce(p_metode, metode)
     where order_id = p_order_id and status = 'menunggu'
     returning invitation_id
  )
  update invitations set status = 'aktif'
   where id in (select invitation_id from lunas)
  returning link_slug;
$$;

revoke execute on function tandai_lunas(text, text, text) from public, anon, authenticated;

-- RLS: pengantin hanya melihat dan mengubah miliknya sendiri
alter table profiles enable row level security;
alter table invitations enable row level security;
alter table galeri enable row level security;
alter table guests enable row level security;
alter table rsvps enable row level security;
alter table wishes enable row level security;
alter table rate_limits enable row level security;
alter table transactions enable row level security;

-- Tamu tidak pernah memakai API database secara langsung. Semua data publik dibaca server.
revoke all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions from anon;

create policy "profil sendiri" on profiles for select using (id = auth.uid() or is_admin());
create policy "ubah nama sendiri" on profiles for update using (id = auth.uid());
revoke insert, update, delete on profiles from authenticated;
grant update (nama) on profiles to authenticated;

create policy "undangan milik sendiri" on invitations for select using (owner_id = auth.uid() or is_admin());
create policy "buat undangan sendiri" on invitations for insert with check (owner_id = auth.uid() and status = 'draft');
create policy "ubah undangan sendiri" on invitations for update using (owner_id = auth.uid()) with check (owner_id = auth.uid());
-- Hak kolom: status dan pemilik tidak bisa diubah dari browser. Revoke per kolom tidak berlaku
-- selama hak tingkat tabel masih ada, jadi hak tabel dicabut lalu kolom yang boleh diberikan ulang.
revoke insert, update, delete on invitations from authenticated;
grant insert (owner_id, link_slug, tema) on invitations to authenticated;
grant update (
  mempelai1_nama, mempelai1_panggilan, mempelai1_ayah, mempelai1_ibu,
  mempelai2_nama, mempelai2_panggilan, mempelai2_ayah, mempelai2_ibu,
  akad_waktu, akad_lokasi, akad_maps_url,
  resepsi_waktu, resepsi_lokasi, resepsi_maps_url,
  rekening_bank, rekening_nomor, rekening_atas_nama
) on invitations to authenticated;

create policy "galeri milik sendiri" on galeri for all using (
  exists (select 1 from invitations i where i.id = invitation_id and (i.owner_id = auth.uid() or is_admin()))
);
create policy "tamu milik sendiri" on guests for all using (
  exists (select 1 from invitations i where i.id = invitation_id and i.owner_id = auth.uid())
);
create policy "rsvp milik sendiri" on rsvps for select using (
  exists (select 1 from invitations i where i.id = invitation_id and (i.owner_id = auth.uid() or is_admin()))
);
create policy "ucapan milik sendiri" on wishes for select using (
  exists (select 1 from invitations i where i.id = invitation_id and (i.owner_id = auth.uid() or is_admin()))
);
create policy "hapus ucapan milik sendiri" on wishes for delete using (
  exists (select 1 from invitations i where i.id = invitation_id and i.owner_id = auth.uid())
);
create policy "transaksi milik sendiri" on transactions for select using (owner_id = auth.uid() or is_admin());
-- rate_limits dan transactions (tulis), wishes (insert), rsvps (insert): hanya service role dari server
revoke insert, update on rsvps, wishes from authenticated;
revoke insert, update, delete on rsvps, transactions from authenticated;
revoke all on rate_limits from authenticated;

-- Storage: bucket publik galeri, 2 MB per berkas, hanya JPG, PNG, WEBP.
-- Unggah dan hapus dilakukan server dengan service role setelah memeriksa pemilik undangan.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('galeri', 'galeri', true, 2097152, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Menjadikan akun admin (jalankan manual setelah akun admin mendaftar):
-- update profiles set role = 'admin' where id = (select id from auth.users where email = 'email-admin@domain.com');

-- Hak akses eksplisit (isi sama dengan supabase/hak-akses.sql).

grant usage on schema public to anon, authenticated, service_role;

-- Server (service role): akses penuh, dipakai hanya di kode server setelah pemeriksaan hak akses.
grant all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions to service_role;
grant execute on function pakai_kuota_kiriman(text, int, int) to service_role;
grant execute on function tandai_lunas(text, text, text) to service_role;
grant execute on function is_admin() to authenticated, service_role;

-- Tamu (anon) tidak memakai API database secara langsung.
revoke all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions from anon;

-- Pengantin dan admin (authenticated): baris tetap dibatasi RLS.
revoke all on profiles, invitations, galeri, guests, rsvps, wishes, rate_limits, transactions from authenticated;
grant select on profiles, invitations, galeri, guests, rsvps, wishes, transactions to authenticated;
grant update (nama) on profiles to authenticated;
grant insert (owner_id, link_slug, tema) on invitations to authenticated;
grant update (
  mempelai1_nama, mempelai1_panggilan, mempelai1_ayah, mempelai1_ibu,
  mempelai2_nama, mempelai2_panggilan, mempelai2_ayah, mempelai2_ibu,
  akad_waktu, akad_lokasi, akad_maps_url,
  resepsi_waktu, resepsi_lokasi, resepsi_maps_url,
  rekening_bank, rekening_nomor, rekening_atas_nama
) on invitations to authenticated;
grant insert, delete on galeri to authenticated;
grant insert, delete on guests to authenticated;
grant delete on wishes to authenticated;
