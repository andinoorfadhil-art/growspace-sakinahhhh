<?php

namespace Database\Factories;

use App\Models\Article;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Article>
 */
class ArticleFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->sentence(4);

        return [
            'author_id' => User::factory(),
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 9999),
            'category' => fake()->randomElement(['Keluarga', 'Ilmu', 'Komunitas', 'Parenting', 'Spiritualitas', 'Literasi']),
            'read_time' => fake()->numberBetween(3, 9),
            'harga_sewa' => fake()->randomElement([0, 10000, 15000, 20000]),
            'durasi_sewa' => fake()->randomElement(['7 Hari', '14 Hari', '30 Hari']),
            'summary' => fake()->sentence(),
            'content' => fake()->paragraphs(4, true),
            'status' => 'published',
            'published_at' => now()->subDays(fake()->numberBetween(1, 90)),
        ];
    }
}
