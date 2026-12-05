<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('event_registrations', function (Blueprint $table): void {
            $table->unsignedInteger('nominal_bayar')->default(0)->after('event_id');
            $table->string('metode_pembayaran')->default('Tunai saat Kegiatan')->after('nominal_bayar');
            $table->string('bukti_pembayaran')->nullable()->after('metode_pembayaran');
            $table->string('status_pembayaran')->default('Belum Bayar')->after('bukti_pembayaran');
            $table->timestamp('tanggal_bayar')->nullable()->after('status_pembayaran');

            $table->index(['event_id', 'status_pembayaran']);
        });
    }

    public function down(): void
    {
        Schema::table('event_registrations', function (Blueprint $table): void {
            $table->dropIndex(['event_id', 'status_pembayaran']);
            $table->dropColumn([
                'nominal_bayar',
                'metode_pembayaran',
                'bukti_pembayaran',
                'status_pembayaran',
                'tanggal_bayar',
            ]);
        });
    }
};
