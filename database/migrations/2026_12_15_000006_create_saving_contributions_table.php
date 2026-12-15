<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('saving_contributions', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('saving_goal_id')->constrained('saving_goals')->cascadeOnDelete();
            $table->unsignedBigInteger('amount');
            $table->string('note', 255)->nullable();
            $table->date('contribution_date');
            $table->timestamps();

            $table->index(['saving_goal_id', 'contribution_date']);
        });

        // Backfill saldo tabungan lama agar riwayat awal tidak kosong.
        DB::table('saving_goals')
            ->where('saved_amount', '>', 0)
            ->orderBy('id')
            ->chunkById(100, function ($goals): void {
                foreach ($goals as $goal) {
                    DB::table('saving_contributions')->insert([
                        'saving_goal_id' => $goal->id,
                        'amount' => $goal->saved_amount,
                        'note' => 'Saldo awal sebelum riwayat kontribusi',
                        'contribution_date' => substr((string) $goal->created_at, 0, 10) ?: now()->toDateString(),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]);
                }
            });
    }

    public function down(): void
    {
        Schema::dropIfExists('saving_contributions');
    }
};
