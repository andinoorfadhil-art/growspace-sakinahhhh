<?php

namespace Database\Factories;

use App\Models\Event;
use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<Event>
 */
class EventFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $title = fake()->sentence(3);

        return [
            'title' => $title,
            'slug' => Str::slug($title).'-'.fake()->unique()->numberBetween(1, 9999),
            'category' => fake()->randomElement(['Kajian', 'Workshop', 'Komunitas', 'Parenting', 'Tahsin', 'Literasi']),
            'event_date' => fake()->dateTimeBetween('+1 month', '+1 year')->format('Y-m-d'),
            'start_time' => fake()->time('H:i'),
            'end_time' => fake()->time('H:i'),
            'location' => fake()->address(),
            'speaker' => fake()->name(),
            'quota' => fake()->numberBetween(20, 100),
            'summary' => fake()->sentence(),
            'description' => fake()->paragraphs(3, true),
            'status' => 'upcoming',
        ];
    }
}
