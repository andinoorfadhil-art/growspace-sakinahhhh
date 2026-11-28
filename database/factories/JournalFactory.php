<?php

namespace Database\Factories;

use App\Models\Journal;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Journal>
 */
class JournalFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'title' => fake()->sentence(3),
            'mood' => fake()->randomElement(['Teduh', 'Bersyukur', 'Terinspirasi', 'Lelah']),
            'topic' => fake()->randomElement([
                'Ketenangan Ibadah',
                'Harmoni Keluarga',
                'Pengembangan Ilmu',
                'Kepedulian Sosial',
            ]),
            'content' => fake()->paragraphs(2, true),
            'entry_date' => fake()->dateTimeBetween('-2 months', 'now')->format('Y-m-d'),
        ];
    }
}
