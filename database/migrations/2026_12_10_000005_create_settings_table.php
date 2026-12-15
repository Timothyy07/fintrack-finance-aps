<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table): void {
            $table->id();
            $table->string('language', 5)->default('id');
            $table->string('currency', 5)->default('IDR');
            $table->string('theme', 10)->default('dark');
            $table->boolean('animations_enabled')->default(true);
            $table->boolean('charts_enabled')->default(true);
            $table->boolean('responsive_enabled')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('settings');
    }
};
