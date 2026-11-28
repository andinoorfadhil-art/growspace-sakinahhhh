<?php

namespace Database\Factories;

use App\Models\Assessment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Assessment>
 */
class AssessmentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'total_score' => fake()->numberBetween(36, 60),
            'dimension_scores' => [
                'ketenangan-ibadah' => fake()->numberBetween(9, 15),
                'harmoni-keluarga' => fake()->numberBetween(9, 15),
                'pengembangan-ilmu' => fake()->numberBetween(9, 15),
                'kepedulian-sosial' => fake()->numberBetween(9, 15),
            ],
            'reflection_note' => fake()->optional()->sentence(),
            'submitted_at' => fake()->dateTimeBetween('-3 months', 'now'),
        ];
    }
}
