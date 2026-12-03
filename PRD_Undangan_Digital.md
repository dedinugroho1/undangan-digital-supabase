# Undangan Digital

---

## 1. Ringkasan & Tujuan Aplikasi
- **Nama Aplikasi**: Undangan Digital
- **Penjelasan Singkat**: Layanan mini-SaaS untuk membuat undangan pernikahan digital yang dibayar sekali (Rp99.000 per undangan) dan aktif selamanya. Calon pengantin memilih tema, mengisi data acara, memilih link undangan sendiri, membayar lewat Duitku, lalu undangan publiknya aktif otomatis.
- **Masalah yang Diselesaikan**:
  - Calon pengantin ingin undangan yang rapi dan mudah dibagikan tanpa harus menyewa desainer atau belajar membuat website.
  - Pengantin perlu mengetahui siapa saja tamu yang hadir, tidak hadir, atau masih ragu, tanpa harus menghitung manual dari pesan WhatsApp.
  - Pengantin ingin setiap tamu menerima link yang menyebut namanya, sehingga undangan terasa personal.
  - Pemilik layanan membutuhkan cara sederhana untuk melihat jumlah undangan, pendapatan, dan mengaktifkan undangan secara manual bila diperlukan.
- **Pengguna Aplikasi**:
  - Tamu (tanpa login): membuka undangan publik, mengisi RSVP, menulis ucapan, dan melihat amplop digital.
  - Pengantin (login email dan password): membuat dan mengelola undangan miliknya sendiri, membuat link tamu, melihat rekap RSVP, dan menghapus ucapan spam di undangannya.
  - Admin pemilik SaaS: melihat ringkasan undangan dan pendapatan, melihat tabel undangan dan transaksi, serta mengaktifkan atau menonaktifkan undangan secara manual.
- **Target Keberhasilan**:
  - Pengantin dapat menyelesaikan pembayaran dan melihat undangan berstatus Aktif dalam satu sesi (asumsi: di bawah 15 menit dari pendaftaran).
  - Tidak ada transaksi lunas yang diproses dua kali (asumsi: 0 kasus ganda pada uji sandbox).
  - Tidak ada tamu yang melihat undangan berstatus selain Aktif (asumsi: 0 kebocoran akses pada uji halaman publik).

---

## 2. Batasan Pembuatan Sistem (Versi Awal MVP)
### Yang Dikerjakan:
- Pendaftaran dan login pengantin dengan email dan password.
- Halaman depan yang berisi penjelasan layanan, katalog 2 tema, dan harga Rp99.000 sekali bayar.
- Preview katalog tema Editorial Cream dan Classic Olive.
- Buat undangan dengan pilihan tema.
- Link unik undangan dengan huruf kecil, angka, dan strip, dicek ketersediaannya.
- Isi data mempelai, orang tua, dan acara.
- Lokasi Akad dan Resepsi dengan Google Maps.
- Rekening amplop digital dengan Salin Nomor.
- Upload foto galeri atau memakai foto contoh.
- Status undangan: Draft, Menunggu Pembayaran, Aktif.
- Pembayaran aktivasi lewat Duitku (VA atau QRIS) mode Sandbox.
- Undangan publik hanya terbuka untuk umum bila status Aktif.
- Banner Mode Preview (Belum Aktif) untuk pemilik dan admin.
- Cover dengan nama tamu dari link, default "Tamu Undangan".
- Tombol Buka Undangan yang memulai musik latar.
- Musik latar bebas hak cipta dengan tombol putar dan jeda.
- Hitung mundur acara.
- Profil mempelai dan orang tua.
- Simpan ke Kalender pada Akad dan Resepsi.
- Galeri foto dengan lightbox.
- RSVP dengan pilihan Hadir, Tidak Hadir, Masih Ragu, dan jumlah tamu 1-5.
- Buku ucapan dengan ucapan terbaru di atas.
- Pembuat link tamu: tempel nama tamu per baris.
- Link per tamu dengan tombol Salin Link dan Salin Pesan WhatsApp.
- Rekap RSVP: Hadir, Tidak Hadir, Masih Ragu, dan total tamu.
- Hapus ucapan spam oleh pengantin pemilik undangan.
- Admin: ringkasan undangan Draft dan Aktif.
- Admin: total pendapatan dari transaksi lunas.
- Admin: tabel undangan dan tabel transaksi.
- Admin: aktifkan atau nonaktifkan undangan secara manual.
- Verifikasi tanda tangan notifikasi Duitku, pencocokan nominal, dan pengecekan ulang status ke Duitku.
- Notifikasi pembayaran tidak diproses dua kali.
- Status Aktif hanya berasal dari notifikasi Duitku yang terverifikasi (atau aktivasi manual oleh admin).
- Nama tamu maksimal 60 karakter.
- Ucapan maksimal 500 karakter.
- Perlindungan bot dan batas kiriman per IP untuk RSVP dan ucapan.
- Nama dan ucapan ditampilkan sebagai teks biasa.
- Pengantin hanya dapat mengakses undangan dan RSVP miliknya.
- Peran admin hanya ditetapkan lewat database dan dicek di server.
- Tambahan teknis yang mutlak diperlukan: middleware pengecekan sesi untuk halaman dashboard dan admin (agar butir akses di atas berjalan); tabel pembatas kiriman per IP (agar butir batas kiriman berjalan); tabel tagihan (agar butir pembayaran berjalan).

### Yang Tidak Dikerjakan di Versi Awal:
- Semua fitur di luar daftar Yang Dikerjakan.
- Login untuk tamu. Tamu cukup membuka link undangan.

### Asumsi & Pertanyaan Terbuka:
- **Asumsi**:
  - Satu akun pengantin boleh membuat lebih dari satu undangan, dan setiap undangan dibayar Rp99.000 secara terpisah.
  - Setiap undangan boleh memiliki maksimal 6 foto galeri, tiap foto maksimal 2 MB, format JPG, PNG, atau WEBP. Foto contoh tersedia bila pengantin tidak mengunggah foto.
  - Musik latar adalah satu lagu bebas hak cipta yang disediakan pemilik layanan dan tidak bisa diganti pengantin.
  - Nonaktifkan secara manual oleh admin mengembalikan status undangan ke Draft. Pengantin masih boleh mengubah data saat status Aktif.
  - Total tamu di rekap RSVP dihitung dari jumlah tamu pada RSVP berstatus Hadir. Setiap undangan dibatasi maksimal 300 nama tamu, dan waktu, zona waktu yang dipakai adalah WIB.
  - Hitung mundur dihitung menuju waktu Akad. Pesan WhatsApp memakai satu teks standar yang berisi nama tamu dan link undangannya.
  - Pembatas kiriman untuk RSVP dan ucapan adalah 10 kiriman per IP per jam.
- **Pertanyaan Terbuka**:
  - Lagu musik latar mana yang akan dipakai (sebutkan sumber dan lisensinya), atau apakah pemilik layanan akan mengunggah file musik sendiri yang sudah berlisensi bebas?
  - Metode VA mana saja yang sudah aktif di akun Duitku Sandbox Anda? Pilihan kode metode akan disesuaikan dengan daftar tersebut.
  - Apakah pengantin boleh mengubah tema undangan setelah status Aktif, atau tema dikunci setelah pembayaran?

---

## 3. Daftar Halaman & Struktur Menu
### A. Area Publik (Tanpa Login)
- `/` (Halaman Depan): penjelasan singkat layanan, katalog 2 tema dengan tombol preview, harga Rp99.000 sekali bayar, dan tombol Buat Undangan.
- `/tema/editorial-cream` (Preview Tema Editorial Cream): contoh tampilan undangan dengan data dummy dan tombol Buat Undangan dengan tema ini.
- `/tema/classic-olive` (Preview Tema Classic Olive): contoh tampilan undangan dengan data dummy dan tombol Buat Undangan dengan tema ini.
- `/daftar` (Daftar): form nama, email, dan password.
- `/masuk` (Masuk): form email dan password.
- `/[slug]` (Undangan Publik): cover, buka undangan, musik, hitung mundur, profil, akad dan resepsi, galeri, amplop digital, RSVP, dan buku ucapan. Bila status belum Aktif, halaman hanya bisa dibuka oleh pemilik atau admin dengan banner Mode Preview (Belum Aktif). Tamu yang membuka link dengan parameter `?tamu=TOKEN` melihat nama tamu di cover.

