<?php

namespace App\Support;

use App\Models\Activity;

class ActivityLogger
{
    /**
     * Catat aktivitas penting agar riwayat dashboard tersimpan di database.
     */
    public static function record(string $description): void
    {
        Activity::create([
            'text' => $description,
            'date' => now()->toDateString(),
        ]);
    }
}
