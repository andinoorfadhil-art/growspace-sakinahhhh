<?php

namespace App\Models;

use Database\Factories\SettingFactory;
use Illuminate\Database\Eloquent\Attributes\Fillable;
use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Support\Collection;

#[Fillable([
    'key',
    'value',
])]
class Setting extends Model
{
    /** @use HasFactory<SettingFactory> */
    use HasFactory;

    /**
     * @return Collection<string, string|null>
     */
    public static function values(): Collection
    {
        /** @var Collection<string, string|null> $settings */
        $settings = static::query()->pluck('value', 'key');

        return $settings;
    }
}
