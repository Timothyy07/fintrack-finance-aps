<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('fintrack:about', function () {
    $this->comment('Fintrack Finance Aps - pencatatan keuangan pribadi.');
})->purpose('Menampilkan informasi singkat Fintrack Finance Aps');
