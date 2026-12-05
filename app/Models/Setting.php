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
     * @var array<string, string>
     */
    public const DEFAULTS = [
        'community_name' => 'Muslimah Sakinah Jambi',
        'contact_email' => 'halo@growspace.test',
        'contact_whatsapp' => '082395166148',
        'activity_radius' => 'Kota Jambi dan sekitarnya',
        'address' => 'Jl. Jend. Sudirman No. 45, Jambi',
        'instagram' => 'sakinah.jambi',
        'reminder' => '1',
        'weekly_digest' => '1',
        'auto_publish' => '0',
        'hero_image' => '',
        'hero_image_caption' => 'Majelis Ilmu & Kajian Muslimah · Sakinah Jambi',
    ];

    /**
     * @return Collection<string, string|null>
     */
    public static function values(): Collection
    {
        /** @var Collection<string, string|null> $settings */
        $settings = static::query()->pluck('value', 'key');

        return $settings;
    }

    /**
     * @return array<string, string>
     */
    public static function current(): array
    {
        $saved = static::values();

        $settings = collect(static::DEFAULTS)->map(
            fn (string $default, string $key): string => (string) ($saved[$key] ?? $default),
        )->all();

        $heroImage = $settings['hero_image'] ?? '';
        $settings['hero_image_version'] = $heroImage !== ''
            ? (string) (static::query()->where('key', 'hero_image')->value('updated_at') ?? '')
            : '0';

        return $settings;
    }
}
