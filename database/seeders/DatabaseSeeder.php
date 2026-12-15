<?php

namespace Database\Seeders;

use App\Models\Activity;
use App\Models\Budget;
use App\Models\SavingGoal;
use App\Models\Setting;
use App\Models\Transaction;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        if (Transaction::exists()) {
            Setting::firstOrCreate(['id' => 1]);
            return;
        }

        $today = now()->startOfDay();
        $transactionRows = [
            ['title' => 'Makan siang', 'category' => 'Makan & minum', 'date' => $today->copy()->subDays(1), 'amount' => 85000, 'kind' => 'expense', 'note' => 'Kantin kampus', 'favorite' => false],
            ['title' => 'Transportasi', 'category' => 'Transportasi', 'date' => $today->copy()->subDays(2), 'amount' => 45000, 'kind' => 'expense', 'note' => 'Perjalanan harian', 'favorite' => false],
            ['title' => 'Gaji part-time', 'category' => 'Gaji', 'date' => $today->copy()->subDays(3), 'amount' => 2500000, 'kind' => 'income', 'note' => 'Pemasukan bulanan', 'favorite' => true],
            ['title' => 'Belanja bulanan', 'category' => 'Belanja bulanan', 'date' => $today->copy()->subDays(4), 'amount' => 425000, 'kind' => 'expense', 'note' => 'Kebutuhan mingguan', 'favorite' => false],
            ['title' => 'Freelance desain', 'category' => 'Freelance', 'date' => $today->copy()->subDays(6), 'amount' => 750000, 'kind' => 'income', 'note' => 'Proyek desain', 'favorite' => true],
            ['title' => 'Tagihan kos', 'category' => 'Tempat tinggal', 'date' => $today->copy()->subDays(8), 'amount' => 800000, 'kind' => 'expense', 'note' => 'Biaya tempat tinggal', 'favorite' => false],
            ['title' => 'Buku dan materi', 'category' => 'Kuliah', 'date' => $today->copy()->subMonthNoOverflow()->subDays(12), 'amount' => 250000, 'kind' => 'expense', 'note' => 'Referensi perkuliahan', 'favorite' => false],
            ['title' => 'Makan malam', 'category' => 'Makan & minum', 'date' => $today->copy()->subMonthNoOverflow()->subDays(20), 'amount' => 65000, 'kind' => 'expense', 'note' => '', 'favorite' => false],
            ['title' => 'Proyek freelance', 'category' => 'Freelance', 'date' => $today->copy()->subMonthsNoOverflow(2)->subDays(7), 'amount' => 500000, 'kind' => 'income', 'note' => 'Pengerjaan website', 'favorite' => false],
            ['title' => 'Nonton bersama', 'category' => 'Hiburan', 'date' => $today->copy()->subMonthsNoOverflow(2)->subDays(16), 'amount' => 125000, 'kind' => 'expense', 'note' => 'Akhir pekan', 'favorite' => false],
            ['title' => 'Belanja bulanan', 'category' => 'Belanja bulanan', 'date' => $today->copy()->subMonthsNoOverflow(3)->subDays(11), 'amount' => 380000, 'kind' => 'expense', 'note' => 'Kebutuhan rumah', 'favorite' => false],
            ['title' => 'Freelance', 'category' => 'Freelance', 'date' => $today->copy()->subMonthsNoOverflow(4)->subDays(13), 'amount' => 450000, 'kind' => 'income', 'note' => 'Proyek kecil', 'favorite' => false],
            ['title' => 'Makan bersama', 'category' => 'Makan & minum', 'date' => $today->copy()->subMonthsNoOverflow(5)->subDays(6), 'amount' => 90000, 'kind' => 'expense', 'note' => '', 'favorite' => false],
        ];

        foreach ($transactionRows as $row) {
            $row['date'] = $row['date']->toDateString();
            Transaction::create($row);
        }

        $month = now()->format('Y-m');
        $budgetRows = [
            ['category' => 'Tempat tinggal', 'limit_amount' => 1000000],
            ['category' => 'Belanja bulanan', 'limit_amount' => 700000],
            ['category' => 'Makan & minum', 'limit_amount' => 500000],
            ['category' => 'Transportasi', 'limit_amount' => 300000],
            ['category' => 'Kuliah', 'limit_amount' => 400000],
            ['category' => 'Hiburan', 'limit_amount' => 250000],
        ];

        foreach ($budgetRows as $row) {
            Budget::create([...$row, 'month' => $month]);
        }

        $laptopGoal = SavingGoal::create([
            'name' => 'Laptop baru',
            'target_amount' => 8000000,
            'saved_amount' => 3250000,
            'due_date' => now()->addMonths(5)->endOfMonth()->toDateString(),
        ]);
        $laptopGoal->contributions()->create([
            'amount' => 3250000,
            'note' => 'Saldo awal',
            'contribution_date' => now()->toDateString(),
        ]);

        $emergencyGoal = SavingGoal::create([
            'name' => 'Dana darurat',
            'target_amount' => 5000000,
            'saved_amount' => 1400000,
            'due_date' => now()->addMonths(11)->endOfMonth()->toDateString(),
        ]);
        $emergencyGoal->contributions()->create([
            'amount' => 1400000,
            'note' => 'Saldo awal',
            'contribution_date' => now()->toDateString(),
        ]);

        $holidayGoal = SavingGoal::create([
            'name' => 'Liburan akhir tahun',
            'target_amount' => 3500000,
            'saved_amount' => 3500000,
            'due_date' => now()->addDays(10)->toDateString(),
        ]);
        $holidayGoal->contributions()->create([
            'amount' => 3500000,
            'note' => 'Saldo awal',
            'contribution_date' => now()->toDateString(),
        ]);

        foreach ([
            'Contoh transaksi gaji part-time ditambahkan',
            'Contoh anggaran bulanan diperbarui',
            'Contoh target Laptop baru dibuat',
            'Contoh laporan bulanan dibuka',
        ] as $index => $text) {
            Activity::create([
                'text' => $text,
                'date' => now()->subDays($index + 1)->toDateString(),
            ]);
        }

        Setting::firstOrCreate(['id' => 1]);
    }
}
