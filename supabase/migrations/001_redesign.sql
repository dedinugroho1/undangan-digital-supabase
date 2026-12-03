-- Migration 001: redesign (tema data-driven, musik, paket harga, kupon, konten landing, pengaturan, log admin).
-- Jalankan sekali di Supabase Dashboard > SQL Editor setelah skema.sql dan fase-3.sql.
-- Aman dijalankan ulang: tabel memakai "if not exists" dan data awal memakai "on conflict".

-- ============================================================
-- 1. Library musik
-- ============================================================
create table if not exists music_tracks (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,60}$'),
  judul varchar(80) not null,
  artis varchar(80) not null default 'Pixabay',
  kategori text not null check (kategori in ('islami', 'romantis', 'instrumental')),
  berkas text not null check (berkas ~ '^[a-z0-9-]+\.mp3$'),
  sumber_url text,
  lisensi varchar(80) not null default 'Pixabay Content License',
  is_trending boolean not null default false,
  aktif boolean not null default true,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

insert into music_tracks (slug, judul, kategori, berkas, sumber_url, is_trending, urutan) values
  ('nasheed-islamic-background', 'Nasheed Islamic Background', 'islami', 'nasheed-islamic-background.mp3', 'https://pixabay.com/music/ambient-nasheed-islamic-background-133345/', true, 1),
  ('nasheed-peaceful-reflection', 'Islamic Nasheed Peaceful Reflection', 'islami', 'nasheed-peaceful-reflection.mp3', 'https://pixabay.com/music/arabic-islamic-nasheed-peaceful-reflection-573946/', false, 2),
  ('islamic-trending', 'Arabic Islam Islamic Music', 'islami', 'islamic-trending.mp3', 'https://pixabay.com/music/arabic-arabic-islam-islamic-music-545530/', true, 3),
  ('nasheed', 'Nasheed', 'islami', 'nasheed.mp3', 'https://pixabay.com/music/world-nasheed-432919/', false, 4),
  ('sufi-ney', 'Arabic Sufi Ney Background', 'islami', 'sufi-ney.mp3', 'https://pixabay.com/music/arabic-arabic-sufi-ney-background-586137/', false, 5),
  ('oud-journey', 'Arabic Desert Oud Journey', 'islami', 'oud-journey.mp3', 'https://pixabay.com/music/arabic-arabic-desert-oud-journey-573650/', false, 6),
  ('wedding-music', 'Wedding - Wedding Music', 'romantis', 'wedding-music.mp3', 'https://pixabay.com/music/wedding-wedding-wedding-music-643260/', true, 7),
  ('love-lovers-acoustic', 'Love - Love Lovers Music', 'romantis', 'love-lovers-acoustic.mp3', 'https://pixabay.com/music/acoustic-group-love-love-lovers-music-643257/', false, 8),
  ('romantic-wedding', 'Romantic Wedding', 'romantis', 'romantic-wedding.mp3', 'https://pixabay.com/music/wedding-romantic-wedding-640701/', true, 9),
  ('love-inspiring', 'Love Inspring', 'romantis', 'love-inspiring.mp3', 'https://pixabay.com/music/pop-love-inspring-632966/', false, 10),
  ('cinematic-hope', 'Cinematic Hope', 'instrumental', 'cinematic-hope.mp3', 'https://pixabay.com/music/orchestral-cinematic-hope-639607/', false, 11),
  ('soft-piano', 'Soft Piano', 'instrumental', 'soft-piano.mp3', 'https://pixabay.com/music/modern-classical-soft-piano-640706/', false, 12),
  ('piano-pembuka', 'Piano Pembuka (orisinal)', 'instrumental', 'piano-pembuka.mp3', null, false, 13)
on conflict (slug) do update set
  judul = excluded.judul, kategori = excluded.kategori, berkas = excluded.berkas, sumber_url = excluded.sumber_url;

update music_tracks set lisensi = 'Karya orisinal, bebas dipakai' where slug = 'piano-pembuka';

