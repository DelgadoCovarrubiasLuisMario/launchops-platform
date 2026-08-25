<?php

namespace Database\Factories;

use App\Models\Application;
use App\Models\Incident;
use App\Models\User;
use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends Factory<Incident>
 */
class IncidentFactory extends Factory
{
    /**
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'application_id' => Application::factory(),
            'owner_id' => User::factory(),
            'title' => fake()->sentence(6),
            'severity' => fake()->randomElement(['sev1', 'sev2', 'sev3']),
            'status' => Incident::STATUS_OPEN,
            'opened_at' => now()->subHours(fake()->numberBetween(1, 48)),
            'resolved_at' => null,
        ];
    }
}
