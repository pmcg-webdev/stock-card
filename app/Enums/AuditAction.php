<?php

namespace App\Enums;

enum AuditAction: string
{
    case AuthLogin = 'auth.login';
    case AuthLogout = 'auth.logout';

    case UserCreated = 'user.created';
    case UserUpdated = 'user.updated';
    case UserRetired = 'user.retired';
    case UserRestored = 'user.restored';

    public function label(): string
    {
        return match ($this) {
            self::AuthLogin => 'Account Login',
            self::AuthLogout => 'Account Logout',
            self::UserCreated => 'User Created',
            self::UserUpdated => 'User Updated',
            self::UserRetired => 'User Retired',
            self::UserRestored => 'User Restored',
        };
    }

    public static function labels(): array
    {
        $labels = [];
        
        foreach (self::cases() as $action) {
            $labels[$action->value] = $action->label();
        }

        return $labels;
    }
}
