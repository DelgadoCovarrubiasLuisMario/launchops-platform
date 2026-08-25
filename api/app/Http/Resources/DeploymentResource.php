<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\Deployment
 */
class DeploymentResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'application' => $this->whenLoaded('application', fn () => $this->application->name),
            'environment' => $this->environment,
            'version' => $this->version,
            'status' => $this->status,
            'triggered_by' => $this->whenLoaded('triggeredBy', fn () => $this->triggeredBy->name),
            'duration_seconds' => $this->duration_seconds,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
