<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\FeatureFlag
 */
class FeatureFlagResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'key' => $this->key,
            'name' => $this->name,
            'description' => $this->description,
            'enabled' => $this->enabled,
            'rollout_percentage' => $this->rollout_percentage,
            'updated_at' => $this->updated_at?->toIso8601String(),
        ];
    }
}
