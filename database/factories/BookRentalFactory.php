<?php

namespace Database\Factories;

use App\Models\Article;
use App\Models\BookRental;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<BookRental>
 */
class BookRentalFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $tanggalSewa = fake()->dateTimeBetween('-30 days', 'now');
        $durasiHari = fake()->randomElement([7, 14, 30]);

        return [
            'user_id' => User::factory(),
            'article_id' => Article::factory(),
            'harga_sewa' => fake()->randomElement([0, 10000, 15000]),
            'durasi_sewa' => "{$durasiHari} Hari",
            'tanggal_sewa' => $tanggalSewa,
            'tanggal_kembali' => (clone $tanggalSewa)->modify("+{$durasiHari} days"),
            'catatan' => fake()->optional()->sentence(),
            'status' => BookRental::STATUS_MENUNGGU,
            'metode_pembayaran' => fake()->randomElement(['Tunai saat Kajian', 'Transfer Bank / QRIS']),
            'bukti_pembayaran' => null,
            'status_pembayaran' => BookRental::PAYMENT_BELUM_BAYAR,
            'tanggal_bayar' => null,
        ];
    }
}
