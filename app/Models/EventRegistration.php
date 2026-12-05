<?php

namespace App\Models;

use Database\Factories\EventRegistrationFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

#[Appends(['bukti_pembayaran_url'])]
#[Fillable([
    'user_id',
    'event_id',
    'status',
    'notes',
    'nominal_bayar',
    'metode_pembayaran',
    'bukti_pembayaran',
    'status_pembayaran',
    'tanggal_bayar',
])]
class EventRegistration extends Model
{
    /** @use HasFactory<EventRegistrationFactory> */
    use HasFactory;

    public const PAYMENT_BELUM_BAYAR = 'Belum Bayar';

    public const PAYMENT_MENUNGGU_VERIFIKASI = 'Menunggu Verifikasi';

    public const PAYMENT_LUNAS = 'Lunas';

    public const METODE_TUNAI = 'Tunai saat Kegiatan';

    public const METODE_TRANSFER = 'Transfer Bank / QRIS';

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    public function event(): BelongsTo
    {
        return $this->belongsTo(Event::class);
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
            'nominal_bayar' => 'integer',
            'tanggal_bayar' => 'datetime',
        ];
    }
}
