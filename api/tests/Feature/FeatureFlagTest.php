<?php

namespace Tests\Feature;

use App\Models\FeatureFlag;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class FeatureFlagTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_toggle_a_flag_and_the_change_is_audited(): void
    {
        $flag = FeatureFlag::factory()->create(['enabled' => false, 'key' => 'checkout_v2']);
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->patchJson("/api/feature-flags/{$flag->id}", ['enabled' => true, 'rollout_percentage' => 50])
            ->assertOk()
            ->assertJsonPath('data.enabled', true)
            ->assertJsonPath('data.rollout_percentage', 50);

        $this->assertDatabaseHas('audit_logs', [
            'action' => 'feature_flag.updated',
            'target' => 'checkout_v2',
        ]);
    }

    public function test_viewer_cannot_toggle_a_flag(): void
    {
        $flag = FeatureFlag::factory()->create(['enabled' => false]);
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_VIEWER]));

        $this->patchJson("/api/feature-flags/{$flag->id}", ['enabled' => true])->assertForbidden();

        $this->assertDatabaseHas('feature_flags', ['id' => $flag->id, 'enabled' => false]);
    }

    public function test_rollout_percentage_is_validated(): void
    {
        $flag = FeatureFlag::factory()->create();
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->patchJson("/api/feature-flags/{$flag->id}", ['enabled' => true, 'rollout_percentage' => 140])
            ->assertStatus(422)
            ->assertJsonValidationErrors('rollout_percentage');
    }
}
