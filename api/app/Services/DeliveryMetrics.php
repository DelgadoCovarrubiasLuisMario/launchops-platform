<?php

namespace App\Services;

use App\Models\Deployment;
use App\Models\FeatureFlag;
use App\Models\Incident;
use Illuminate\Support\Facades\DB;

class DeliveryMetrics
{
    /**
     * Aggregated delivery health, computed with grouped queries instead of
     * loading collections into memory.
     *
     * @return array<string, mixed>
     */
    public function summary(): array
    {
        $byStatus = $this->deploymentsByStatus();
        $finished = $byStatus[Deployment::STATUS_SUCCEEDED]
            + $byStatus[Deployment::STATUS_FAILED]
            + $byStatus[Deployment::STATUS_ROLLED_BACK];

        return [
            'deployments_today' => Deployment::query()->whereDate('created_at', today())->count(),
            'success_rate' => $finished === 0
                ? 0.0
                : round(($byStatus[Deployment::STATUS_SUCCEEDED] / $finished) * 100, 1),
            'open_incidents' => Incident::query()->where('status', Incident::STATUS_OPEN)->count(),
            'mean_time_to_recovery_minutes' => $this->meanTimeToRecoveryMinutes(),
            'enabled_flags' => FeatureFlag::query()->where('enabled', true)->count(),
            'deployments_by_status' => $byStatus,
        ];
    }

    /**
     * @return array<string, int>
     */
    private function deploymentsByStatus(): array
    {
        $counts = Deployment::query()
            ->select('status', DB::raw('count(*) as total'))
            ->groupBy('status')
            ->pluck('total', 'status')
            ->all();

        $result = [];

        foreach (Deployment::statuses() as $status) {
            $result[$status] = (int) ($counts[$status] ?? 0);
        }

        return $result;
    }

    private function meanTimeToRecoveryMinutes(): int
    {
        $resolved = Incident::query()
            ->whereNotNull('resolved_at')
            ->get(['opened_at', 'resolved_at']);

        if ($resolved->isEmpty()) {
            return 0;
        }

        $totalMinutes = $resolved->sum(
            fn (Incident $incident) => $incident->opened_at->diffInMinutes($incident->resolved_at)
        );

        return (int) round($totalMinutes / $resolved->count());
    }
}
