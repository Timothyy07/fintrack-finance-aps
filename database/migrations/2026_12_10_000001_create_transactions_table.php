<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('transactions', function (Blueprint $table): void {
            $table->id();
            $table->string('title', 120);
            $table->string('category', 60);
            $table->date('date');
            $table->unsignedBigInteger('amount');
            $table->enum('kind', ['income', 'expense']);
            $table->text('note')->nullable();
            $table->boolean('favorite')->default(false);
            $table->timestamps();

            $table->index(['date', 'kind']);
            $table->index('category');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('transactions');
    }
};
