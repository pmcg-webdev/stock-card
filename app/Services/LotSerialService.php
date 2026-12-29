<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Models\Lot;
use App\Models\Product;
use App\Models\Serial;
use App\Models\User;
use Illuminate\Validation\ValidationException;

class LotSerialService
{
    /**
     * Create a new class instance.
     */
    public function __construct(private AuditLogger $audit)
    {
        //
    }

    public function addLot(
        Product $product,
        string $number,
        ?string $expiryDate,
        User $actor,
        string $field,
        bool $reuseExisting = false,
    ): Lot {
        if ($product->requires_expiry && !$expiryDate) {
            throw ValidationException::withMessages([
                "{$field}.expiry_date" => 'This product requires a lot expiration date.',
            ]);
        }

        $lot = $product->lots()->withTrashed()
            ->where('lot_number', $number)
            ->where('expiry_date', $expiryDate)
            ->lockForUpdate()
            ->first();

        if ($lot) {
            if (!$reuseExisting) {
                throw ValidationException::withMessages([
                    "{$field}.lot_number" => 'This lot number and expiry bucket already exist for the product.',
                ]);
            }
            
            if ($lot->trashed()) {
                throw ValidationException::withMessages([
                    "{$field}.lot_number" => 'This lot bucket is archived. Restore it before receiving stock.',
                ]);
            }

            return $lot;
        }

        $lot = $product->lots()->create([
            'lot_number' => $number,
            'expiry_date' => $expiryDate,
        ]);

        $this->audit->record(
            $actor,
            AuditAction::LotCreated,
            "Created lot {$number} for product {$product->code}.",
            'lots',
            $lot->id,
            ['product_id' => $product->id, 'expiry_date' => $expiryDate],
        );

        return $lot;
    }

    public function addSerial(
        Product $product,
        string $number,
        User $actor,
        string $field,
        bool $reuseExisting = false,
    ): Serial {
        $serial = $product->serials()->withTrashed()
            ->where('serial_number', $number)
            ->lockForUpdate()
            ->first();

        if ($serial) {
            if (!$reuseExisting) {
                throw ValidationException::withMessages([
                    "{$field}.serial_number" => 'This serial already exists for the product.',
                ]);
            }
            
            if ($serial->trashed()) {
                throw ValidationException::withMessages([
                    "{$field}.serial_number" => 'This serial is archived. Restore it before receiving stock.',
                ]);
            }

            return $serial;
        }

        $serial = $product->serials()->create(['serial_number' => $number]);

        $this->audit->record(
            $actor,
            AuditAction::SerialCreated,
            "Created serial {$number} for product {$product->code}.",
            'serials',
            $serial->id,
        );

        return $serial;
    }
}