### B. Area Pengantin (Login)
- `/dashboard` (Undangan Saya): daftar undangan milik pengantin dengan status masing-masing dan tombol Buat Undangan.
- `/dashboard/undangan/baru` (Buat Undangan): pilih tema dan isi link unik.
- `/dashboard/undangan/[id]` (Edit Undangan): form data mempelai, orang tua, acara, Maps, rekening amplop, dan galeri. Pada bagian bawah terdapat status undangan dan tombol Aktifkan Undangan (Rp99.000).
- `/dashboard/undangan/[id]/tamu` (Pembuat Link Tamu): tempel nama per baris, daftar link per tamu, Salin Link, dan Salin Pesan WhatsApp.
- `/dashboard/undangan/[id]/rsvp` (Rekap RSVP): ringkasan Hadir, Tidak Hadir, Masih Ragu, dan total tamu, serta daftar ucapan dengan tombol hapus.

### C. Area Admin
- `/admin` (Ringkasan & Tabel): ringkasan jumlah undangan Draft dan Aktif, total pendapatan transaksi lunas, tabel undangan dengan tombol aktifkan atau nonaktifkan, dan tabel transaksi.

### D. Endpoint Server (Tidak Ditampilkan sebagai Halaman)
- `/api/duitku/callback` (POST): menerima notifikasi pembayaran dari Duitku.
- Simpan dan hapus data, RSVP, dan ucapan dijalankan lewat Server Actions di halaman terkait.

---

## 4. Pedoman UI/UX & Design System
- **Skema Warna**:
  - Warna utama produk (tombol utama, link aktif, fokus input, aksen penting): `#5C6B57`. Teks di atas latar `#5C6B57` memakai `#FFFFFF`.
  - Skala turunan dari hue yang sama: 50 `#F3F6F2`, 100 `#E3EAE1`, 200 `#C8D4C5`, 300 `#A6B7A2`, 400 `#839A80`, 500 `#5C6B57` (utama), 600 `#4F5C4A` (hover), 700 `#424E3E`, 800 `#353F32`, 900 `#283026`. Latar lembut dan badge memakai 50 sampai 100 dengan teks 700 sampai 900.
  - Tema 1 Editorial Cream (halaman depan, dashboard, admin, dan preview tema Editorial Cream): latar `#FAF7F2`, permukaan `#FFFFFF`, kontras `#F3EDE2`, teks `#2C2520`, teks sekunder `#6E6259`, garis `#E6DDD1`, aksen utama `#5C6B57`, aksen kedua `#B5945B`.
  - Tema 2 Classic Olive (hanya undangan publik bertema Classic Olive): latar `#F4F5F0`, permukaan `#FFFFFF`, kontras `#E7EAE0`, teks `#1F241C`, teks sekunder `#525B4D`, garis `#D6DCCB`, aksen utama `#3D523B`, aksen kedua `#9E7B42`.
  - Warna status fungsional: sukses `#2F6B3A`, peringatan `#8A6A1F`, error `#9B2C2C`. Warna ini hanya untuk status.
  - Token CSS di `globals.css` memakai `@theme` Tailwind untuk Tema 1. Tema 2 dipasang lewat atribut `data-tema="classic-olive"` pada pembungkus undangan publik yang menimpa variabel warna.
- **Tipografi**:
  - Cormorant Garamond (berat 400 atau 500, tidak tebal) untuk judul dan nama mempelai. H1 desktop 44px, H2 32px, H3 24px.
  - Plus Jakarta Sans untuk seluruh UI, body 16px (undangan publik 17px), line-height 1.6, panjang baris maksimal sekitar 70 karakter.
  - JetBrains Mono untuk harga, link, hitung mundur, dan kode transaksi, ukuran 14px sampai 16px.
  - Font dimuat lewat `next/font/google`.
- **Aturan Komponen**:
  - Radius: tombol dan input 4px, kartu dan panel 6px. Tidak ada elemen dengan sudut lebih dari 6px.
  - Garis 1px berwarna `#E6DDD1` (Tema 1) sebagai pemisah dan batas kartu. Tanpa bayangan tebal. Kartu hanya memakai garis.
  - Tombol tanpa bayangan. Tombol utama berlatar `#5C6B57` dengan teks putih. Tombol sekunder berbatas garis 1px.
  - Hover hanya pada elemen yang bisa diklik (tombol, link, baris tabel yang punya aksi).
  - Setiap komponen interaktif memiliki state hover, focus (cincin 2px warna `#5C6B57`), active, disabled, loading, empty, dan error.
- **Nuansa & Vibe**: Undangan terasa seperti kartu cetak mewah di atas kertas krem yang tenang, dengan garis halus dan huruf serif yang anggun. Dashboard terasa seperti buku catatan rapi dengan bahasa visual yang sama.
- **Gambar & Aset**:
  - Foto galeri berasal dari unggahan pengantin. Bila tidak ada unggahan, sistem memakai foto contoh berupa placeholder netral (kotak abu muda bertuliskan "Foto Contoh" dalam SVG di `/public/contoh/`).
  - Ikon memakai lucide-react dengan ukuran 20px dan garis 1.5px.
  - Alt text bermakna untuk setiap foto galeri, misalnya "Foto galeri pasangan nomor 2 di taman".
  - Tidak memakai foto stok acak, ilustrasi 3D atau AI generik, clipart bunga kartun, kelopak bunga jatuh, atau avatar inisial.
- **Larangan UI**:
  - Jangan memakai gradien di latar, tombol, atau teks. Gunakan isi solid dari warna tema.
  - Jangan memakai glow, bayangan tebal, atau glassmorphism. Gunakan garis 1px.
  - Jangan menambah warna aksen lain selain warna tema dan warna status. Gunakan skala dari hue yang sama.
  - Jangan memakai emoji atau ikon sparkle sebagai ikon fitur, penanda, atau pengganti teks. Gunakan lucide-react.
  - Jangan memakai kelopak bunga jatuh atau animasi yang menutupi teks. Animasi hanya fade halus dan geser kecil dengan durasi 600ms sampai 900ms.
  - Jangan memakai font script atau font dekoratif yang sulit dibaca di HP.
  - Jangan memakai mode gelap hitam pekat.
  - Jangan memakai biru bawaan framework. Semua tombol dan tautan memakai warna tema.
  - Jangan membuat animasi memantul (bounce). Pastikan ada fallback `prefers-reduced-motion` yang menampilkan konten tanpa animasi.

---

## 5. Pembagian Hak Akses Pengguna
| Menu / Halaman | Publik (Tamu, Tanpa Login) | Pengantin (Login) | Admin |
| :--- | :---: | :---: | :---: |
| Halaman Depan dan Preview Tema | Ya | Ya | Ya |
| Daftar dan Masuk | Ya | Tidak (sudah masuk) | Tidak (sudah masuk) |
| Undangan Publik (Status Aktif) | Ya | Ya | Ya |
| Undangan Publik (Status Belum Aktif) | Tidak | Ya (milik sendiri, dengan banner) | Ya (dengan banner) |
| RSVP dan Buku Ucapan (Kirim) | Ya (lewat link undangan Aktif) | Ya (sebagai tamu) | Tidak |
| Dashboard Undangan Saya | Tidak | Ya (milik sendiri) | Tidak |
| Buat dan Edit Undangan | Tidak | Ya (milik sendiri) | Tidak |
| Aktivasi Pembayaran Duitku | Tidak | Ya (milik sendiri) | Tidak |
| Pembuat Link Tamu | Tidak | Ya (milik sendiri) | Tidak |
| Rekap RSVP dan Hapus Ucapan | Tidak | Ya (milik sendiri) | Tidak |
| Ringkasan dan Tabel Undangan dan Transaksi | Tidak | Tidak | Ya |
| Aktifkan atau Nonaktifkan Undangan | Tidak | Tidak | Ya |

Pengantin hanya dapat melihat dan mengubah data milik akunnya sendiri. Peran admin ditetapkan lewat tabel `profiles` di database dan dicek di server.

