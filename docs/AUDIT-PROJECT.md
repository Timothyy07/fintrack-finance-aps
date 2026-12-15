# Audit Project — Fintrack Finance Aps

## Kondisi pada ZIP yang diterima

Project sudah menggunakan Laravel 12 + Inertia.js + React, tetapi `.env.example` masih menggunakan SQLite sebagai konfigurasi awal meskipun konfigurasi MySQL sudah tersedia.

Temuan fungsional awal:
- Transaksi dapat ditambahkan dan diubah status favoritnya, tetapi belum mempunyai aksi edit dan hapus.
- Anggaran dapat diperbarui, tetapi daftar kategori belum menyediakan tambah/hapus.
- Target dapat dibuat dan ditambahkan setoran, tetapi belum mempunyai aksi edit dan hapus.
- Nilai setoran hanya menambah `saved_amount`; belum ada tabel riwayat kontribusi tersendiri.
- Pengaturan telah disimpan ke tabel `settings`.
- Dashboard dan laporan membaca dari database melalui Eloquent.

## Perbaikan pada versi ini

- Mengubah konfigurasi default project ke MySQL.
- Membuat `.env.example` untuk database `fintrack_finance_aps`.
- Mengubah nama aplikasi di judul, brand, package frontend, dan dokumentasi menjadi Fintrack Finance Aps.
- Menambahkan update dan delete transaksi.
- Menambahkan tambah/hapus kategori anggaran dan menyinkronkan seluruh daftar anggaran bulan berjalan.
- Menambahkan edit dan delete target tabungan.
- Menambahkan tabel `saving_contributions` untuk mencatat setiap setoran.
- Menambahkan relasi target dengan riwayat setoran.
- Menambahkan activity logger untuk perubahan data penting.
- Memastikan operasi multi-tabel dibungkus dalam transaksi database.
- Memperbarui README dan penjelasan kode.

## Catatan arsitektur

Tidak ada login atau registrasi karena project mengikuti kebutuhan satu pengguna lokal. Karena tidak ada autentikasi, aplikasi hanya aman digunakan di komputer sendiri atau jaringan yang tepercaya. Jangan dipasang secara publik tanpa autentikasi dan kontrol akses.

## Batas verifikasi

Source dan struktur migration dapat diperiksa secara statis. Menjalankan migration terhadap MySQL tetap harus dilakukan pada komputer yang memiliki service MySQL aktif dan ekstensi PHP `pdo_mysql`. Setelah dependency dipasang, jalankan pemeriksaan pada README.


## Pemeriksaan source pada proses revisi

- TypeScript: `npm run typecheck` berhasil.
- PHP syntax: seluruh file PHP di `app`, `bootstrap`, `config`, `database`, `routes`, dan `resources` lolos `php -l`.
- Route Laravel: `php artisan route:list --except-vendor` menampilkan 17 route aplikasi.
- Import TypeScript lokal: tidak ditemukan import alias/relatif yang tidak memiliki file.
- Build Vite: belum berhasil diuji karena dependency native Rollup Linux tidak ada pada `node_modules` dari arsip. Percobaan instalasi dependency melalui npm mengalami timeout.
- Eksekusi migration MySQL: belum diuji karena lingkungan pemeriksaan tidak memiliki ekstensi PHP `pdo_mysql` atau server MySQL aktif.

Dengan demikian, kode dan route sudah diperiksa secara statis, tetapi koneksi database harus diuji di komputer pengguna setelah MySQL dan ekstensi `pdo_mysql` aktif.


## Rekap pemeriksaan terakhir

- 41 file PHP diperiksa menggunakan `php -l`; semuanya lolos.
- 17 route Laravel berhasil ditampilkan oleh `php artisan route:list --except-vendor`.
- 25 file TypeScript/TSX diperiksa dan tidak ada import lokal yang tidak ditemukan.
- `npm run typecheck` selesai tanpa error.
- File `.env` pribadi, `vendor`, `node_modules`, database SQLite, file log, dan cache hasil runtime tidak disertakan dalam paket ZIP.
