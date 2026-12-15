# Fintrack Finance Aps

Aplikasi pencatatan keuangan pribadi berbasis **Laravel 12, React, Inertia.js, TypeScript, Tailwind CSS v4, dan MySQL**.

Frontend mempertahankan desain FinTrack yang sudah ada. Backend Laravel menangani halaman, validasi, proses tambah/ubah/hapus, dan penyimpanan data menggunakan MySQL. Aplikasi ditujukan untuk satu pengguna lokal dan tidak menyediakan login atau registrasi.

## 1. Fitur aplikasi

- **Dashboard:** ringkasan pemasukan, pengeluaran, arus bersih, anggaran, target tabungan, dan aktivitas terbaru.
- **Transaksi:** tambah, ubah, hapus, tandai favorit, cari, filter, dan ekspor CSV.
- **Anggaran:** tambah kategori, ubah batas, dan hapus kategori anggaran untuk bulan berjalan.
- **Target tabungan:** tambah, ubah, hapus target, tambah setoran, dan lihat riwayat kontribusi.
- **Laporan:** ringkasan pemasukan/pengeluaran, filter periode, kategori pengeluaran, grafik, dan ekspor CSV.
- **Pengaturan:** menyimpan preferensi tampilan ke database.

## 2. Teknologi dan kebutuhan

| Teknologi | Kegunaan |
| --- | --- |
| PHP 8.2 atau lebih baru | Menjalankan Laravel 12 |
| Composer 2 | Mengelola dependency PHP |
| Node.js 20 atau lebih baru | Menjalankan Vite dan tool frontend |
| npm | Mengelola dependency React |
| MySQL 8.0+ atau MariaDB yang kompatibel | Menyimpan seluruh data aplikasi |
| Laragon atau XAMPP | Menyediakan PHP dan MySQL secara lokal |
| Visual Studio Code | Editor source code |

Pastikan ekstensi PHP `pdo_mysql`, `mbstring`, `openssl`, `fileinfo`, `tokenizer`, `xml`, dan `ctype` aktif. Laravel menggunakan PDO MySQL untuk mengakses database.

## 3. Persiapan database MySQL

1. Buka Laragon atau XAMPP.
2. Jalankan service **MySQL**.
3. Buka phpMyAdmin, biasanya melalui `http://localhost/phpmyadmin`.
4. Pilih **New / Baru**.
5. Buat database dengan nama:

   ```sql
   CREATE DATABASE fintrack_finance_aps
   CHARACTER SET utf8mb4
   COLLATE utf8mb4_unicode_ci;
   ```

6. Database masih kosong. Jangan membuat tabel secara manual karena Laravel akan membuat tabel melalui migration.

Konfigurasi awal project mengikuti MySQL lokal dengan host `127.0.0.1`, port `3306`, username `root`, dan password kosong. Sesuaikan apabila instalasi MySQL milikmu menggunakan password atau port berbeda.

## 4. Instalasi project

Ekstrak ZIP project ke folder kerja, misalnya:

```text
D:\laragon\www\fintrack-finance-aps
```

Buka folder tersebut melalui VS Code, kemudian buka terminal pada folder utama project.

### Langkah 1 — Pasang dependency PHP

```bash
composer install
```

### Langkah 2 — Pasang dependency frontend

```bash
npm install
```

### Langkah 3 — Buat file environment

Windows PowerShell:

```powershell
Copy-Item .env.example .env
```

Jika file `.env` sudah ada, jangan menimpanya. Edit file `.env` yang sudah ada.

### Langkah 4 — Atur koneksi MySQL

Pastikan bagian database pada `.env` seperti berikut:

```env
APP_NAME="Fintrack Finance Aps"
APP_ENV=local
APP_KEY=
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=fintrack_finance_aps
DB_USERNAME=root
DB_PASSWORD=
DB_CHARSET=utf8mb4
DB_COLLATION=utf8mb4_unicode_ci
```

Isi `DB_PASSWORD` sesuai password MySQL lokal. Jangan membagikan file `.env` karena file ini dapat berisi application key dan kredensial database.

