<?php

namespace App\Models;

use Database\Factories\EventFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Appends(['cover_image_url'])]
#[Fillable([
    'title',
    'slug',
    'category',
    'event_date',
    'start_time',
    'end_time',
    'location',
    'speaker',
    'quota',
    'biaya_pendaftaran',
    'summary',
    'description',
    'cover_image',
    'status',
])]
class Event extends Model
{
    /** @use HasFactory<EventFactory> */
    use HasFactory;

    public function registrations(): HasMany
    {
        return $this->hasMany(EventRegistration::class);
    }

    public function scopeUpcoming(Builder $query): Builder
    {
        return $query->where('status', 'upcoming');
    }

    public function scopeCompleted(Builder $query): Builder
    {
        return $query->where('status', 'completed');
    }

    protected function coverImageUrl(): Attribute
    {
        return Attribute::get(fn (): ?string => $this->cover_image
            ? '/storage/'.ltrim($this->cover_image, '/')
            : null);
    }

    protected function casts(): array
    {
        return [
            'event_date' => 'date',
            'quota' => 'integer',
            'biaya_pendaftaran' => 'integer',
        ];
    }
}
