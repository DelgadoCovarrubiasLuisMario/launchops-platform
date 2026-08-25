<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Deployment;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class DeploymentTest extends TestCase
{
    use RefreshDatabase;

    public function test_engineer_can_trigger_a_deployment(): void
    {
        $application = Application::factory()->create(['slug' => 'checkout-api']);
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ENGINEER]));

        $response = $this->postJson('/api/deployments', [
            'application' => $application->slug,
            'environment' => 'staging',
            'version' => 'v1.4.2',
        ]);

        $response->assertCreated()
            ->assertJsonPath('data.status', Deployment::STATUS_QUEUED)
            ->assertJsonPath('data.version', 'v1.4.2');

        $this->assertDatabaseHas('deployments', [
            'application_id' => $application->id,
            'version' => 'v1.4.2',
        ]);

        $this->assertDatabaseHas('audit_logs', ['action' => 'deployment.created']);
    }

    public function test_viewer_cannot_trigger_a_deployment(): void
    {
        $application = Application::factory()->create();
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_VIEWER]));

        $this->postJson('/api/deployments', [
            'application' => $application->slug,
            'environment' => 'production',
            'version' => 'v2.0.0',
        ])->assertForbidden();

        $this->assertDatabaseCount('deployments', 0);
    }

    public function test_version_must_be_semantic(): void
    {
        $application = Application::factory()->create();
        Sanctum::actingAs(User::factory()->create(['role' => User::ROLE_ADMIN]));

        $this->postJson('/api/deployments', [
            'application' => $application->slug,
            'environment' => 'staging',
            'version' => 'latest',
        ])->assertStatus(422)->assertJsonValidationErrors('version');
    }

    public function test_deployments_can_be_filtered_by_status(): void
    {
        $application = Application::factory()->create();
        $user = User::factory()->create(['role' => User::ROLE_VIEWER]);

        Deployment::factory()->for($application)->create([
            'triggered_by_id' => $user->id,
            'status' => Deployment::STATUS_FAILED,
        ]);
        Deployment::factory()->for($application)->create([
            'triggered_by_id' => $user->id,
            'status' => Deployment::STATUS_SUCCEEDED,
        ]);

        Sanctum::actingAs($user);

        $this->getJson('/api/deployments?status=failed')
            ->assertOk()
            ->assertJsonCount(1, 'data')
            ->assertJsonPath('data.0.status', Deployment::STATUS_FAILED);
    }
}