### Langkah 5 — Buat application key

```bash
php artisan key:generate
```

### Langkah 6 — Bersihkan cache konfigurasi dan buat tabel

```bash
php artisan config:clear
php artisan migrate --seed
```

Perintah `migrate` membuat tabel sesuai file migration. Opsi `--seed` memasukkan beberapa data awal agar dashboard tidak kosong saat pertama kali dibuka.

**Penting:** jangan menjalankan `php artisan migrate:fresh` pada database yang memiliki data penting. Perintah tersebut menghapus seluruh tabel sebelum membuat ulang.

### Langkah 7 — Jalankan aplikasi

Buka dua terminal di folder project.

Terminal pertama:

```bash
php artisan serve
```

Terminal kedua:

```bash
npm run dev
```

Buka alamat berikut pada browser:

```text
http://127.0.0.1:8000
```

Alternatifnya, setelah dependency terpasang, project juga menyediakan:

```bash
composer run dev
```

Perintah ini menjalankan Laravel dan Vite secara bersamaan.

## 5. Struktur database

| Tabel MySQL | Fungsi |
| --- | --- |
| `transactions` | Menyimpan pemasukan dan pengeluaran. |
| `budgets` | Menyimpan batas anggaran per kategori dan bulan. |
| `saving_goals` | Menyimpan target tabungan dan jumlah yang telah terkumpul. |
| `saving_contributions` | Mencatat setiap setoran tabungan secara terpisah dan terhubung ke target. |
| `activities` | Menyimpan riwayat perubahan penting yang ditampilkan pada dashboard. |
| `settings` | Menyimpan preferensi aplikasi. |
| `migrations` | Mencatat migration yang sudah dijalankan oleh Laravel. |

Nominal Rupiah disimpan sebagai bilangan bulat (`unsignedBigInteger`), bukan teks berformat `Rp`. Format Rupiah hanya digunakan pada tampilan.

### Hubungan tabel

- Satu target tabungan dapat memiliki banyak kontribusi.
- Menghapus target akan menghapus riwayat kontribusi target tersebut melalui foreign key `ON DELETE CASCADE`.
- Anggaran dibedakan berdasarkan kombinasi kategori dan bulan.
- Aktivitas aplikasi disimpan terpisah agar riwayat perubahan tidak ikut hilang ketika transaksi dihapus.

## 6. Alur penyimpanan data

```text
Pengguna
   |
   v
Frontend React + Inertia
   |
   v
Route web Laravel
   |
   v
Controller
(validasi input dan proses bisnis)
   |
   v
Eloquent Model
   |
   v
Database MySQL
   |
   v
Controller mengirim data melalui Inertia
   |
   v
Frontend menampilkan data terbaru
```

Frontend tidak mengakses MySQL secara langsung. Browser mengirim form melalui Inertia ke route Laravel. Laravel memvalidasi input, menjalankan operasi database melalui Eloquent, lalu mengembalikan halaman dengan data terbaru.

## 7. Struktur folder penting

```text
fintrack-finance-aps/
├── app/
│   ├── Http/
│   │   ├── Controllers/       # Proses halaman dan CRUD
│   │   └── Middleware/        # Data bersama untuk Inertia
│   ├── Models/                # Model tabel database
│   └── Support/
│       ├── ActivityLogger.php # Mencatat aktivitas penting
│       └── FinTrackPresenter.php
├── bootstrap/
├── config/
│   └── database.php           # Konfigurasi koneksi MySQL
├── database/
│   ├── migrations/            # Struktur tabel
│   └── seeders/               # Data awal
├── docs/                      # Penjelasan dan audit project
├── frontend/
│   ├── components/            # Komponen UI reusable
│   ├── features/              # Isi tiap halaman fitur
│   ├── layouts/               # Layout dan navigasi
│   ├── lib/                   # Format, kategori, ekspor
│   ├── pages/                 # Halaman Inertia
│   └── types/                 # Tipe data TypeScript
├── resources/views/           # Root HTML Inertia
├── routes/web.php             # Daftar URL aplikasi
├── .env.example               # Contoh konfigurasi
├── composer.json
├── package.json
└── vite.config.js
```

