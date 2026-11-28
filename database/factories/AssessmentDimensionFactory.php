<?php

namespace Database\Factories;

use App\Models\AssessmentDimension;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AssessmentDimension>
 */
class AssessmentDimensionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'key' => fake()->unique()->slug(2),
            'name' => fake()->words(3, true),
            'description' => fake()->sentence(),
            'icon' => fake()->randomElement(['sparkles', 'heart', 'book-open', 'users']),
            'sort_order' => fake()->numberBetween(0, 10),
        ];
    }
}