---

## 6. Alur Kerja dan Fitur Utama

### A. Pendaftaran dan Login Pengantin
1. **Cara Kerja**: Pengantin mengisi nama, email, dan password di `/daftar`, lalu masuk di `/masuk`. Setelah masuk, pengantin diarahkan ke `/dashboard`.
2. **Aturan Sistem**:
   - Password minimal 8 karakter. Password tidak pernah disimpan dalam teks biasa (ditangani oleh Supabase Auth).
   - Email yang sudah terdaftar menampilkan pesan "Email ini sudah terdaftar. Silakan masuk."
   - Peran baru selalu `pengantin`. Pengantin tidak bisa mengubah perannya sendiri.
   - Tombol Keluar menghapus sesi dan kembali ke `/masuk`.
3. **Kriteria Penerimaan**:
   - Saat data pendaftaran lengkap dan valid, maka akun dibuat dan pengantin masuk ke `/dashboard`.
   - Saat email sudah terdaftar, maka muncul pesan "Email ini sudah terdaftar. Silakan masuk." dan akun tidak dibuat ulang.
   - Saat pengguna belum masuk membuka `/dashboard`, maka pengguna diarahkan ke `/masuk`.

### B. Halaman Depan dan Preview Katalog Tema
1. **Cara Kerja**: Pengunjung melihat penjelasan layanan dan harga Rp99.000 sekali bayar di `/`. Pengunjung memilih katalog tema untuk melihat contoh di `/tema/editorial-cream` atau `/tema/classic-olive`, lalu menekan Buat Undangan.
2. **Aturan Sistem**:
   - Preview tema memakai data dummy dan tidak bisa diisi, serta tidak tersimpan.
   - Tombol Buat Undangan mengarah ke `/daftar` bila belum masuk, atau ke `/dashboard/undangan/baru` bila sudah masuk, dengan tema yang dipilih.
   - Harga ditampilkan sebagai "Rp99.000 sekali bayar, aktif selamanya" memakai JetBrains Mono.
3. **Kriteria Penerimaan**:
   - Saat pengunjung menekan preview Classic Olive, maka halaman menampilkan contoh undangan dengan warna Tema 2.
   - Saat pengunjung menekan Buat Undangan dari preview tema, maka tema yang dipilih terbawa ke formulir buat undangan.

### C. Buat Undangan dan Link Unik
1. **Cara Kerja**: Pengantin memilih tema, mengisi link unik, lalu menekan Simpan. Undangan baru dibuat dengan status Draft, lalu pengantin diarahkan ke halaman edit.
2. **Aturan Sistem**:
   - Link unik hanya boleh huruf kecil `a-z`, angka `0-9`, dan strip `-`. Panjang 3 sampai 40 karakter. Tidak boleh diawali atau diakhiri strip.
   - Link unik harus unik di seluruh sistem. Pengecekan dilakukan di server saat pengantin berhenti mengetik (debounce 500ms) dan ulang saat Simpan.
   - Kata yang dicadangkan tidak boleh dipakai: `dashboard`, `admin`, `api`, `masuk`, `daftar`, `tema`, `auth`, `contoh`.
3. **Kriteria Penerimaan**:
   - Saat link diisi `Andi-Siti`, maka muncul pesan "Gunakan huruf kecil, angka, dan strip saja."
   - Saat link `andi-siti` sudah dipakai undangan lain, maka muncul pesan "Link ini sudah dipakai. Coba link lain." dan undangan tidak tersimpan.
   - Saat link `andi-siti` tersedia dan disimpan, maka undangan berstatus Draft dan muncul di daftar undangan pengantin.

### D. Isi Data Undangan (Mempelai, Orang Tua, Acara, Maps, Rekening, Galeri)
1. **Cara Kerja**: Pengantin membuka halaman edit, mengisi data mempelai dan orang tua, data Akad dan Resepsi (tanggal, jam, lokasi, tautan Google Maps), rekening amplop, lalu mengunggah foto galeri atau memilih foto contoh. Tiap bagian disimpan lewat tombol Simpan Bagian.
2. **Aturan Sistem**:
   - Nama mempelai maksimal 60 karakter. Nama orang tua maksimal 80 karakter. Lokasi acara maksimal 200 karakter.
   - Tautan Google Maps harus diawali `https://maps.google.com`, `https://www.google.com/maps`, atau `https://maps.app.goo.gl`. Tautan lain ditolak dengan pesan "Gunakan tautan Google Maps."
   - Rekening amplop berisi nama bank, nomor rekening (hanya angka, 6 sampai 20 digit), dan atas nama. Halaman publik menampilkan nomor dengan tombol Salin Nomor.
   - Galeri menerima maksimal 6 foto. Tiap foto maksimal 2 MB, format JPG, PNG, atau WEBP. Foto diunggah ke Supabase Storage bucket `galeri`.
3. **Kriteria Penerimaan**:
   - Saat tautan Maps diisi dengan alamat dari domain lain, maka muncul pesan "Gunakan tautan Google Maps." dan data tidak tersimpan.
   - Saat foto berukuran 3 MB diunggah, maka muncul pesan "Ukuran foto maksimal 2 MB." dan foto tidak tersimpan.
   - Saat tidak ada foto yang diunggah, maka galeri di undangan publik menampilkan foto contoh dengan label "Foto Contoh".

### E. Status dan Pembayaran Aktivasi Duitku
1. **Cara Kerja**: Pengantin menekan Aktifkan Undangan (Rp99.000). Server membuat tagihan Duitku (VA atau QRIS) dengan harga yang ditetapkan server, mengubah status menjadi Menunggu Pembayaran, lalu mengarahkan pengantin ke halaman pembayaran Duitku Sandbox. Setelah pembayaran, Duitku mengirim notifikasi ke `/api/duitku/callback`. Server memverifikasi, lalu mengubah status menjadi Aktif.
2. **Aturan Sistem**:
   - Harga Rp99.000 ditetapkan di server (`HARGA_UNDANGAN = 99000`). Nilai dari browser tidak dipakai.
   - Aktivasi hanya bisa dimulai bila data inti lengkap: nama kedua mempelai, waktu dan lokasi Akad, waktu dan lokasi Resepsi. Bila belum lengkap, muncul pesan "Lengkapi data inti sebelum mengaktifkan undangan."
   - Kode pesanan dibuat server dengan format `UD-YYYYMMDD-XXXXX` (XXXXX huruf dan angka acak). Kode pesanan unik.
   - Notifikasi valid bila: (1) tanda tangan MD5 sesuai rumus Duitku (`merchantCode + amount + merchantOrderId + apiKey`), (2) nominal sama dengan `HARGA_UNDANGAN`, (3) status pada pengecekan ulang ke Duitku (`transactionStatus`) bernilai sukses (kode `00`). Jika salah satu gagal, status tidak berubah dan server mencatat log.
   - Notifikasi ganda tidak diproses dua kali. Perubahan status hanya dilakukan dengan `UPDATE ... WHERE status = 'menunggu'`. Bila tidak ada baris yang berubah, server membalas sukses tanpa mengubah apa pun.
   - Status Aktif hanya datang dari callback yang lolos verifikasi atau dari aktivasi manual admin.
3. **Kriteria Penerimaan**:
   - Saat data inti belum lengkap dan pengantin menekan Aktifkan Undangan, maka tagihan tidak dibuat dan status tetap Draft.
   - Saat notifikasi Duitku memiliki tanda tangan salah, maka status tetap Menunggu Pembayaran dan transaksi tidak berubah menjadi lunas.
   - Saat notifikasi yang sama dikirim dua kali, maka undangan hanya diaktifkan sekali dan transaksi tercatat lunas satu kali.
   - Saat pembayaran terverifikasi, maka status undangan berubah menjadi Aktif dan tombol aktivasi berubah menjadi "Undangan Aktif".

