<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('book_rentals', function (Blueprint $table): void {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('article_id')->constrained()->cascadeOnDelete();
            $table->unsignedInteger('harga_sewa');
            $table->string('durasi_sewa');
            $table->date('tanggal_sewa');
            $table->date('tanggal_kembali');
            $table->text('catatan')->nullable();
            $table->string('status')->default('Menunggu Konfirmasi');
            $table->string('metode_pembayaran')->default('Tunai saat Kajian');
            $table->string('bukti_pembayaran')->nullable();
            $table->string('status_pembayaran')->default('Belum Bayar');
            $table->date('tanggal_bayar')->nullable();
            $table->timestamps();

            $table->index(['user_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('book_rentals');
    }
};
