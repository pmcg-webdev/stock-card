<?php

namespace App\Enums;

enum RoleCode: string
{
    case Admin = 'ADMIN';
    case Supervisor = 'SUPERVISOR';
    case Encoder = 'ENCODER';
    case Viewer = 'VIEWER';

    public function label(): string
    {
        return match ($this) {
            self::Admin => 'Administrator',
            self::Supervisor => 'Supervisor',
            self::Encoder => 'Encoder',
            self::Viewer => 'Viewer',
        };
    }

    
}
