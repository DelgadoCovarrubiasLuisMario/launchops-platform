<?php

namespace Database\Factories;

use App\Models\Application;
use App\Models\Deployment;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Deployment>
 */
class DeploymentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'application_id' => Application::factory(),
            'triggered_by_id' => User::factory(),
            'environment' => fake()->randomElement(['staging', 'production', 'qa']),
            'version' => sprintf('v%d.%d.%d', fake()->numberBetween(1, 3), fake()->numberBetween(0, 9), fake()->numberBetween(0, 9)),
            'status' => fake()->randomElement(Deployment::statuses()),
            'duration_seconds' => fake()->numberBetween(60, 900),
        ];
    }
}
