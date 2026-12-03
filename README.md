# Undangan Digital

Undangan Digital adalah layanan undangan pernikahan digital dengan harga Rp99.000 sekali bayar per undangan: pengantin memilih tema, mengisi data acara, membayar lewat Duitku, lalu membagikan link undangan ke setiap tamu.

## Fitur utama

- Pendaftaran dan login pengantin dengan email dan password.
- Halaman depan dengan penjelasan layanan, katalog 2 tema, dan harga Rp99.000 sekali bayar.
- Preview tema Editorial Cream dan Classic Olive.
- Buat undangan dengan pilihan tema dan link unik (huruf kecil, angka, strip) yang dicek ketersediaannya.
- Data mempelai, orang tua, Akad, dan Resepsi, lengkap dengan tautan Google Maps.
- Rekening amplop digital dengan tombol Salin Nomor.
- Galeri foto (maksimal 6 foto, 2 MB per foto) atau foto contoh.
- Status undangan: Draft, Menunggu Pembayaran, Aktif.
- Pembayaran aktivasi lewat Duitku (Virtual Account atau QRIS) mode Sandbox.
- Undangan publik hanya terbuka untuk umum bila berstatus Aktif. Pemilik dan admin melihat banner Mode Preview.
- Cover dengan nama tamu dari link, tombol Buka Undangan, dan musik latar dengan tombol putar dan jeda.
- Hitung mundur acara, profil mempelai, Simpan ke Kalender, dan galeri dengan lightbox.
- RSVP (Hadir, Tidak Hadir, Masih Ragu, jumlah tamu 1 sampai 5) dan buku ucapan.
- Pembuat link tamu dari daftar nama, dengan tombol Salin Link dan Salin Pesan WhatsApp.
- Rekap RSVP dan hapus ucapan spam oleh pemilik undangan.
- Panel admin: ringkasan undangan Draft dan Aktif, total pendapatan dari transaksi lunas, tabel undangan dan transaksi, serta aktivasi manual.
- Notifikasi Duitku diverifikasi lewat tanda tangan, pencocokan nominal, dan pengecekan ulang status ke Duitku, serta tidak diproses dua kali.

## Menjalankan di komputer lokal

1. Salin `.env.example` menjadi `.env.local`.
2. Isi semua variabel di `.env.local` (lihat tabel di bawah).
3. Jalankan `bun install`.
4. Jalankan `bun run dev`, lalu buka http://localhost:3000.

Skema database dijalankan sekali di Supabase: buka SQL Editor, tempel isi `supabase/skema.sql`, lalu jalankan. Berkas ini membuat tabel, fungsi, kebijakan RLS, hak akses, dan bucket `galeri`. Project yang sudah menjalankan skema versi sebelumnya cukup menjalankan `supabase/hak-akses.sql` dan `supabase/fase-3.sql`.

Untuk menjadikan sebuah akun sebagai admin, daftar lewat aplikasi lalu jalankan di SQL Editor:

```sql
update profiles set role = 'admin' where id = (select id from auth.users where email = 'email-admin@domain.com');
```

Perintah lain: `bun run lint`, `bun run typecheck`, dan `bun run build`.

## Variabel lingkungan

| Variabel | Keterangan |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | URL project Supabase, tanpa akhiran `/rest/v1/`. |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Kunci anon (publishable) Supabase. |
| `SUPABASE_SERVICE_ROLE_KEY` | Kunci service role Supabase. Hanya dibaca di server. |
| `DUITKU_MERCHANT_CODE` | Kode proyek (merchant code) dari dashboard Duitku. |
| `DUITKU_API_KEY` | API Key proyek Duitku. Hanya dibaca di server. |
| `DUITKU_BASE_URL` | `https://sandbox.duitku.com/webapi/api/merchant` untuk Sandbox. |
| `DUITKU_CALLBACK_URL` | Alamat publik callback, misalnya `https://domain-anda/api/duitku/callback`. |
| `APP_URL` | Alamat aplikasi, dipakai sebagai alamat kembali dari halaman pembayaran Duitku. |
| `FORM_SECRET` | Rahasia acak minimal 32 karakter untuk stempel waktu formulir. |
| `IP_HASH_SECRET` | Rahasia acak minimal 32 karakter untuk menyamarkan IP pada batas kiriman. |

`SUPABASE_SERVICE_ROLE_KEY` dan `DUITKU_API_KEY` memberi akses penuh ke database dan akun pembayaran. Jangan dibagikan, jangan ditaruh di kode, dan jangan di-commit. Semua berkas `.env*` selain `.env.example` sudah masuk `.gitignore`.

Harga Rp99.000 ditetapkan di kode server (`HARGA_UNDANGAN` di `lib/duitku.ts`) dan dikunci oleh constraint database, jadi tidak diatur lewat variabel lingkungan.

Rahasia acak bisa dibuat dengan `openssl rand -hex 32`.

## Deploy ke Vercel

1. Hubungkan repository project ini ke Vercel (New Project, pilih repository).
2. Isi semua variabel lingkungan di atas di dashboard Vercel (Settings, Environment Variables). Isi `APP_URL` dengan domain produksi.
3. Atur `DUITKU_CALLBACK_URL` ke `https://domain-produksi/api/duitku/callback`, dan isi alamat yang sama sebagai Url Callback Proyek di dashboard Duitku.
4. Deploy. Setelah variabel lingkungan diubah, lakukan Redeploy agar nilai baru terpakai.