### F. Undangan Publik
1. **Cara Kerja**: Tamu membuka `/[slug]`. Cover menampilkan nama tamu dari link (atau "Tamu Undangan"). Tamu menekan Buka Undangan, musik latar mulai berputar, dan tamu dapat memutar atau menjeda musik. Tamu melihat profil, hitung mundur, Akad dan Resepsi, galeri, amplop digital, RSVP, dan buku ucapan.
2. **Aturan Sistem**:
   - Undangan dengan status Aktif terbuka untuk umum. Undangan selain Aktif hanya terbuka untuk pemilik dan admin, dengan banner "Mode Preview (Belum Aktif)" di bagian atas. Tamu lain melihat halaman "Undangan belum tersedia" tanpa data.
   - Nama tamu diambil dari parameter `?tamu=TOKEN` lewat server. Bila token tidak ditemukan atau tidak cocok dengan undangan tersebut, cover menampilkan "Tamu Undangan".
   - Hitung mundur menuju waktu Akad dalam format hari, jam, menit, dan detik memakai JetBrains Mono. Bila waktu sudah lewat, tampil "Acara telah berlangsung".
   - Simpan ke Kalender membuat berkas `.ics` di browser untuk Akad atau Resepsi. Berkas memuat judul acara, waktu, dan lokasi.
   - Galeri dibuka di lightbox. Tombol tutup dan panah bisa dipakai dengan keyboard (Esc dan panah kiri atau kanan).
   - Musik latar: tombol Buka Undangan memulai musik. Tombol putar atau jeda tersedia selama undangan dibuka. Musik tidak diputar otomatis sebelum tamu menekan Buka Undangan.
   - Tema Classic Olive memakai variabel warna Tema 2. Tema Editorial Cream memakai variabel warna Tema 1.
3. **Kriteria Penerimaan**:
   - Saat undangan berstatus Draft dan tamu membuka link, maka tamu melihat "Undangan belum tersedia" dan tidak melihat data mempelai.
   - Saat pemilik membuka undangan Draft, maka banner "Mode Preview (Belum Aktif)" tampil di atas halaman.
   - Saat tamu membuka link dengan `?tamu=` yang valid, maka cover menampilkan nama tamu tersebut.
   - Saat tamu menekan Simpan ke Kalender pada Akad, maka berkas `.ics` terunduh dan dapat dibuka di aplikasi kalender.

### G. RSVP dan Buku Ucapan
1. **Cara Kerja**: Tamu mengisi nama, memilih Hadir, Tidak Hadir, atau Masih Ragu, mengisi jumlah tamu (1 sampai 5), lalu menekan Kirim RSVP. Tamu juga dapat menulis ucapan. Ucapan baru tampil di atas daftar ucapan.
2. **Aturan Sistem**:
   - Nama maksimal 60 karakter. Ucapan maksimal 500 karakter. Pelanggaran batas ditolak di server dengan pesan "Nama maksimal 60 karakter" atau "Ucapan maksimal 500 karakter".
   - Jumlah tamu wajib diisi dengan angka 1 sampai 5.
   - Perlindungan bot: kolom tersembunyi (honeypot) harus kosong, dan formulir harus dikirim minimal 3 detik setelah dimuat (dicek lewat stempel waktu bertanda tangan di server).
   - Batas kiriman: 10 kiriman per IP per jam untuk RSVP dan ucapan gabungan. Lebih dari itu ditolak dengan pesan "Terlalu banyak kiriman. Coba lagi beberapa saat lagi."
   - Nama dan ucapan disimpan dan ditampilkan sebagai teks biasa. Tidak ada HTML yang dirender.
   - Buku ucapan hanya menampilkan ucapan, bukan data RSVP.
3. **Kriteria Penerimaan**:
   - Saat ucapan 501 karakter dikirim, maka server menolak dan ucapan tidak tersimpan.
   - Saat tamu mengirim ucapan baru, maka ucapan itu muncul paling atas di buku ucapan.
   - Saat ucapan berisi `<b>Halo</b>`, maka teks tampil apa adanya sebagai teks biasa.
   - Saat tamu mengirim pada kecepatan tinggi melebihi batas, maka kiriman ke-11 ditolak dengan pesan batas kiriman.

### H. Pembuat Link Tamu
1. **Cara Kerja**: Pengantin membuka `/dashboard/undangan/[id]/tamu`, menempel daftar nama tamu (satu nama per baris), lalu menekan Buat Link. Sistem membuat link per tamu. Pengantin dapat menekan Salin Link atau Salin Pesan WhatsApp untuk tiap tamu.
2. **Aturan Sistem**:
   - Setiap baris menjadi satu tamu. Baris kosong diabaikan. Nama maksimal 60 karakter. Baris yang melebihi batas ditandai dan tidak dibuat.
   - Maksimal 300 tamu per undangan.
   - Token tamu acak 10 karakter (huruf dan angka), unik, dan disimpan di tabel `guests`.
   - Format link: `https://[domain]/[slug]?tamu=[token]`.
   - Pesan WhatsApp memakai teks standar: "Assalamualaikum Warahmatullahi Wabarakatuh. Dengan hormat, kami mengundang Bapak/Ibu [nama tamu] ke pernikahan kami. Buka undangan di: [link]". Teks ini tidak bisa diubah pengantin.
3. **Kriteria Penerimaan**:
   - Saat pengantin menempel tiga nama termasuk dua baris kosong, maka sistem membuat tiga link tamu.
   - Saat pengantin menekan Salin Link, maka link tamu tersalin ke papan klip dan tombol berubah menjadi "Tersalin".
   - Saat pengantin menekan Salin Pesan WhatsApp, maka teks pesan lengkap dengan nama dan link tamu tersalin.

### I. Rekap RSVP dan Hapus Ucapan
1. **Cara Kerja**: Pengantin membuka `/dashboard/undangan/[id]/rsvp`. Halaman menampilkan jumlah Hadir, Tidak Hadir, Masih Ragu, dan total tamu. Di bawahnya terdapat daftar ucapan. Pengantin menekan Hapus pada ucapan spam, lalu ucapan itu hilang dari buku ucapan.
2. **Aturan Sistem**:
   - Total tamu adalah jumlah kolom jumlah tamu dari RSVP berstatus Hadir.
   - Hanya pengantin pemilik undangan yang dapat melihat rekap dan menghapus ucapan. Penghapusan dicek di server dengan membandingkan pemilik undangan dan sesi pengantin.
   - Penghapusan bersifat permanen dan meminta konfirmasi lewat dialog "Hapus ucapan ini?".
3. **Kriteria Penerimaan**:
   - Saat tiga RSVP Hadir dengan jumlah 2, 3, dan 1 masuk, maka total tamu tampil 6.
   - Saat pengantin menghapus ucapan, maka ucapan hilang dari halaman publik setelah halaman dimuat ulang.
   - Saat pengantin lain mencoba menghapus ucapan undangan ini lewat permintaan langsung, maka server menolak dengan status 403.

### J. Admin: Ringkasan, Tabel, dan Aktivasi Manual
1. **Cara Kerja**: Admin masuk, lalu membuka `/admin`. Halaman menampilkan jumlah undangan Draft dan Aktif, total pendapatan transaksi lunas, tabel undangan, dan tabel transaksi. Admin dapat menekan Aktifkan atau Nonaktifkan pada baris undangan.
2. **Aturan Sistem**:
   - Total pendapatan adalah jumlah `jumlah` dari transaksi berstatus `lunas`, dalam format Rupiah memakai JetBrains Mono.
   - Tombol Aktifkan mengubah status menjadi Aktif. Tombol Nonaktifkan mengubah status menjadi Draft. Keduanya dicatat di log server.
   - Tabel undangan memuat nama mempelai, link, pemilik, tema, dan status. Tabel transaksi memuat kode pesanan, undangan, jumlah, metode, status, dan waktu bayar.
   - Akses `/admin` dicek di server. Pengguna yang bukan admin diarahkan ke `/dashboard`.
3. **Kriteria Penerimaan**:
   - Saat ada dua undangan Aktif dan satu transaksi lunas Rp99.000, maka ringkasan menampilkan Aktif 2 dan total pendapatan Rp99.000.
   - Saat admin menekan Nonaktifkan pada undangan Aktif, maka status berubah menjadi Draft dan undangan publik kembali menampilkan "Undangan belum tersedia".
   - Saat pengantin biasa membuka `/admin`, maka pengantin diarahkan ke `/dashboard`.

