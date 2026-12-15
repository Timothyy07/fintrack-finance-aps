# Penjelasan Kode Fintrack Finance Aps

Dokumen ini menjelaskan bagian utama project menggunakan istilah sederhana.

## 1. Cara kerja aplikasi

Fintrack Finance Aps menggunakan Laravel sebagai backend, React sebagai frontend, Inertia.js sebagai penghubung, dan MySQL sebagai database.

Browser tidak terhubung langsung ke MySQL. Setiap perubahan dikirim ke route Laravel melalui Inertia. Controller memeriksa input, lalu Model Eloquent menjalankan query ke MySQL.

## 2. Fungsi folder dan file

### `routes/web.php`

Berisi alamat halaman dan aksi aplikasi. Contohnya:

- `GET /transactions`: menampilkan daftar transaksi.
- `POST /transactions`: menyimpan transaksi baru.
- `PUT /transactions/{transaction}`: memperbarui transaksi.
- `DELETE /transactions/{transaction}`: menghapus transaksi.
- `PATCH /transactions/{transaction}/favorite`: mengubah status favorit.

Route memakai middleware `web` Laravel, termasuk session dan perlindungan CSRF.

### `app/Http/Controllers/`

Controller menjadi penghubung antara form frontend dan database.

| Controller | Tanggung jawab |
| --- | --- |
| `DashboardController` | Mengambil data ringkasan dashboard dari MySQL. |
| `TransactionController` | Membaca, menambah, mengubah, menghapus, dan menandai favorit transaksi. |
| `BudgetController` | Membaca dan menyimpan anggaran per kategori untuk bulan berjalan. |
| `GoalController` | Mengelola target, setoran, dan riwayat kontribusi tabungan. |
| `ReportController` | Mengambil transaksi dan anggaran sebagai bahan laporan. |
| `SettingController` | Membaca dan menyimpan preferensi aplikasi. |

Input diperiksa menggunakan `$request->validate()`. Jika input tidak valid, Laravel mengembalikan pesan validasi kepada form Inertia.

### `app/Models/`

Model mewakili tabel MySQL dan digunakan untuk mengakses data melalui Eloquent.

- `Transaction` berhubungan dengan tabel `transactions`.
- `Budget` berhubungan dengan tabel `budgets`.
- `SavingGoal` berhubungan dengan tabel `saving_goals`.
- `SavingContribution` berhubungan dengan tabel `saving_contributions`.
- `Activity` berhubungan dengan tabel `activities`.
- `Setting` berhubungan dengan tabel `settings`.

Contoh sederhana:

```php
Transaction::create([
    'title' => 'Makan siang',
    'category' => 'Makan & minum',
    'date' => now()->toDateString(),
    'amount' => 25000,
    'kind' => 'expense',
]);
```

`create()` menyimpan satu baris baru ke tabel `transactions`. Nama kolom yang boleh diisi didefinisikan di properti `$fillable` pada Model.

### `app/Support/ActivityLogger.php`

File ini menyediakan satu fungsi untuk mencatat tindakan penting ke tabel `activities`. Contohnya, saat transaksi ditambahkan, diperbarui, atau dihapus, deskripsi tindakan dimasukkan ke tabel aktivitas.

Operasi utama dan pencatatan aktivitas dibungkus dalam `DB::transaction()`. Dengan demikian, jika salah satu proses gagal, perubahan terkait dapat dibatalkan bersama-sama.

### `app/Support/FinTrackPresenter.php`

Presenter mengubah data Model menjadi susunan data sederhana yang dibutuhkan komponen React. Contohnya, `amount` dikirim sebagai angka, sedangkan format `Rp` dilakukan oleh frontend.

### `database/migrations/`

Migration adalah definisi struktur tabel menggunakan kode PHP. Laravel menjalankannya untuk membuat tabel MySQL.

File `2026_12_15_000006_create_saving_contributions_table.php` membuat tabel riwayat setoran tabungan dan foreign key ke `saving_goals`.

### `database/seeders/DatabaseSeeder.php`

Seeder membuat data awal agar aplikasi langsung memiliki contoh transaksi, anggaran, target, dan aktivitas setelah perintah `php artisan migrate --seed`.

### `frontend/`

- `pages/`: halaman yang dipanggil dari Laravel melalui Inertia.
- `features/`: tampilan dan interaksi tiap fitur.
- `components/`: komponen yang digunakan ulang.
- `layouts/`: sidebar, header, navigasi, dan layout utama.
- `lib/`: format Rupiah, tanggal, kategori, dan ekspor CSV.
- `types/`: tipe data TypeScript agar bentuk data konsisten.

## 3. Apa yang disimpan di MySQL?

| Aktivitas pengguna | Tabel yang berubah |
| --- | --- |
| Tambah transaksi | `transactions`, `activities` |
| Ubah transaksi | `transactions`, `activities` |
| Hapus transaksi | `transactions`, `activities` |
| Tambah/hapus favorit | `transactions`, `activities` |
| Tambah atau ubah/hapus anggaran | `budgets`, `activities` |
| Buat target | `saving_goals`, `activities` |
| Ubah target | `saving_goals`, `activities` |
| Hapus target | `saving_goals`, `activities`; kontribusi terkait ikut terhapus |
| Tambah setoran target | `saving_goals`, `saving_contributions`, `activities` |
| Ubah pengaturan | `settings`, `activities` |

Dashboard dan laporan membaca data dari tabel-tabel tersebut. Total pemasukan, pengeluaran, dan penggunaan anggaran dihitung dari data transaksi; angka ringkasan tidak perlu disimpan sebagai kolom terpisah.

Pencarian, filter tampilan, pilihan periode laporan, dan unduhan CSV merupakan aktivitas tampilan. Aktivitas tersebut tidak mengubah data utama, sehingga tidak dicatat sebagai transaksi database.

## 4. Mengapa menggunakan transaksi database?

Pada aktivitas yang melibatkan lebih dari satu tabel, misalnya menambahkan setoran tabungan, aplikasi menjalankan:

1. Memperbarui jumlah tabungan di `saving_goals`.
2. Menambahkan riwayat ke `saving_contributions`.
3. Mencatat tindakan ke `activities`.

Ketiga langkah tersebut dijalankan dalam `DB::transaction()`. Jika salah satu langkah gagal, Laravel membatalkan seluruh perubahan dalam transaksi tersebut agar data tidak berbeda antara satu tabel dan tabel lainnya.