-- ============================================================
-- 2. Tema undangan (tampilan ada di kode lib/tema/registry.ts, data katalog di sini)
-- ============================================================
create table if not exists themes (
  slug text primary key check (slug ~ '^[a-z0-9-]{3,40}$'),
  nama varchar(60) not null,
  kategori text not null check (kategori in ('islami', 'floral', 'elegan', 'minimalis', 'adat')),
  tier text not null default 'basic' check (tier in ('basic', 'premium')),
  deskripsi varchar(200) not null default '',
  musik_default text references music_tracks(slug) on delete set null,
  aktif boolean not null default true,
  baru boolean not null default false,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

insert into themes (slug, nama, kategori, tier, deskripsi, musik_default, baru, urutan) values
  ('sakinah-emerald', 'Sakinah Emerald', 'islami', 'premium', 'Hijau zamrud dan emas dengan bingkai lengkung mihrab, pola geometri, dan rangkaian melati.', 'nasheed-islamic-background', true, 1),
  ('garden-bloom', 'Garden Bloom', 'floral', 'premium', 'Taman bunga peony, peach, dan lavender yang ceria namun tetap anggun.', 'love-lovers-acoustic', true, 2),
  ('editorial-cream', 'Editorial Cream', 'elegan', 'basic', 'Krem hangat bergaya majalah dengan tipografi serif yang tenang.', 'soft-piano', false, 3),
  ('classic-olive', 'Classic Olive', 'minimalis', 'basic', 'Hijau zaitun klasik dengan garis tipis dan ruang lapang.', 'nasheed-peaceful-reflection', false, 4)
on conflict (slug) do update set
  nama = excluded.nama, kategori = excluded.kategori, tier = excluded.tier, deskripsi = excluded.deskripsi, musik_default = excluded.musik_default;

-- Tema undangan sekarang mengacu ke tabel themes, bukan daftar tetap.
alter table invitations drop constraint if exists invitations_tema_check;
alter table invitations drop constraint if exists invitations_tema_fkey;
alter table invitations add constraint invitations_tema_fkey foreign key (tema) references themes(slug) on update cascade;

-- ============================================================
-- 3. Paket harga
-- ============================================================
create table if not exists packages (
  kode text primary key check (kode ~ '^[a-z0-9-]{3,30}$'),
  nama varchar(40) not null,
  harga int not null check (harga > 0),
  harga_coret int check (harga_coret is null or harga_coret > 0),
  deskripsi varchar(200) not null default '',
  fitur text[] not null default '{}',
  batas_foto int not null check (batas_foto between 1 and 40),
  tema_premium boolean not null default false,
  pilih_musik boolean not null default false,
  upload_musik boolean not null default false,
  tanpa_watermark boolean not null default false,
  populer boolean not null default false,
  aktif boolean not null default true,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

insert into packages (kode, nama, harga, harga_coret, deskripsi, fitur, batas_foto, tema_premium, pilih_musik, upload_musik, tanpa_watermark, populer, urutan) values
  ('basic', 'Basic', 99000, 149000, 'Semua yang dibutuhkan untuk undangan yang rapi dan lengkap.',
    array['1 undangan, aktif selamanya', 'Tema Basic', 'Tamu tanpa batas', 'RSVP dan buku ucapan', 'Amplop digital', 'Galeri 6 foto'],
    6, false, false, false, false, false, 1),
  ('premium', 'Premium', 149000, 249000, 'Pilihan favorit pasangan: semua tema dan musik pilihan.',
    array['Semua fitur Basic', 'Semua tema termasuk Premium', 'Galeri 20 foto', 'Pilih musik dari library', 'Cerita cinta', 'Tanpa watermark'],
    20, true, true, false, true, true, 2),
  ('eksklusif', 'Eksklusif', 249000, 399000, 'Untuk acara besar dengan kebutuhan lengkap.',
    array['Semua fitur Premium', 'Galeri 40 foto dan video', 'Upload musik sendiri', 'Live streaming (segera)', 'QR check-in tamu (segera)', 'Prioritas bantuan'],
    40, true, true, true, true, false, 3)
on conflict (kode) do nothing;

-- Galeri tidak lagi dikunci 6 foto; batasnya mengikuti paket dan diperiksa di server.
alter table galeri drop constraint if exists galeri_urutan_check;
alter table galeri add constraint galeri_urutan_check check (urutan between 1 and 40);

-- ============================================================
-- 4. Kolom baru undangan
-- ============================================================
alter table invitations
  add column if not exists paket text not null default 'basic' references packages(kode),
  add column if not exists musik_slug text references music_tracks(slug) on delete set null,
  add column if not exists musik_upload_path text,
  add column if not exists musik_mulai int not null default 0 check (musik_mulai between 0 and 600),
  add column if not exists auto_scroll boolean not null default true,
  add column if not exists auto_scroll_kecepatan text not null default 'normal' check (auto_scroll_kecepatan in ('pelan', 'normal', 'cepat')),
  add column if not exists zona_waktu text not null default 'WIB' check (zona_waktu in ('WIB', 'WITA', 'WIT')),
  add column if not exists cover_path text,
  add column if not exists mempelai1_foto_path text,
  add column if not exists mempelai2_foto_path text,
  add column if not exists mempelai1_instagram varchar(30) check (mempelai1_instagram is null or mempelai1_instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  add column if not exists mempelai2_instagram varchar(30) check (mempelai2_instagram is null or mempelai2_instagram ~ '^[A-Za-z0-9._]{1,30}$'),
  add column if not exists tampilkan_ayat boolean not null default true,
  add column if not exists ayat_teks varchar(600),
  add column if not exists ayat_sumber varchar(80),
  add column if not exists cerita jsonb not null default '[]'::jsonb check (jsonb_typeof(cerita) = 'array'),
  add column if not exists acara_tambahan jsonb not null default '[]'::jsonb check (jsonb_typeof(acara_tambahan) = 'array'),
  add column if not exists turut_mengundang varchar(1000),
  add column if not exists video_url text check (video_url is null or video_url ~ '^https://(www\.youtube\.com/watch\?v=|youtu\.be/)[A-Za-z0-9_-]{6,20}'),
  add column if not exists ewallet_nama varchar(30),
  add column if not exists ewallet_nomor varchar(20) check (ewallet_nomor is null or ewallet_nomor ~ '^[0-9]{8,20}$'),
  add column if not exists ewallet_atas_nama varchar(60),
  add column if not exists kado_penerima varchar(60),
  add column if not exists kado_alamat varchar(300),
  add column if not exists dress_code varchar(200),
  add column if not exists section_tersembunyi text[] not null default '{}',
  add column if not exists urutan_section text[] not null default '{}';

-- Pengantin hanya boleh mengubah kolom isi. Status, paket, dan pemilik tetap diubah server.
grant update (
  tema, musik_slug, musik_mulai, auto_scroll, auto_scroll_kecepatan, zona_waktu,
  cover_path, mempelai1_foto_path, mempelai2_foto_path, mempelai1_instagram, mempelai2_instagram,
  tampilkan_ayat, ayat_teks, ayat_sumber, cerita, acara_tambahan, turut_mengundang, video_url,
  ewallet_nama, ewallet_nomor, ewallet_atas_nama, kado_penerima, kado_alamat, dress_code,
  section_tersembunyi, urutan_section
) on invitations to authenticated;

-- ============================================================
-- 5. Transaksi: harga per paket, upgrade, kupon, refund
-- ============================================================
alter table transactions drop constraint if exists transactions_jumlah_check;
alter table transactions add constraint transactions_jumlah_check check (jumlah > 0);
alter table transactions drop constraint if exists transactions_status_check;
alter table transactions add constraint transactions_status_check check (status in ('menunggu', 'lunas', 'gagal', 'kedaluwarsa', 'refund'));
alter table transactions
  add column if not exists paket text references packages(kode),
  add column if not exists jenis text not null default 'aktivasi' check (jenis in ('aktivasi', 'upgrade')),
  add column if not exists kupon text,
  add column if not exists diskon int not null default 0 check (diskon >= 0),
  add column if not exists catatan_admin varchar(300);
update transactions set paket = 'basic' where paket is null;

-- ============================================================
-- 6. Kupon
-- ============================================================
create table if not exists coupons (
  kode text primary key check (kode ~ '^[A-Z0-9]{3,20}$'),
  jenis text not null check (jenis in ('persen', 'nominal')),
  nilai int not null check (nilai > 0),
  kuota int check (kuota is null or kuota > 0),
  terpakai int not null default 0 check (terpakai >= 0),
  berlaku_sampai timestamptz,
  aktif boolean not null default true,
  created_at timestamptz not null default now(),
  constraint persen_wajar check (jenis <> 'persen' or nilai between 1 and 90)
);

insert into coupons (kode, jenis, nilai, kuota) values ('HEMAT20', 'persen', 20, 100)
on conflict (kode) do nothing;

-- Transaksi lunas sekarang juga menetapkan paket undangan dan memakai kuota kupon, dalam satu pernyataan.
create or replace function tandai_lunas(p_order_id text, p_reference text, p_metode text) returns text
language sql set search_path = public as $$
  with lunas as (
    update transactions
       set status = 'lunas', paid_at = now(), duitku_reference = p_reference, metode = coalesce(p_metode, metode)
     where order_id = p_order_id and status = 'menunggu'
     returning invitation_id, paket, kupon
  ),
  kupon as (
    update coupons set terpakai = terpakai + 1 where kode = (select kupon from lunas)
  )
  update invitations i
     set status = 'aktif', paket = coalesce(lunas.paket, i.paket)
    from lunas
   where i.id = lunas.invitation_id
  returning i.link_slug;
$$;
revoke execute on function tandai_lunas(text, text, text) from public, anon, authenticated;
grant execute on function tandai_lunas(text, text, text) to service_role;

-- ============================================================
-- 7. Tamu: grup dan status kirim/buka
-- ============================================================
alter table guests
  add column if not exists grup varchar(30),
  add column if not exists dikirim_at timestamptz,
  add column if not exists dibuka_at timestamptz,
  add column if not exists dibuka_kali int not null default 0;
revoke insert, update on guests from authenticated;
grant insert (invitation_id, nama, token, grup) on guests to authenticated;
grant update (nama, grup, dikirim_at) on guests to authenticated;

-- ============================================================
-- 8. Ucapan: kehadiran, sematkan, sembunyikan
-- ============================================================
alter table wishes
  add column if not exists kehadiran text check (kehadiran is null or kehadiran in ('hadir', 'tidak_hadir', 'masih_ragu')),
  add column if not exists disematkan boolean not null default false,
  add column if not exists disembunyikan boolean not null default false;
drop policy if exists "atur ucapan milik sendiri" on wishes;
create policy "atur ucapan milik sendiri" on wishes for update using (
  exists (select 1 from invitations i where i.id = invitation_id and (i.owner_id = auth.uid() or is_admin()))
);
drop policy if exists "hapus ucapan milik sendiri" on wishes;
create policy "hapus ucapan milik sendiri" on wishes for delete using (
  exists (select 1 from invitations i where i.id = invitation_id and (i.owner_id = auth.uid() or is_admin()))
);
grant update (disematkan, disembunyikan) on wishes to authenticated;

-- ============================================================
-- 9. Profil: blokir akun
-- ============================================================
alter table profiles add column if not exists diblokir boolean not null default false;

-- ============================================================
-- 10. Konten landing, pengaturan, dan log admin
-- ============================================================
create table if not exists testimonials (
  id uuid primary key default gen_random_uuid(),
  nama varchar(80) not null,
  kota varchar(40) not null,
  kutipan varchar(400) not null,
  rating smallint not null default 5 check (rating between 1 and 5),
  aktif boolean not null default true,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists faqs (
  id uuid primary key default gen_random_uuid(),
  tanya varchar(200) not null,
  jawab varchar(1000) not null,
  aktif boolean not null default true,
  urutan int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists settings (
  kunci text primary key check (kunci ~ '^[a-z_]{3,40}$'),
  nilai jsonb not null,
  updated_at timestamptz not null default now()
);

create table if not exists admin_logs (
  id uuid primary key default gen_random_uuid(),
  admin_id uuid references profiles(id) on delete set null,
  aksi varchar(60) not null,
  target varchar(120),
  detail jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);
create index if not exists admin_logs_waktu_idx on admin_logs (created_at desc);

-- Data contoh untuk tutorial (testimoni dan angka promosi bukan data nyata).
insert into testimonials (nama, kota, kutipan, rating, urutan)
select * from (values
  ('Nadia dan Fikri', 'Bandung', 'Tamu kami banyak yang bilang undangannya cantik sekali. RSVP-nya juga memudahkan kami menghitung katering.', 5, 1),
  ('Salsa dan Arif', 'Yogyakarta', 'Cukup setengah jam untuk mengisi semua data. Link per tamu membuat undangan terasa lebih personal.', 5, 2),
  ('Rina dan Bayu', 'Surabaya', 'Tema Sakinah Emerald pas sekali untuk akad kami. Keluarga besar juga mudah membukanya di HP.', 5, 3),
  ('Dewi dan Hasan', 'Makassar', 'Amplop digitalnya praktis untuk keluarga yang tidak bisa datang. Semua tercatat rapi.', 5, 4),
  ('Putri dan Rangga', 'Medan', 'Fitur auto scroll dan musiknya bikin undangan terasa seperti video. Suka sekali.', 5, 5),
  ('Intan dan Yusuf', 'Semarang', 'Admin cepat membantu saat kami bingung memilih paket. Harga sekali bayar, aktif selamanya.', 5, 6)
) as t(nama, kota, kutipan, rating, urutan)
where not exists (select 1 from testimonials);

insert into faqs (tanya, jawab, urutan)
select * from (values
  ('Apakah undangan aktif selamanya?', 'Ya. Setelah pembayaran diterima, undangan aktif selamanya tanpa biaya bulanan.', 1),
  ('Bagaimana cara membayar?', 'Pembayaran lewat Virtual Account bank atau QRIS. Undangan aktif otomatis setelah pembayaran diterima.', 2),
  ('Apakah bisa mencoba sebelum membayar?', 'Bisa. Anda dapat membuat undangan, mengisi data, dan melihat preview tanpa biaya. Pembayaran hanya saat mengaktifkan undangan.', 3),
  ('Berapa banyak tamu yang bisa diundang?', 'Tidak ada batas. Anda bisa membuat link khusus untuk setiap tamu, lengkap dengan nama mereka di sampul undangan.', 4),
  ('Apakah bisa ganti tema setelah membayar?', 'Bisa. Data undangan tetap aman saat berganti tema. Tema Premium memerlukan paket Premium atau Eksklusif.', 5),
  ('Bagaimana tamu mengirim hadiah?', 'Tamu dapat menyalin nomor rekening atau e-wallet di bagian Amplop Digital, atau mengirim kado ke alamat yang Anda cantumkan.', 6),
  ('Apakah bisa upgrade paket?', 'Bisa kapan saja. Anda cukup membayar selisih harga paket.', 7)
) as t(tanya, jawab, urutan)
where not exists (select 1 from faqs);

insert into settings (kunci, nilai) values
  ('brand', '{"nama": "Undangan Digital", "tagline": "Kabarkan hari bahagia dengan undangan yang berkesan.", "email": "halo@undangan-digital.test"}'::jsonb),
  ('whatsapp_admin', '"6281200000000"'::jsonb),
  ('template_wa', '"Assalamualaikum Warahmatullahi Wabarakatuh.\n\nTanpa mengurangi rasa hormat, kami mengundang Bapak/Ibu/Saudara/i {nama} untuk hadir di acara pernikahan kami.\n\nInformasi lengkap acara dapat dilihat di:\n{link}\n\nMerupakan kebahagiaan bagi kami apabila Bapak/Ibu/Saudara/i berkenan hadir dan memberikan doa restu.\n\nTerima kasih."'::jsonb),
  ('statistik_landing', '{"undangan": 12480, "tamu": 1250000, "ucapan": 386000, "rating": 4.9, "pasangan": "1.000+"}'::jsonb)
on conflict (kunci) do nothing;

-- ============================================================
-- 11. Storage: musik unggahan pengantin (paket Eksklusif), 8 MB, MP3 saja
-- ============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('musik', 'musik', true, 8388608, array['audio/mpeg'])
on conflict (id) do update
  set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

-- ============================================================
-- 12. RLS dan hak akses tabel baru
-- ============================================================
alter table music_tracks enable row level security;
alter table themes enable row level security;
alter table packages enable row level security;
alter table coupons enable row level security;
alter table testimonials enable row level security;
alter table faqs enable row level security;
alter table settings enable row level security;
alter table admin_logs enable row level security;

-- Katalog dibaca pengguna login; perubahan hanya oleh admin.
drop policy if exists "baca musik" on music_tracks;
create policy "baca musik" on music_tracks for select to authenticated using (aktif or is_admin());
drop policy if exists "kelola musik" on music_tracks;
create policy "kelola musik" on music_tracks for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "baca tema" on themes;
create policy "baca tema" on themes for select to authenticated using (aktif or is_admin());
drop policy if exists "kelola tema" on themes;
create policy "kelola tema" on themes for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "baca paket" on packages;
create policy "baca paket" on packages for select to authenticated using (aktif or is_admin());
drop policy if exists "kelola paket" on packages;
create policy "kelola paket" on packages for all to authenticated using (is_admin()) with check (is_admin());

-- Kupon tidak boleh dilihat pengantin (kode dicek di server).
drop policy if exists "kelola kupon" on coupons;
create policy "kelola kupon" on coupons for all to authenticated using (is_admin()) with check (is_admin());

drop policy if exists "kelola testimoni" on testimonials;
create policy "kelola testimoni" on testimonials for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "kelola faq" on faqs;
create policy "kelola faq" on faqs for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "kelola pengaturan" on settings;
create policy "kelola pengaturan" on settings for all to authenticated using (is_admin()) with check (is_admin());
drop policy if exists "baca log admin" on admin_logs;
create policy "baca log admin" on admin_logs for select to authenticated using (is_admin());

grant all on music_tracks, themes, packages, coupons, testimonials, faqs, settings, admin_logs to service_role;
revoke all on music_tracks, themes, packages, coupons, testimonials, faqs, settings, admin_logs from anon;
revoke all on music_tracks, themes, packages, coupons, testimonials, faqs, settings, admin_logs from authenticated;
grant select on music_tracks, themes, packages to authenticated;
grant insert, update, delete on music_tracks, themes, packages, coupons, testimonials, faqs, settings to authenticated;
grant select on coupons, testimonials, faqs, settings, admin_logs to authenticated;

-- ============================================================
-- 13. Data demo: rapikan undangan contoh /rizky-ayu dan ucapan uji
-- ============================================================
update invitations set rekening_atas_nama = 'Rizky Ramadhan' where link_slug = 'rizky-ayu';
delete from wishes
 where invitation_id = (select id from invitations where link_slug = 'rizky-ayu')
   and (nama like 'Batas %' or nama like 'Uji %');
update wishes set pesan = 'Selamat menempuh hidup baru, semoga menjadi keluarga yang sakinah, mawaddah, warahmah. Barakallah.'
 where invitation_id = (select id from invitations where link_slug = 'rizky-ayu') and pesan like '<b>%';
