<?php

namespace App\Services;

use App\Enums\AuditAction;
use App\Models\Lot;
use App\Models\Product;
use App\Models\StockBalance;
use App\Models\StockMovement;
use App\Models\StockTransaction;
use App\Models\TrackingType;
use App\Models\User;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;

class IncomingStockService
{
    /**
     * Create a new class instance.
     */
    public function __construct(
        private AuditLogger $audit,
        private LotSerialService $entryService,
        private StockPostingService $postingService,
    ) {
        //
    }

    public function post(array $data, User $actor): StockTransaction
    {
        $data = $this->normalize($data);

        return DB::transaction(function () use ($data, $actor) {
            $product = Product::withTrashed()
                ->whereKey($data['product_id'])
                ->lockForUpdate()
                ->firstOrFail();

            $existing = StockTransaction::query()
                ->where('posting_key', $data['posting_key'])
                ->lockForUpdate()
                ->first();

            if ($existing) {
                $this->ensureMatchingRetry($existing, $product, $data, $actor);
                return $existing;
            }

            $this->validateProduct($product);
            $entries = $this->resolveEntries($product, $data['entries'], $actor);

            $transaction = StockTransaction::create([
                'entry_type' => 'IN',
                'entry_purpose' => 'NORMAL',
                'reference' => $data['reference'],
                'remarks' => $data['remarks'],
                'actor_id' => $actor->id,
                'transaction_at' => $data['transaction_at'],
                'posted_at' => now(),
                'posting_key' => $data['posting_key'],
            ]);

            $postedEntries = [];
            foreach ($entries as $entry) {
                $balance = $entry['balance'];
                $quantity = $entry['quantity'];

                $this->postingService->recordIncomingMovement($transaction, $balance, $entry['quantity']);
                
                $postedEntries[] = [
                    'balance_id' => $balance->id,
                    'lot_id' => $balance->lot_id,
                    'serial_id' => $balance->serial_id,
                    'quantity' => $quantity,
                ];
            }

            $this->audit->record(
                $actor,
                AuditAction::IncomingPosted,
                "Posted incoming stock for product {$product->code}.",
                'stock_transactions',
                $transaction->id,
                ['product_id' => $product->id, 'entries' => $postedEntries],
            );

            return $transaction;
        });
    }

    private function normalize(array $data): array
    {
        $data['entries'] = array_map(
            fn (array $entry): array => [
                'lot_number' => trim($entry['lot_number'] ?? ''),
                'serial_number' => trim($entry['serial_number'] ?? ''),
                'expiry_date' => ($entry['expiry_date'] ?? null) ?: null,
                'quantity' => (int) $entry['quantity'],
            ],
            $data['entries'],
        );

        foreach (['reference', 'remarks'] as $field) {
            $text = trim($data[$field] ?? '');
            $data[$field] = $text === '' ? null : $text;
        }

        return $data;
    }

    private function ensureMatchingRetry(
        StockTransaction $transaction,
        Product $product,
        array $data,
        User $actor,
    ): void {
        $isNormalReq = $transaction->entry_type === 'IN' && $transaction->entry_purpose === 'NORMAL';
        $isSameActor = (int) $transaction->actor_id === (int) $actor->id;
        $isSameDate  = $transaction->transaction_at->format('Y-m-d') === $data['transaction_at'];
        $isSameRef   = $transaction->reference === $data['reference'];
        $isSameMarks = $transaction->remarks === $data['remarks'];
    
        if (
            $isNormalReq
            && $isSameActor
            && $isSameDate
            && $isSameRef
            && $isSameMarks
        ) {
            $movements = $transaction->movements()
                ->with(['balance.lot', 'balance.serial'])
                ->orderBy('id')
                ->get();

            $storedEntries = $movements->map(function (StockMovement $movement): array {
                $balance = $movement->balance;

                return [
                    'lot_number' => $balance?->lot?->lot_number ?? '',
                    'serial_number' => $balance?->serial?->serial_number ?? '',
                    'expiry_date' => $balance?->lot?->expiry_date?->format('Y-m-d'),
                    'quantity' => (int) $movement->quantity,
                ];
            })->all();

            // if has matching entries and products...
            if ($storedEntries === $data['entries']
                && $movements->every(fn (StockMovement $movement) => (int) $movement->balance?->product_id === (int) $product->id)) {
                return;
            }
        }

        throw ValidationException::withMessages([
            'posting_key' => 'This posting key was already used for a different receipt.',
        ]);
    }

