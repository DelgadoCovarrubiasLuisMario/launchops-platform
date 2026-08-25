<?php

namespace App\Services;

use App\Models\AuditLog;
use App\Models\User;

class AuditLogger
{
    /**
     * @param  array<string, mixed>  $context
     */
    public function record(?User $actor, string $action, string $target, array $context = []): AuditLog
    {
        return AuditLog::create([
            'user_id' => $actor?->id,
            'action' => $action,
            'target' => $target,
            'context' => $context === [] ? null : $context,
        ]);
    }
}
