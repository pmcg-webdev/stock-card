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

    case UnitCreated = 'unit.created';
    case UnitUpdated = 'unit.updated';
    case UnitRemoved = 'unit.removed';
    case UnitRestored = 'unit.restored';

    case ProductCreated = 'product.created';
    case ProductUpdated = 'product.updated';
    case ProductRemoved = 'product.removed';
    case ProductRestored = 'product.restored';

    case LotCreated = 'lot.created';
    case SerialCreated = 'serial.created';

    case IncomingPosted = 'stock.incoming_posted';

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

            self::UnitCreated =>  'Unit Created',
            self::UnitUpdated =>  'Unit Updated',
            self::UnitRemoved =>  'Unit Removed',
            self::UnitRestored => 'Unit Restored',

            self::ProductCreated => 'Product Created',
            self::ProductUpdated => 'Product Updated',
            self::ProductRemoved => 'Product Removed',
            self::ProductRestored => 'Product Restored',

            self::LotCreated => 'Lot Created',
            self::SerialCreated => 'Serial Created',
            self::IncomingPosted => 'Incoming Stock Posted',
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
