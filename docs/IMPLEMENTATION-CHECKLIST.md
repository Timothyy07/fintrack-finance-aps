# Fintrack Finance Aps — Checklist Integrasi dan Pengujian

## Integrasi frontend dan backend

- [x] Mempertahankan frontend React dan gaya visual yang sudah ada.
- [x] Menghubungkan React ke Laravel menggunakan Inertia.js.
- [x] Menggunakan route web Laravel dengan session dan CSRF.
- [x] Mengatur Vite, alias `@/`, Tailwind CSS v4, dan entry point Inertia.
- [x] Menetapkan MySQL sebagai koneksi database default.
- [x] Menyediakan `.env.example` untuk database `fintrack_finance_aps`.
- [x] Memisahkan halaman, komponen, fitur, model, controller, dan helper.
- [x] Menambahkan CRUD transaksi.
- [x] Menambahkan sinkronisasi daftar anggaran per kategori dan bulan.
- [x] Menambahkan CRUD target tabungan.
- [x] Menambahkan tabel riwayat kontribusi tabungan.
- [x] Mencatat perubahan penting pada tabel `activities`.
- [x] Menyimpan preferensi pada tabel `settings`.
- [x] Menambahkan dokumentasi instalasi MySQL dan penjelasan kode.

## Perlu dijalankan di komputer pengguna dengan MySQL aktif

- [ ] `composer install` berhasil.
- [ ] `npm install` berhasil.
- [ ] Database `fintrack_finance_aps` dibuat di MySQL.
- [ ] `php artisan key:generate` berhasil.
- [ ] `php artisan migrate --seed` berhasil.
- [ ] `php artisan route:list` menampilkan route yang diharapkan.
- [ ] `php artisan migrate:status` menampilkan semua migration selesai.
- [ ] `npm run typecheck` berhasil.
- [ ] `npm run build` berhasil.
- [ ] Tambah, ubah, hapus transaksi.
- [ ] Favorit transaksi tersimpan setelah refresh.
- [ ] Tambah, ubah batas, tambah kategori, dan hapus kategori anggaran.
- [ ] Buat, ubah, hapus target tabungan.
- [ ] Setoran tabungan tersimpan pada `saving_contributions`.
- [ ] Dashboard dan laporan mengikuti data MySQL terbaru.
- [ ] Pengaturan tersimpan setelah refresh.
- [ ] Aktivitas perubahan tercatat pada tabel `activities`.
- [ ] Tampilan diperiksa pada lebar 360 px, 768 px, dan 1280 px.

## Batas pengujian

Pemeriksaan source code tidak sama dengan pengujian koneksi database. Migration perlu dijalankan pada mesin yang memiliki MySQL aktif dan ekstensi PHP `pdo_mysql`. Jangan menyatakan integrasi MySQL berhasil sebelum perintah migration dan pengujian CRUD di atas dijalankan.