### K. Hak Akses dan Penetapan Peran
1. **Cara Kerja**: Setiap permintaan ke area pengantin dan admin dicek di server berdasarkan sesi dan tabel `profiles`. Peran admin ditetapkan langsung di database oleh pemilik layanan.
2. **Aturan Sistem**:
   - Kolom `role` tidak bisa diubah oleh pengguna biasa (dikunci di level database).
   - Pengantin hanya bisa membaca dan mengubah baris `invitations`, `galeri`, `guests`, `rsvps`, dan `wishes` milik undangan miliknya.
   - Status undangan tidak bisa diubah langsung oleh pengantin dari browser. Perubahan status hanya lewat server (callback Duitku atau aksi admin).
3. **Kriteria Penerimaan**:
   - Saat pengantin mencoba mengubah peran dirinya menjadi admin lewat permintaan langsung, maka database menolak perubahan.
   - Saat pengantin mencoba mengubah status undangannya menjadi Aktif lewat permintaan langsung, maka database dan server menolak perubahan.
   - Saat pengantin A membuka undangan milik pengantin B lewat URL, maka halaman menampilkan "Undangan tidak ditemukan".

---

## 7. Alur Navigasi & Arsitektur Layout

### Arsitektur Layout (Persisten)
- **Layout Publik**: Header berisi logo Undangan Digital, tautan Katalog Tema, tombol Masuk, dan tombol Daftar. Footer sederhana berisi nama layanan dan tautan Masuk. Dipakai oleh `/`, `/tema/*`, `/daftar`, dan `/masuk`.
- **Layout Undangan Publik**: Tanpa header layanan. Lebar kolom tunggal berorientasi HP (maksimal 480px di tengah pada desktop). Banner Mode Preview (Belum Aktif) tampil di atas bila berlaku. Tombol musik mengambang di pojok kanan bawah. Tema diatur lewat atribut `data-tema`.
- **Layout Dashboard**: Sidebar kiri berisi Undangan Saya dan Keluar. Panel utama berisi halaman terkait. Pada layar kecil sidebar menjadi bilah atas dengan tombol menu.
- **Layout Admin**: Sama dengan Layout Dashboard, dengan satu menu Ringkasan dan Undangan & Transaksi, memakai warna Tema 1.

### Bagan Alur (Flowchart)
```mermaid
flowchart TD
    A["Pengunjung"] --> B["Halaman Depan"]
    B --> C["Preview Tema"]
    B --> D["Daftar"]
    D --> E["Dashboard Pengantin"]
    E --> F["Buat Undangan (Draft)"]
    F --> G["Edit Data, Maps, Rekening, Galeri"]
    G --> H["Aktifkan Undangan (Rp99.000)"]
    H --> I["Pembayaran Duitku Sandbox"]
    I --> J["Callback Terverifikasi"]
    J --> K["Status Aktif"]
    K --> L["Undangan Publik untuk Tamu"]
    L --> M["RSVP dan Buku Ucapan"]
    E --> N["Pembuat Link Tamu"]
    E --> O["Rekap RSVP"]
    P["Admin"] --> Q["Ringkasan dan Tabel"]
    Q --> R["Aktifkan atau Nonaktifkan"]
```

---

## 8. Kebutuhan Non-Fungsional (SEO, Keamanan, & Performa)
- **SEO**:
  - Halaman depan `/`: title "Undangan Digital: Undangan Pernikahan Online Rp99.000 Sekali Bayar", meta description "Buat undangan pernikahan digital dengan dua tema, RSVP, dan galeri foto. Harga Rp99.000 sekali bayar."
  - Halaman preview `/tema/editorial-cream`: title "Tema Editorial Cream untuk Undangan Pernikahan Digital", meta description tentang gaya tema krem dengan garis halus.
  - Halaman preview `/tema/classic-olive`: title "Tema Classic Olive untuk Undangan Pernikahan Digital", meta description tentang gaya tema hijau zaitun dengan aksen emas.
  - Undangan publik `/[slug]` tidak diindeks mesin pencari (`noindex`), karena berisi data pribadi tamu dan pengantin. Open Graph memakai judul "Undangan Pernikahan [nama mempelai]" dan gambar pratinjau dari foto pertama galeri bila ada.
  - Halaman dashboard, admin, dan endpoint callback memakai `noindex`.
- **Keamanan**:
  - Validasi input dilakukan di server (Server Actions dan route handler) dengan skema tipe eksplisit, bukan hanya di browser.
  - Kunci `SUPABASE_SERVICE_ROLE_KEY` dan `DUITKU_API_KEY` hanya dibaca di kode server. Keduanya tidak boleh muncul di bundle browser.
  - Ucapan dan nama ditampilkan sebagai teks biasa dan tidak dirender sebagai HTML.
  - Sesi pengantin memakai cookie Supabase Auth yang dikelola `@supabase/ssr`.
  - Pemeriksaan kepemilikan undangan dilakukan di server pada setiap aksi tulis.
- **Larangan Keamanan Palsu**:
  - Jangan memeriksa hak akses, harga, status, atau kuota hanya di browser. Pemeriksaan dilakukan di server dan database (RLS dan kolom yang dikunci).
  - Jangan menaruh kunci `SUPABASE_SERVICE_ROLE_KEY` atau `DUITKU_API_KEY` di kode frontend atau repo. Simpan di `.env.local` yang masuk `.gitignore`, dan `.env.example` tanpa nilai.
  - Jangan membiarkan pengantin mengubah perannya atau status undangannya sendiri. Peran ditetapkan lewat database dan status diubah lewat server.
  - Jangan menerima notifikasi Duitku tanpa cek tanda tangan, pencocokan nominal, dan pengecekan ulang ke Duitku.
  - Jangan menyimpan IP pengunjung dalam bentuk asli. Simpan hasil HMAC dengan `IP_HASH_SECRET`.
  - Jangan menulis klaim mutlak seperti "anti-spam sempurna" atau "tidak bisa dibobol". Perlindungan bot ini mengurangi kiriman otomatis, tetapi tidak menghentikan semua bot.
- **Aksesibilitas**:
  - Kontras teks minimal WCAG AA (4.5:1). Teks putih di atas `#5C6B57` sudah memenuhi standar.
  - Setiap input memiliki label yang terlihat. Pesan error dihubungkan dengan `aria-describedby`.
  - Navigasi keyboard dengan fokus terlihat (cincin 2px warna `#5C6B57`). Lightbox dapat ditutup dengan Esc.
  - Setiap foto galeri memiliki alt text bermakna. Tombol musik memiliki label "Putar musik" atau "Jeda musik".
  - Animasi menghormati `prefers-reduced-motion`.
- **Performa**:
  - Foto galeri dikompres di sisi klien sebelum unggah bila melebihi 2 MB, dan dimuat dengan `next/image` yang menghasilkan format WEBP.
  - Lightbox dan modal dimuat dengan lazy loading. Musik dimuat setelah tombol Buka Undangan ditekan.
  - Data undangan publik di-cache singkat (60 detik) dan dibersihkan setelah perubahan status atau data.
  - Ukuran bucket dibatasi 2 MB per berkas agar kuota gratis Supabase Storage tidak cepat habis.
- **Risiko & Perlindungan Data**:
  - Data pribadi yang disimpan: nama dan email pengantin, nama orang tua, alamat acara, nomor rekening amplop, nama tamu, dan ucapan.
  - Risiko: foto galeri di bucket publik bisa diakses lewat URL bila URL diketahui. Perlindungan: nama berkas acak (UUID), tidak memakai nama asli pengunggah.
  - Risiko: undangan Draft dapat ditebak lewat link. Perlindungan: halaman Draft tidak menampilkan data apa pun kepada tamu.
  - Risiko: RSVP dan ucapan dapat dikirim spam. Perlindungan: honeypot, stempel waktu minimal, batas 10 kiriman per IP per jam, dan hapus ucapan oleh pengantin.
  - Risiko: nomor rekening amplop dapat disalahgunakan. Perlindungan: pengantin mengisi sendiri dan dapat mengubahnya kapan saja. Layanan tidak memverifikasi rekening.
  - Risiko: token tamu dapat dibagikan ulang. Perlindungan: token hanya menampilkan nama tamu dan tidak membuka data pribadi lain.

