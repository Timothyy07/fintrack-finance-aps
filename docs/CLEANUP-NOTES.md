# Catatan Pembersihan Project

Project ini menggunakan Laravel 12 + Inertia.js + React + MySQL. Frontend berada di `frontend/`, sedangkan route, validasi, query, dan penyimpanan berada di Laravel.

## File/folder yang tidak disertakan

| Item | Alasan |
| --- | --- |
| `.env` | Berisi application key dan kredensial lokal; buat sendiri dari `.env.example`. |
| `vendor/` dan `node_modules/` | Dependency dibuat ulang melalui Composer dan npm pada komputer pengguna. |
| `database/database.sqlite` | Project menggunakan MySQL sebagai database utama. |
| `.git/` | Metadata repository tidak diperlukan untuk menjalankan project. |
| `public/build/`, `public/hot`, cache Vite | Artefak hasil build atau server development. |
| file log Laravel | Log lokal tidak diperlukan dan dapat memuat detail lingkungan. |
| cache package Laravel | Akan dibuat ulang ketika Composer menjalankan package discovery. |

## Struktur aktif

- `app/Http/Controllers/`: proses halaman, validasi, dan operasi CRUD.
- `app/Models/`: model Eloquent untuk tabel MySQL.
- `app/Support/ActivityLogger.php`: pencatatan tindakan penting.
- `app/Support/FinTrackPresenter.php`: menyiapkan data untuk Inertia.
- `database/migrations/`: struktur tabel MySQL.
- `database/seeders/DatabaseSeeder.php`: data awal untuk instalasi baru.
- `frontend/pages/`: entry halaman Inertia.
- `frontend/features/`: tampilan dan interaksi tiap fitur.
- `frontend/components/`: komponen UI yang dapat digunakan ulang.
- `frontend/layouts/`: layout utama dan navigasi.
- `frontend/lib/` dan `frontend/types/`: helper dan tipe data.