## 8. Pemeriksaan setelah instalasi

Gunakan perintah berikut untuk memeriksa aplikasi:

```bash
php artisan route:list
php artisan migrate:status
npm run typecheck
npm run build
```

Pastikan tabel di phpMyAdmin berisi tabel-tabel yang disebutkan pada bagian struktur database.

Uji proses berikut melalui browser:
1. Tambah transaksi dan pastikan masuk ke tabel `transactions`.
2. Edit transaksi dan pastikan baris database berubah.
3. Hapus transaksi dan pastikan baris terhapus serta riwayat tindakan tercatat di `activities`.
4. Tambah atau ubah batas anggaran dan periksa tabel `budgets`.
5. Tambah, edit, hapus target dan periksa tabel `saving_goals`.
6. Tambah setoran tabungan dan periksa `saved_amount` serta baris baru di `saving_contributions`.
7. Ubah preferensi dan periksa tabel `settings`.
8. Refresh halaman dan pastikan data tetap sama.


## 9. Memastikan koneksi MySQL

Setelah file `.env` diatur, pastikan Laravel membaca konfigurasi MySQL:

```bash
php artisan config:clear
php artisan about
```

Periksa bagian environment dan database pada keluaran perintah. Jika koneksi belum benar, periksa kembali nama database, host, port, username, password, dan ekstensi `pdo_mysql`.

Setelah itu jalankan:

```bash
php artisan migrate:status
```

Migration yang sudah dijalankan akan berstatus `Ran`. Jika belum ada migration yang dijalankan, jalankan `php artisan migrate --seed` setelah database dibuat.

## 10. Melihat data yang tersimpan

Setelah aplikasi berjalan dan pengguna melakukan perubahan:

1. Buka phpMyAdmin.
2. Pilih database `fintrack_finance_aps`.
3. Buka tabel yang sesuai, misalnya `transactions`, `budgets`, `saving_goals`, `saving_contributions`, `activities`, atau `settings`.
4. Pilih tab **Browse / Jelajahi** untuk melihat baris yang tersimpan.

Contoh: setelah menambahkan transaksi dari halaman Transaksi, transaksi akan muncul di tabel `transactions`. Riwayat tindakan penambahannya akan muncul di tabel `activities`.

## 11. Masalah yang sering muncul

| Pesan atau kondisi | Yang perlu diperiksa |
| --- | --- |
| `SQLSTATE[HY000] [2002]` atau koneksi ditolak | Pastikan service MySQL menyala dan `DB_HOST` serta `DB_PORT` sesuai. |
| `Access denied for user` | Periksa `DB_USERNAME` dan `DB_PASSWORD` pada `.env`. |
| `could not find driver` | Aktifkan ekstensi PHP `pdo_mysql` pada `php.ini`, lalu restart Laragon/XAMPP. |
| `No application encryption key` | Jalankan `php artisan key:generate`. |
| `Table ... doesn't exist` | Pastikan database dibuat dan jalankan `php artisan migrate --seed`. |
| Port 3306 digunakan aplikasi lain | Ganti port MySQL atau sesuaikan `DB_PORT` dengan port service MySQL yang aktif. |

## 12. Catatan keamanan dan batasan

- Versi ini tidak menyediakan login atau registrasi. Semua orang yang dapat membuka alamat aplikasi berpotensi membaca dan mengubah data keuangan.
- Gunakan untuk penggunaan lokal atau lingkungan pengembangan yang tepercaya. Jangan mempublikasikan aplikasi ke internet tanpa menambahkan autentikasi dan pembatasan akses.
- Jangan mengunggah `.env`, application key, atau password database ke repository publik.
- Backup database MySQL secara berkala melalui phpMyAdmin atau `mysqldump`.
- Aktivitas yang dicatat adalah perubahan data penting seperti transaksi, anggaran, target, kontribusi, dan preferensi. Aktivitas navigasi seperti membuka menu atau mengetik pencarian tidak disimpan sebagai data keuangan.
