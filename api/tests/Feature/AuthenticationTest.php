<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Tests\TestCase;

class AuthenticationTest extends TestCase
{
    use RefreshDatabase;

    public function test_user_receives_a_token_with_valid_credentials(): void
    {
        User::factory()->create([
            'email' => 'engineer@launchops.dev',
            'password' => Hash::make('password'),
            'role' => User::ROLE_ENGINEER,
        ]);

        $response = $this->postJson('/api/auth/login', [
            'email' => 'engineer@launchops.dev',
            'password' => 'password',
        ]);

        $response->assertOk()
            ->assertJsonStructure(['token', 'user' => ['id', 'name', 'email', 'role']]);
    }

    public function test_login_fails_with_invalid_credentials(): void
    {
        User::factory()->create([
            'email' => 'engineer@launchops.dev',
            'password' => Hash::make('password'),
        ]);

        $this->postJson('/api/auth/login', [
            'email' => 'engineer@launchops.dev',
            'password' => 'wrong-password',
        ])->assertStatus(422);
    }

    public function test_protected_endpoints_require_authentication(): void
    {
        $this->getJson('/api/dashboard/summary')->assertUnauthorized();
    }
}