---

## 9. Panduan Bahasa, Copywriting, & Data Dummy
- **Gaya Bahasa**: Bahasa Indonesia yang lugas, sopan, dan hangat. Gunakan sapaan "Anda" untuk pengantin dan "Bapak/Ibu" atau "Anda" untuk tamu. Hindari istilah teknis di UI.
- **Larangan Copywriting**:
  - Jangan memakai kata pengisi seperti "Revolusioner", "Seamless", "Unlock", "Elevate", "Tingkatkan", atau "Solusi terbaik". Gunakan kata kerja konkret dan hasil spesifik, misalnya "Kirim RSVP dalam 1 menit".
  - Jangan memakai em-dash atau en-dash di teks UI. Gunakan tanda hubung biasa, koma, titik dua, atau kalimat baru.
  - Jangan memakai kalimat klise seperti "Kisah cinta abadi" atau "Momen paling bahagia dalam hidup Anda" sebagai copy utama.
  - Jangan menulis testimoni karangan, logo "Dipercaya oleh", atau jumlah pengguna fiktif. Bila belum ada data nyata, bagian itu tidak ditampilkan.
  - Jangan memakai angka statistik palsu yang terlihat presisi seperti "99,9% tamu hadir".
  - Jangan memakai emoji di teks UI atau pesan WhatsApp.
- **Contoh Teks Kunci**:
  - Headline halaman depan: "Undangan pernikahan digital yang siap dibagikan hari ini"
  - Subjudul halaman depan: "Pilih tema, isi data acara, lalu bagikan link undangan untuk setiap tamu."
  - Tombol utama halaman depan: "Buat Undangan"
  - Harga halaman depan: "Rp99.000 sekali bayar, aktif selamanya"
  - Tombol aktivasi: "Aktifkan Undangan (Rp99.000)"
  - Banner preview: "Mode Preview (Belum Aktif). Hanya Anda dan admin yang dapat melihat halaman ini."
  - Cover tanpa nama tamu: "Tamu Undangan"
  - Pesan kosong buku ucapan: "Belum ada ucapan. Tulis ucapan pertama Anda."
  - Pesan kosong rekap RSVP: "Belum ada RSVP yang masuk."
  - Pesan error batas ucapan: "Ucapan maksimal 500 karakter."
  - Pesan error link terpakai: "Link ini sudah dipakai. Coba link lain."
  - Pesan sukses pembayaran: "Pembayaran diterima. Undangan Anda sudah aktif."
  - Pesan undangan belum tersedia: "Undangan belum tersedia."
- **Instruksi Data Dummy**: JANGAN PERNAH MENGGUNAKAN "Lorem Ipsum". Gunakan data dummy berbahasa Indonesia yang relevan dengan konteks pernikahan. Nomor rekening wajib berformat jelas palsu, misalnya `00XXXXXXXXXX`, dan nomor token tamu memakai pola jelas palsu seperti `DUMMY00001`.
  - Contoh entitas utama: pengantin "Rizky Ramadhan" dan "Ayu Lestari", link `rizky-ayu`, orang tua "Bapak Hendra Ramadhan" dan "Ibu Susanti", Akad "Sabtu, 14 Juni 2026 pukul 08.00 WIB" di "Masjid Al Ikhlas, Bandung", Resepsi "Sabtu, 14 Juni 2026 pukul 11.00 WIB" di "Gedung Serba Guna Melati, Bandung".
  - Contoh tamu: "Bapak Dedi Kurniawan", "Ibu Rina Marlina", "Sdr. Fajar Nugroho".
  - Contoh rekening: "BCA, 00XXXXXXXXXX, a.n. Rizky Ramadhan".
  - Contoh kode pesanan: `UD-20260601-K7P2M`.
  - Contoh ucapan: "Selamat menempuh hidup baru, semoga menjadi keluarga yang sakinah. Barakallah."

---

## 10. Fondasi Teknis (Untuk Tim Pengembang / Programmer & AI)
- **Bahasa & Framework**: Next.js (App Router) dengan TypeScript dan Tailwind CSS. Ikon lucide-react. Database dan autentikasi Supabase (supabase-js). Deploy di Vercel. Seluruh perintah memakai bun. Versi: versi stabil terbaru yang sudah terpasang di project (jangan setup ulang).
- **Tampilan Antarmuka (UI)**: Tailwind CSS dengan token dari Bab 4 (dideklarasikan di `app/globals.css` memakai `@theme`). Ikon dari lucide-react. Komponen dasar dibuat sendiri (tombol, input, kartu, banner, dialog, lightbox), tanpa library UI tambahan.
- **Autentikasi**: Supabase Auth dengan email dan password. Sesi dikelola dengan `@supabase/ssr` dan middleware Next.js untuk melindungi `/dashboard` dan `/admin`. Peran dibaca dari tabel `profiles` di server.
- **Database**: Supabase Postgres dengan Row Level Security (RLS). Storage bucket `galeri`. Akses tulis yang memerlukan kunci server (status undangan, transaksi, RSVP, ucapan, rate limit) dilakukan dengan client service role hanya di kode server.
- **Larangan Kode**:
  - Jangan membuat abstraksi, lapisan, atau file pembantu untuk satu pemakaian. Tulis kode langsung di tempat dipakai, dan pecah hanya bila dipakai di dua tempat atau lebih.
  - Jangan menambah library bila fitur bisa dibuat dengan bawaan stack. Library yang diperbolehkan: `@supabase/ssr` (pendamping supabase-js untuk sesi di App Router) dan library hanya bila dibutuhkan untuk kompresi gambar bila ada.
  - Jangan meninggalkan TODO, kode mati, data mock di jalur produksi, console.log debug, atau fungsi palsu yang selalu berhasil.
  - Jangan menelan error (try/catch kosong). Tampilkan pesan error yang jelas ke pengguna dan catat detailnya di log server.
  - Jangan memakai tipe `any` atau mematikan aturan lint dan typecheck. Gunakan tipe eksplisit untuk data invitation, transaction, rsvp, dan wish.
  - Jangan menulis komentar yang mengulang isi kode. Komentar hanya untuk alasan bisnis atau keputusan yang tidak terlihat dari kode (misalnya alasan perhitungan signature Duitku).
  - Jangan menyalin blok kode yang sama ke banyak tempat. Buat satu fungsi bersama bila logikanya sama (misalnya pembuatan signature).
- **Keputusan Teknis**:
  - Menambah `@supabase/ssr`: supabase-js saja tidak mengelola cookie sesi untuk Server Components dan middleware Next.js.
  - Pengecekan Draft dan Aktif dilakukan di server: halaman publik membaca data memakai client server dengan pengecekan status di kode, sehingga tamu tidak menerima data undangan Draft meski RLS dilonggarkan.
  - Signature Duitku memakai MD5 karena itu rumus yang ditetapkan Duitku untuk tanda tangan permintaan dan callback. MD5 di sini tidak dipakai untuk menyimpan password.
  - Perlindungan bot: honeypot dan stempel waktu bertanda tangan (HMAC dengan `FORM_SECRET`). Tidak memakai layanan CAPTCHA pihak ketiga agar tidak menambah layanan berbayar atau dependensi baru.
  - Batas kiriman per IP disimpan di tabel `rate_limits` Postgres (tanpa Redis) agar tetap gratis. IP disimpan sebagai HMAC dengan `IP_HASH_SECRET`.
  - Callback Duitku idempotent: perubahan status memakai kondisi `WHERE status = 'menunggu'`, sehingga notifikasi ulang tidak mengubah apa pun.
  - Google Maps memakai tautan yang ditempel pengantin dan tombol buka di tab baru. Tidak memakai Maps Embed API agar tidak memerlukan API key tambahan.
  - Simpan ke Kalender dibuat di browser sebagai berkas `.ics`, tanpa layanan pihak ketiga.
  - Musik latar disimpan sebagai berkas statis di `/public/audio/musik-latar.mp3` dan dimuat setelah tombol Buka Undangan ditekan.
  - Foto galeri disimpan di Supabase Storage bucket publik `galeri` dengan batas 2 MB per berkas dan MIME JPG, PNG, WEBP. Nama berkas memakai UUID.
  - Font memakai `next/font/google` (Cormorant Garamond, Plus Jakarta Sans, JetBrains Mono) agar tidak memuat dari layanan yang tidak disebut.
  - Dashboard dan form memakai Server Actions untuk penyimpanan data, dan route handler hanya untuk callback Duitku.
  - Hosting: Vercel (paket gratis) dengan variabel lingkungan dari dashboard Vercel. Supabase paket gratis.

