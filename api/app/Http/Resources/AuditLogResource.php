<?php

namespace App\Http\Resources;

use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\JsonResource;

/**
 * @mixin \App\Models\AuditLog
 */
class AuditLogResource extends JsonResource
{
    /**
     * @return array<string, mixed>
     */
    public function toArray(Request $request): array
    {
        return [
            'id' => $this->id,
            'actor' => $this->whenLoaded('user', fn () => $this->user?->name ?? 'system', 'system'),
            'action' => $this->action,
            'target' => $this->target,
            'created_at' => $this->created_at?->toIso8601String(),
        ];
    }
}
