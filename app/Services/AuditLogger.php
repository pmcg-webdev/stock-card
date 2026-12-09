<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Models\AuditTrail;
use App\Models\User;

class AuditLogger
{
    public function record(
        User $actor,
        AuditAction $action,
        string $description,
        string $entityType,
        ?int $entityId = null,
        ?array $changes = null,
    ): AuditTrail {
        return AuditTrail::create([
            'user_id' => $actor->id,
            'action_type' => $action->value,
            'entity_type' => $entityType,
            'entity_id' => $entityId,
            'description' => $description,
            'changes' => $changes ?: null,
        ]);
    }
}