    private function validateProduct(Product $product): void
    {
        $product->load(['category', 'unit', 'trackingType']);

        $isInactiveProduct = $product->trashed();
        $hasInactiveCategory = !$product->category || $product->category->trashed();
        $hasInactiveUnit = !$product->unit || $product->unit->trashed();

        if ($isInactiveProduct || $hasInactiveCategory || $hasInactiveUnit) {
            throw ValidationException::withMessages([
                'product_id' => 'Select an active product with an active category and unit.',
            ]);
        }

        $hasSupportedTrackingType = in_array(
            $product->trackingType?->code,
            [TrackingType::LOT, TrackingType::SERIAL],
            true
        );

        if (!$hasSupportedTrackingType) {
            throw ValidationException::withMessages([
                'product_id' => 'Select a LOT or SERIAL tracked product.',
            ]);
        }
    }

    private function resolveEntries(Product $product, array $entries, User $actor): array
    {
        $isSerial = $product->trackingType->code === TrackingType::SERIAL;
        $resolvedEntries  = [];
        $usedIdentifiers = [];

        foreach ($entries as $index => $entry) {
            $field = "entries.{$index}";
            $this->validateEntry($entry, $field, $isSerial);

            $serial = $isSerial
                ? $this->entryService->addSerial(
                    $product,
                    $entry['serial_number'],
                    $actor,
                    $field,
                    reuseExisting: true,
                )
                : null;

            // If has exisitng serial stock
            if ($serial && (int) $serial->balances()->sum('quantity') !== 0) {
                throw ValidationException::withMessages([
                    "{$field}.serial_number" => 'This serial is already in stock. Outbound it before receiving again.',
                ]);
            }

            $lot = $entry['lot_number'] !== ''
                ? $this->entryService->addLot(
                    $product,
                    $entry['lot_number'],
                    $entry['expiry_date'],
                    $actor,
                    $field,
                    reuseExisting: true,
                )
                : null;

            $identifierId = $serial?->id ?? $lot->id;

            // If has duplicate id
            if (isset($usedIdentifiers[$identifierId])) {
                $numberField = $isSerial ? 'serial_number' : 'lot_number';

                throw ValidationException::withMessages([
                    "{$field}.{$numberField}" => 'This identifier is already entered in this request.',
                ]);
            }

            $usedIdentifiers[$identifierId] = true;
            $resolvedEntries [] = [
                'balance' => $this->postingService->resolveBalance($product, $lot, $serial),
                'quantity' => $entry['quantity'],
            ];
        }

        return $resolvedEntries ;
    }

    private function validateEntry(array $entry, string $field, bool $isSerial): void
    {
        $hasSerialNum = $entry['serial_number'] !== '';
        $hasLotNum = $entry['lot_number'] !== '';
        $hasExpiry = $entry['expiry_date'] !== null;
        $hasValidQty = $entry['quantity'] === 1;
    
        if ($isSerial) {
            if (!$hasSerialNum || !$hasValidQty || $hasExpiry) {
                throw ValidationException::withMessages([
                    "{$field}.serial_number" => 'Enter a serial number, requires single quantity and no expiry.',
                ]);
            }
            return;
        }

        if (!$hasLotNum) {
            throw ValidationException::withMessages(["{$field}.lot_number" => 'Enter a lot number.']);
        }

        if ($hasSerialNum) {
            throw ValidationException::withMessages([
                "{$field}.serial_number" => 'LOT product cannot include a serial number.',
            ]);
        }
    }
}
