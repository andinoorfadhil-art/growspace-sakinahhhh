<?php

namespace Database\Factories;

use App\Models\AssessmentDimension;
use App\Models\AssessmentQuestion;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<AssessmentQuestion>
 */
class AssessmentQuestionFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'dimension_id' => AssessmentDimension::factory(),
            'question' => fake()->sentence(),
            'sort_order' => fake()->numberBetween(0, 5),
        ];
    }
}
