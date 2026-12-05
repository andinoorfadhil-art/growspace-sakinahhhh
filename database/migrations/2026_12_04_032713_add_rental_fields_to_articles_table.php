<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('articles', function (Blueprint $table): void {
            $table->unsignedInteger('harga_sewa')->default(10000)->after('read_time');
            $table->string('durasi_sewa')->default('7 Hari')->after('harga_sewa');
        });
    }

    public function down(): void
    {
        Schema::table('articles', function (Blueprint $table): void {
            $table->dropColumn(['harga_sewa', 'durasi_sewa']);
        });
    }
};
