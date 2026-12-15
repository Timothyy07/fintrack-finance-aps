<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;

class AppServiceProvider extends ServiceProvider
{
    public function register(): void
    {
        // Registrasi service aplikasi dapat ditambahkan di sini.
    }

    public function boot(): void
    {
        // Inisialisasi aplikasi dapat ditambahkan di sini.
    }
}
