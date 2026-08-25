<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;
use Illuminate\Support\Str;

/**
 * @extends Factory<\App\Models\FeatureFlag>
 */
class FeatureFlagFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $name = fake()->unique()->words(2, true);

        return [
            'key' => Str::snake($name),
            'name' => Str::title($name),
            'description' => fake()->sentence(),
            'enabled' => fake()->boolean(),
            'rollout_percentage' => fake()->numberBetween(0, 100),
        ];
    }
}
