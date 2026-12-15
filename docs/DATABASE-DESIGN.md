# Rancangan Database MySQL

Database: `fintrack_finance_aps`
Charset: `utf8mb4`
Collation: `utf8mb4_unicode_ci`

## Tabel inti

### `transactions`
Menyimpan pemasukan dan pengeluaran.

Kolom utama: `id`, `title`, `category`, `date`, `amount`, `kind`, `note`, `favorite`, `created_at`, `updated_at`.

### `budgets`
Menyimpan batas pengeluaran berdasarkan kategori dan bulan.

Kolom utama: `id`, `category`, `month`, `limit_amount`, `created_at`, `updated_at`.

Kombinasi `category` + `month` memiliki unique index agar satu kategori hanya memiliki satu batas anggaran per bulan.

### `saving_goals`
Menyimpan data target tabungan.

Kolom utama: `id`, `name`, `target_amount`, `saved_amount`, `due_date`, `created_at`, `updated_at`.

### `saving_contributions`
Menyimpan setiap setoran secara terpisah.

Kolom utama: `id`, `saving_goal_id`, `amount`, `note`, `contribution_date`, `created_at`, `updated_at`.

`saving_goal_id` adalah foreign key ke `saving_goals.id`. Ketika target dihapus, riwayat setoran untuk target tersebut ikut dihapus melalui `cascadeOnDelete()`.

### `activities`
Menyimpan ringkasan perubahan penting yang ditampilkan pada dashboard.

Kolom utama: `id`, `text`, `date`, `created_at`, `updated_at`.

### `settings`
Menyimpan preferensi aplikasi satu pengguna.

Kolom utama: `id`, `language`, `currency`, `theme`, `animations_enabled`, `charts_enabled`, `responsive_enabled`, `created_at`, `updated_at`.

### `migrations`
Tabel sistem Laravel yang mencatat file migration yang sudah dijalankan.

## Prinsip penyimpanan

1. Nilai uang disimpan sebagai bilangan bulat Rupiah.
2. Tanggal disimpan sebagai tipe `DATE`.
3. Data transaksi, target, kontribusi, anggaran, dan pengaturan disimpan di database.
4. Data ringkasan dihitung dari tabel sumber agar tidak terjadi selisih antara total dan daftar transaksi.
5. Semua perubahan penting dicatat di `activities`.