### Struktur Skema Database Nyata
```sql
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
  updated_at timestamptz not null default now()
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

-- Peran admin dicek di server dan database
create or replace function is_admin() returns boolean
language sql stable security definer as $$
  select exists (select 1 from profiles where id = auth.uid() and role = 'admin')
$$;

-- RLS: pengantin hanya melihat dan mengubah miliknya sendiri
alter table profiles enable row level security;
alter table invitations enable row level security;
alter table galeri enable row level security;
alter table guests enable row level security;
alter table rsvps enable row level security;
alter table wishes enable row level security;
alter table rate_limits enable row level security;
alter table transactions enable row level security;

create policy "profil sendiri" on profiles for select using (id = auth.uid() or is_admin());
create policy "ubah nama sendiri" on profiles for update using (id = auth.uid());
revoke update on profiles from authenticated;
grant update (nama) on profiles to authenticated;

create policy "undangan milik sendiri" on invitations for select using (owner_id = auth.uid() or is_admin());
create policy "buat undangan sendiri" on invitations for insert with check (owner_id = auth.uid());
create policy "ubah undangan sendiri" on invitations for update using (owner_id = auth.uid());
revoke update (status) on invitations from authenticated;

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
```

### Variabel Lingkungan (`.env.example`)
```env
# Supabase (kunci service hanya dibaca di server)
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# Duitku Sandbox
DUITKU_MERCHANT_CODE=
DUITKU_API_KEY=
DUITKU_BASE_URL=https://sandbox.duitku.com/webapi/api/merchant
DUITKU_CALLBACK_URL=

# Aplikasi
APP_URL=http://localhost:3000
HARGA_UNDANGAN=99000

# Keamanan form dan batas kiriman (rahasia acak minimal 32 karakter)
FORM_SECRET=
IP_HASH_SECRET=
```

### Panduan README
- Isi satu kalimat apa aplikasinya (Undangan Digital, layanan undangan pernikahan digital Rp99.000 sekali bayar), lalu daftar fitur utama yang sama dengan Bab 2.
- Cara menjalankan lokal dalam 4 langkah dengan bun: salin `.env.example` ke `.env.local`, isi variabel, jalankan `bun install`, lalu `bun run dev`. Sertakan cara menjalankan skema SQL di Supabase.
- Tabel variabel lingkungan dari `.env.example` dengan keterangan singkat, dan penjelasan bahwa kunci service dan API Key Duitku tidak boleh dibagikan.
- Cara deploy ke Vercel: hubungkan repo, isi variabel lingkungan di dashboard Vercel, dan atur `DUITKU_CALLBACK_URL` ke domain produksi.
- Larangan README: jangan memakai emoji di judul atau daftar, jangan memakai badge, jangan menulis "production-ready" atau "enterprise-grade", dan jangan mencantumkan screenshot atau perintah yang tidak ada di proyek.

---

## 11. Tahapan Pengerjaan & Daftar Tugas

### Tahap 1: Fondasi Proyek, UI/UX, & Semua Halaman (Dummy Data)
*Tujuan: Membangun seluruh antarmuka dengan data dummy untuk semua halaman di Bab 3, tanpa menyentuh database atau Duitku. Project Next.js sudah ada, jangan setup ulang.*
- [ ] **Task 1.1 (Foundations & Design System)**: Di project yang sudah ada, pasang font Cormorant Garamond, Plus Jakarta Sans, dan JetBrains Mono lewat `next/font/google`. Tulis token warna Tema 1, Tema 2, dan skala `#5C6B57` (50 sampai 900) di `app/globals.css` memakai `@theme`. Buat komponen dasar: tombol, input, kartu, banner, dialog, dan lightbox, sesuai Bab 4.
- [ ] **Task 1.2 (Layout & Navigasi)**: Buat Layout Publik (`/`, `/tema/*`, `/daftar`, `/masuk`), Layout Undangan Publik (`/[slug]`, dengan atribut `data-tema`), Layout Dashboard (`/dashboard/*`), dan Layout Admin (`/admin`) sesuai Bab 7.
- [ ] **Task 1.3 (Halaman Depan & Preview Tema)**: Buat `/` dengan penjelasan layanan, katalog 2 tema, dan harga Rp99.000 sekali bayar. Buat `/tema/editorial-cream` dan `/tema/classic-olive` dengan data dummy dan tombol Buat Undangan.
- [ ] **Task 1.4 (Daftar & Masuk)**: Buat form `/daftar` (nama, email, password) dan `/masuk` (email, password) dengan pesan error dummy dan state loading.
- [ ] **Task 1.5 (Undangan Saya & Buat Undangan)**: Buat `/dashboard` dengan daftar dummy undangan berstatus Draft, Menunggu Pembayaran, dan Aktif. Buat `/dashboard/undangan/baru` dengan pilihan tema dan input link unik (tampilan saja).
- [ ] **Task 1.6 (Edit Undangan)**: Buat `/dashboard/undangan/[id]` dengan bagian data mempelai dan orang tua, Akad dan Resepsi, Google Maps, rekening amplop, dan galeri (dengan placeholder foto contoh). Setiap bagian memiliki tombol Simpan Bagian dan status undangan di bagian atas.
- [ ] **Task 1.7 (Pembuat Link Tamu & Rekap RSVP)**: Buat `/dashboard/undangan/[id]/tamu` dengan textarea nama per baris dan daftar link dummy beserta tombol Salin Link dan Salin Pesan WhatsApp. Buat `/dashboard/undangan/[id]/rsvp` dengan kartu ringkasan dummy dan daftar ucapan dummy beserta tombol hapus.
- [ ] **Task 1.8 (Undangan Publik Lengkap, Dummy)**: Buat `/[slug]` dengan cover (nama tamu dummy), tombol Buka Undangan, musik dengan putar dan jeda, banner Mode Preview (Belum Aktif), hitung mundur, profil mempelai dan orang tua, Akad dan Resepsi dengan tombol Simpan ke Kalender dan Google Maps, galeri dengan lightbox, amplop digital dengan Salin Nomor, form RSVP, dan buku ucapan. Kedua tema tampil dengan benar.
- [ ] **Task 1.9 (Ringkasan & Tabel Admin)**: Buat `/admin` dengan kartu ringkasan Draft, Aktif, dan total pendapatan dummy, tabel undangan dummy dengan tombol Aktifkan dan Nonaktifkan, serta tabel transaksi dummy.
- [ ] **Task 1.10 (Uji Responsif & State)**: Periksa setiap halaman di Tahap 1 pada lebar HP dan desktop, pastikan state hover, focus, disabled, loading, empty, dan error tampil, dan animasi menghormati `prefers-reduced-motion`.

