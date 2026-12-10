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

    case CategoryCreated = 'category.created';
    case CategoryUpdated = 'category.updated';
    case CategoryRemoved = 'category.removed';
    case CategoryRestored = 'category.restored';

    public function label(): string
    {
        return match ($this) {
            self::AuthLogin =>  'Account Login',
            self::AuthLogout => 'Account Logout',

            self::UserCreated =>  'User Created',
            self::UserUpdated =>  'User Updated',
            self::UserRetired =>  'User Retired',
            self::UserRestored => 'User Restored',

            self::CategoryCreated =>  'Category Created',
            self::CategoryUpdated =>  'Category Updated',
            self::CategoryRemoved =>  'Category Removed',
            self::CategoryRestored => 'Category Restored',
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
