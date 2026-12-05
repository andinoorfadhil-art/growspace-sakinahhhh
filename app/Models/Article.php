<?php

namespace App\Models;

use Database\Factories\ArticleFactory;
use Illuminate\Database\Eloquent\Attributes\Appends;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Database\Eloquent\Casts\Attribute;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

#[Appends(['cover_image_url'])]
#[Fillable([
    'author_id',
    'title',
    'slug',
    'category',
    'read_time',
    'summary',
    'content',
    'cover_image',
    'status',
    'published_at',
    'harga_sewa',
    'durasi_sewa',
])]
class Article extends Model
{
    /** @use HasFactory<ArticleFactory> */
    use HasFactory;

    public function author(): BelongsTo
    {
        return $this->belongsTo(User::class, 'author_id');
    }

    public function rentals(): HasMany
    {
        return $this->hasMany(BookRental::class);
    }

    public function scopePublished(Builder $query): Builder
    {
        return $query->where('status', 'published');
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
            'read_time' => 'integer',
            'harga_sewa' => 'integer',
            'published_at' => 'datetime',
        ];
    }
}