### Tahap 2: Database, Autentikasi, & Logika Fitur
*Tujuan: Menghidupkan seluruh fitur dengan Supabase Postgres, RLS, Auth, dan Storage. Pembayaran Duitku belum dikerjakan di tahap ini.*
- [ ] **Task 2.1 (Skema & RLS)**: Jalankan skema tabel `profiles`, `invitations`, `galeri`, `guests`, `rsvps`, `wishes`, `rate_limits`, dan `transactions` beserta fungsi `is_admin()` dan kebijakan RLS dari Bab 10. Pastikan kolom `role` dan `status` tidak bisa diubah dari browser.
- [ ] **Task 2.2 (Supabase Storage)**: Buat bucket publik `galeri` dengan batas 2 MB dan MIME JPG, PNG, WEBP. Pastikan nama berkas memakai UUID.
- [ ] **Task 2.3 (Auth & Middleware)**: Hubungkan `/daftar` dan `/masuk` ke Supabase Auth dengan `@supabase/ssr`. Buat middleware yang melindungi `/dashboard` dan `/admin`, dan membaca peran dari `profiles`.
- [ ] **Task 2.4 (Buat Undangan & Cek Link)**: Simpan undangan baru dengan status Draft. Buat pengecekan ketersediaan link unik di server (debounce 500ms dan cek ulang saat simpan) dengan kata yang dicadangkan dari Bab 6 bagian C.
- [ ] **Task 2.5 (Edit Data & Galeri)**: Simpan data mempelai, orang tua, acara, Maps (validasi domain), rekening amplop (validasi angka 6 sampai 20 digit), dan unggah galeri maksimal 6 foto ke bucket `galeri`. Tampilkan foto contoh bila galeri kosong.
- [ ] **Task 2.6 (Undangan Publik dari Data Nyata)**: Hubungkan `/[slug]` ke data nyata. Terapkan aturan status Aktif atau preview pemilik dan admin, banner Mode Preview, halaman "Undangan belum tersedia", dan tampilan cover dari token tamu.
- [ ] **Task 2.7 (Pembuat Link Tamu)**: Simpan daftar tamu dari textarea (validasi 60 karakter, maksimal 300 tamu), buat token 10 karakter unik, dan tampilkan link serta pesan WhatsApp standar dengan nama dan link tamu.
- [ ] **Task 2.8 (RSVP & Buku Ucapan)**: Simpan RSVP dan ucapan lewat Server Actions dengan validasi 60 dan 500 karakter, honeypot, stempel waktu minimal 3 detik bertanda tangan, dan batas 10 kiriman per IP per jam lewat tabel `rate_limits`. Tampilkan ucapan terbaru di atas sebagai teks biasa.
- [ ] **Task 2.9 (Rekap RSVP & Hapus Ucapan)**: Hitung rekap dari tabel `rsvps` (total tamu dari jumlah tamu status Hadir). Aksi hapus ucapan memeriksa kepemilikan undangan di server dengan konfirmasi dialog.
- [ ] **Task 2.10 (Admin Ringkasan & Aktivasi Manual)**: Hitung ringkasan Draft dan Aktif serta total pendapatan dari transaksi lunas. Aksi Aktifkan dan Nonaktifkan memeriksa `is_admin()` di server dan mencatat log.

### Tahap 3: Pembayaran Duitku, Integrasi, Uji, & Deploy
*Tujuan: Mengaktifkan alur pembayaran Duitku Sandbox dengan verifikasi notifikasi, lalu merilis ke Vercel.*
- [ ] **Task 3.1 (Tagihan Duitku)**: Buat aksi Aktifkan Undangan (Rp99.000) yang memeriksa data inti lengkap, membuat kode pesanan `UD-YYYYMMDD-XXXXX`, membuat tagihan lewat endpoint inquiry Duitku Sandbox (VA atau QRIS) dengan signature MD5 (`merchantCode + merchantOrderId + paymentAmount + apiKey`), menyimpan transaksi berstatus `menunggu`, mengubah status undangan menjadi `menunggu_pembayaran`, dan mengarahkan pengantin ke `paymentUrl`.
- [ ] **Task 3.2 (Callback Duitku Terverifikasi)**: Buat `/api/duitku/callback` (POST) yang memverifikasi signature (`merchantCode + amount + merchantOrderId + apiKey`), mencocokkan nominal dengan `HARGA_UNDANGAN`, mengecek ulang status ke `transactionStatus` Duitku, lalu mengubah transaksi dan undangan dalam satu operasi `UPDATE ... WHERE status = 'menunggu'`. Notifikasi ganda hanya memproses sekali dan tetap membalas sukses.
- [ ] **Task 3.3 (Halaman Hasil Pembayaran)**: Tampilkan status transaksi di halaman edit undangan setelah pengantin kembali dari Duitku. Status berubah menjadi "Pembayaran diterima. Undangan Anda sudah aktif." setelah callback terverifikasi.
- [ ] **Task 3.4 (Uji Alur Sandbox)**: Uji tiap fitur di Bab 2 "Yang Dikerjakan" satu per satu, termasuk alur pembayaran VA dan QRIS di Sandbox, callback palsu (tanda tangan salah), callback ganda, dan nominal tidak cocok. Perbaiki error dan tampilan responsif.
- [ ] **Task 3.5 (Bersih-bersih Kode)**: Hapus TODO, kode mati, console.log debug, dan data mock yang tidak dipakai di jalur produksi. Pastikan tidak ada `SUPABASE_SERVICE_ROLE_KEY` atau `DUITKU_API_KEY` di kode klien. Pastikan `.env*` masuk `.gitignore`. Jalankan lint dan typecheck dengan bun.
- [ ] **Task 3.6 (README)**: Tulis README.md sesuai Panduan README di Bab 10 (apa aplikasinya, fitur utama, cara menjalankan dengan bun, variabel lingkungan, dan deploy).
- [ ] **Task 3.7 (Build & Deploy)**: Jalankan build production dengan bun, deploy ke Vercel dengan variabel lingkungan produksi, dan atur `DUITKU_CALLBACK_URL` ke domain produksi.

---

## 12. Master Starter Prompt (Siap Coding untuk AI Agent)
*Salin prompt di bawah ini ke AI coding assistant seperti Claude Code atau Cursor untuk memulai pengerjaan:*
```markdown
Halo! Kamu berperan sebagai Senior Fullstack Architect dan Lead Developer.
Saya ingin mengembangkan aplikasi "Undangan Digital" berdasarkan dokumen PRD ini.
Project Next.js (App Router, TypeScript, Tailwind CSS, lucide-react, supabase-js) SUDAH dibuat dengan bun. JANGAN setup ulang project. Gunakan bun untuk semua perintah.

Silakan baca file @PRD.md

ATURAN EKSEKUSI (WAJIB DIPATUHI):
1. Pahami dokumen PRD secara menyeluruh. Jangan menambah fitur di luar Bab 2 "Yang Dikerjakan".
2. Kerjakan bertahap per FASE (milestone) sesuai Bab 11: Tahap 1 (UI dan halaman dengan data dummy), Tahap 2 (database, auth, dan logika fitur), Tahap 3 (pembayaran Duitku Sandbox, uji, dan deploy).
3. Dalam satu putaran, selesaikan SELURUH task di satu Fase secara tuntas dan mandiri, termasuk semua halaman di Bab 3 pada Fase 1. Dilarang membuat halaman placeholder atau "sedang dalam pengembangan".
4. Setelah satu Fase selesai, berhenti. Laporkan hasilnya (daftar file yang dibuat atau diubah, cara menguji, dan kendala), lalu MENUNGGU konfirmasi saya sebelum memulai Fase berikutnya. Jangan lanjut ke Fase berikutnya tanpa izin.
5. Patuhi tech stack (Next.js App Router, TypeScript, Tailwind CSS, lucide-react, supabase-js, @supabase/ssr, Supabase Postgres dengan RLS, Supabase Auth, Supabase Storage, Duitku Sandbox, Vercel, bun).
6. Patuhi Bab 4 (warna #5C6B57 sebagai primer, Tema 1 dan Tema 2, font, dan Larangan UI), Bab 6 (aturan bisnis dan validasi), Bab 8 (keamanan dan Larangan Keamanan Palsu), Bab 9 (Larangan Copywriting dan teks kunci), serta Bab 10 (skema SQL, variabel .env, Larangan Kode).
7. Kunci SUPABASE_SERVICE_ROLE_KEY dan DUITKU_API_KEY hanya boleh dibaca di kode server. Pastikan .env masuk .gitignore.
8. Harga Rp99.000 dan pembuatan tagihan Duitku hanya dilakukan di server. Status Aktif hanya dari callback Duitku yang terverifikasi atau aksi admin.
9. Dilarang menggunakan Lorem Ipsum. Gunakan data dummy berbahasa Indonesia sesuai Bab 9. Dilarang memakai emoji dan em-dash atau en-dash di UI.

Jika kamu sudah membaca dan memahami PRD, berikan ringkasan singkat pemahamanmu, sebutkan Fase mana yang akan dikerjakan pertama (Fase 1), lalu tanyakan kesiapan saya untuk memulai Fase 1.
```
