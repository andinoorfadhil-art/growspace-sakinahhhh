<?php

namespace App\Models;

use Database\Factories\BookRentalFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Appends(['bukti_pembayaran_url'])]
#[Fillable([
    'user_id',
    'article_id',
    'harga_sewa',
    'durasi_sewa',
    'tanggal_sewa',
    'tanggal_kembali',
    'catatan',
    'status',
    'metode_pembayaran',
    'bukti_pembayaran',
    'status_pembayaran',
    'tanggal_bayar',
])]
class BookRental extends Model
{
    /** @use HasFactory<BookRentalFactory> */
    use HasFactory;

    public const STATUS_MENUNGGU = 'Menunggu Konfirmasi';

    public const STATUS_SEDANG_DISEWA = 'Sedang Disewa';

    public const STATUS_DIKEMBALIKAN = 'Dikembalikan';

    public const STATUS_DIBATALKAN = 'Dibatalkan';

    public const PAYMENT_BELUM_BAYAR = 'Belum Bayar';

    public const PAYMENT_MENUNGGU_VERIFIKASI = 'Menunggu Verifikasi';

    public const PAYMENT_LUNAS = 'Lunas';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function article(): BelongsTo
    {
        return $this->belongsTo(Article::class);
    }

    protected function buktiPembayaranUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->bukti_pembayaran
            ? '/storage/'.ltrim($this->bukti_pembayaran, '/')
            : null);
    }

    protected function casts(): array
    {
        return [
            'harga_sewa' => 'integer',
            'tanggal_sewa' => 'date',
            'tanggal_kembali' => 'date',
            'tanggal_bayar' => 'date',
        ];
    }
}
