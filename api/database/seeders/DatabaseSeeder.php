<?php

namespace Database\Seeders;

use App\Models\Application;
use App\Models\AuditLog;
use App\Models\Deployment;
use App\Models\FeatureFlag;
use App\Models\Incident;
use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        $admin = User::query()->create([
            'name' => 'Luis Mario Delgado',
            'email' => 'admin@launchops.dev',
            'password' => Hash::make('password'),
            'role' => User::ROLE_ADMIN,
        ]);

        $engineer = User::query()->create([
            'name' => 'Ana Release Engineer',
            'email' => 'engineer@launchops.dev',
            'password' => Hash::make('password'),
            'role' => User::ROLE_ENGINEER,
        ]);

        $viewer = User::query()->create([
            'name' => 'Carlos Stakeholder',
            'email' => 'viewer@launchops.dev',
            'password' => Hash::make('password'),
            'role' => User::ROLE_VIEWER,
        ]);

        $applications = collect([
            ['name' => 'Checkout API', 'slug' => 'checkout-api', 'team' => 'Payments'],
            ['name' => 'Customer Portal', 'slug' => 'customer-portal', 'team' => 'Growth'],
            ['name' => 'Logistics Sync', 'slug' => 'logistics-sync', 'team' => 'Operations'],
        ])->map(fn (array $attributes) => Application::query()->create($attributes));

        $statuses = [
            Deployment::STATUS_SUCCEEDED,
            Deployment::STATUS_SUCCEEDED,
            Deployment::STATUS_SUCCEEDED,
            Deployment::STATUS_FAILED,
            Deployment::STATUS_RUNNING,
            Deployment::STATUS_ROLLED_BACK,
            Deployment::STATUS_QUEUED,
        ];

        foreach ($applications as $index => $application) {
            foreach ($statuses as $offset => $status) {
                Deployment::query()->create([
                    'application_id' => $application->id,
                    'triggered_by_id' => $offset % 2 === 0 ? $engineer->id : $admin->id,
                    'environment' => $offset % 3 === 0 ? 'production' : 'staging',
                    'version' => sprintf('v1.%d.%d', $index + 1, $offset),
                    'status' => $status,
                    'duration_seconds' => $status === Deployment::STATUS_QUEUED ? null : 120 + ($offset * 35),
                    'created_at' => now()->subHours($offset * 5),
                    'updated_at' => now()->subHours($offset * 5),
                ]);
            }
        }

        Incident::query()->create([
            'application_id' => $applications[0]->id,
            'owner_id' => $engineer->id,
            'title' => 'Elevated 5xx rate on checkout confirmation',
            'severity' => 'sev1',
            'status' => Incident::STATUS_OPEN,
            'opened_at' => now()->subHours(3),
        ]);

        Incident::query()->create([
            'application_id' => $applications[1]->id,
            'owner_id' => $admin->id,
            'title' => 'Slow dashboard queries after release v1.2.4',
            'severity' => 'sev2',
            'status' => Incident::STATUS_MITIGATED,
            'opened_at' => now()->subDay(),
        ]);

        Incident::query()->create([
            'application_id' => $applications[2]->id,
            'owner_id' => $engineer->id,
            'title' => 'Logistics sync retry storm',
            'severity' => 'sev3',
            'status' => Incident::STATUS_RESOLVED,
            'opened_at' => now()->subDays(2),
            'resolved_at' => now()->subDays(2)->addMinutes(48),
        ]);

        $flags = [
            [
                'key' => 'checkout_v2',
                'name' => 'Checkout v2',
                'description' => 'New multi-step checkout flow.',
                'enabled' => true,
                'rollout_percentage' => 35,
            ],
            [
                'key' => 'audit_export',
                'name' => 'Audit export',
                'description' => 'Allow CSV export of the audit trail.',
                'enabled' => false,
                'rollout_percentage' => 0,
            ],
            [
                'key' => 'incident_autoassign',
                'name' => 'Incident auto-assign',
                'description' => 'Assign incidents to the on-call engineer automatically.',
                'enabled' => true,
                'rollout_percentage' => 100,
            ],
        ];

        foreach ($flags as $flag) {
            FeatureFlag::query()->create($flag);
        }

        AuditLog::query()->create([
            'user_id' => $admin->id,
            'action' => 'seed.bootstrap',
            'target' => 'launchops',
            'context' => ['users' => 3, 'applications' => $applications->count()],
        ]);

        AuditLog::query()->create([
            'user_id' => $viewer->id,
            'action' => 'auth.login',
            'target' => $viewer->email,
        ]);
    }
}
