<?php

namespace Database\Seeders;

use App\Enums\AuditAction;
use App\Models\Category;
use App\Models\Lot;
use App\Models\Product;
use App\Models\Role;
use App\Models\Serial;
use App\Models\TrackingType;
use App\Models\Unit;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use RuntimeException;

class DemoSeeder extends Seeder
{
    // [code suffix, description, category name, unit name, requires expiry]
    private const LOT_PRODUCTS = [
        ['L001', 'Surgical Gloves', 'SURGERY', 'BOX', true],
        ['L001', 'Surgical Gloves', 'SURGERY', 'PIECE', true],
        ['L001', 'Examination Gloves', 'GENERAL NURSING', 'BOX', true],
        ['L002', 'Sterile Gauze', 'WOUND MANAGEMENT', 'PACK', true],
        ['L002', 'Sterile Gauze', 'WOUND MANAGEMENT', 'BOX', true],
        ['L003', 'IV Cannula 22G', 'IV THERAPY', 'PIECE', true],
        ['L004', 'Syringe 5mL', 'IV THERAPY', 'BOX', true],
        ['L004', 'Syringe 5mL', 'IV THERAPY', 'PIECE', true],
        ['L005', 'Sterile Dressing', 'WOUND MANAGEMENT', 'PACK', true],
        ['L006', 'Suture Kit', 'SURGERY', 'KIT', true],
        ['L007', 'Saline Solution', 'IV THERAPY', 'BOTTLE', true],
        ['L008', 'Oxygen Mask', 'AIRWAY MANAGEMENT', 'PIECE', true],
        ['L009', 'Suction Catheter', 'AIRWAY MANAGEMENT', 'PACK', true],
        ['L010', 'Specimen Collection Kit', 'LABORATORY AND DIAGNOSTIC', 'KIT', true],
        ['L011', 'Sterile Adhesive Tape', 'WOUND MANAGEMENT', 'ROLL', true],
        ['L012', 'Instrument Tray', 'SURGERY', 'PIECE', false],
        ['L013', 'Surgical Instrument Set', 'SURGERY', 'SET', false],
        ['L014', 'Stainless Steel Basin', 'GENERAL NURSING', 'PIECE', false],
        ['L015', 'Reusable Storage Box', 'ANCILLARY', 'BOX', false],
        ['L016', 'Cable Organizer', 'COMPUTER PERIPHERALS', 'PACK', false],
        ['L017', 'Keyboard', 'COMPUTER PERIPHERALS', 'UNIT', false],
        ['L018', 'USB Cable', 'COMPUTER PERIPHERALS', 'PIECE', false],
        ['L019', 'Label Roll', 'PRINTING MATERIALS', 'ROLL', false],
        ['L020', 'Printer Paper', 'PRINTING MATERIALS', 'PACK', false],
        ['L021', 'Reusable Examination Tray', 'PRIMARY CARE', 'PIECE', false],
        ['L022', 'Instrument Rack', 'LABORATORY AND DIAGNOSTIC', 'UNIT', false],
        ['L023', 'Equipment Carrying Bag', 'EQUIPMENT', 'BAG', false],
        ['L024', 'Reusable Face Shield', 'GENERAL NURSING', 'PIECE', false],
        ['L025', 'Bedside Storage Basket', 'FURNITURE AND FIXTURES', 'PIECE', false],
        ['L026', 'Reusable Tubing Organizer', 'ANCILLARY', 'SET', false],
    ];

    // [code suffix, description, category, unit, requires expiry, has grouped lots]
    private const SERIAL_PRODUCTS = [
        ['S001', 'Diagnostic Sensor Cartridge', 'LABORATORY AND DIAGNOSTIC', 'PIECE', true, true],
        ['S002', 'Calibration Cartridge', 'LABORATORY AND DIAGNOSTIC', 'PIECE', true, true],
        ['S003', 'Sterile Probe Kit', 'SURGERY', 'KIT', true, true],
        ['S004', 'Single-use Pressure Sensor', 'CRITICAL CARE', 'PIECE', true, true],
        ['S005', 'Diagnostic Reagent Cartridge', 'LABORATORY AND DIAGNOSTIC', 'PIECE', true, true],
        ['S006', 'Sterile Monitoring Sensor', 'CRITICAL CARE', 'PIECE', true, true],
        ['S007', 'Serialized Test Cassette', 'LABORATORY AND DIAGNOSTIC', 'CASSETTE', true, true],
        ['S008', 'Sterile Endoscopy Kit', 'GASTROENTEROLOGY', 'KIT', true, true],
        ['S009', 'Sterile Infusion Cartridge', 'IV THERAPY', 'PIECE', true, true],
        ['S010', 'Sterile Respiratory Sensor', 'AIRWAY MANAGEMENT', 'PIECE', true, true],
        ['S011', 'Patient Monitor', 'EQUIPMENT', 'UNIT', false, true],
        ['S012', 'Infusion Pump', 'EQUIPMENT', 'UNIT', false, true],
        ['S013', 'Pulse Oximeter', 'CRITICAL CARE', 'UNIT', false, true],
        ['S014', 'Digital Thermometer', 'PRIMARY CARE', 'UNIT', false, true],
        ['S015', 'Portable Suction Machine', 'EQUIPMENT', 'UNIT', false, true],
        ['S016', 'ECG Machine', 'EQUIPMENT', 'UNIT', false, false],
        ['S017', 'Ultrasound Console', 'EQUIPMENT', 'UNIT', false, false],
        ['S018', 'Laboratory Analyzer', 'LABORATORY AND DIAGNOSTIC', 'UNIT', false, false],
        ['S019', 'Barcode Scanner', 'COMPUTER PERIPHERALS', 'UNIT', false, false],
        ['S020', 'Digital Weighing Scale', 'EQUIPMENT', 'UNIT', false, false],
    ];

    // Fixed dates keep reruns deterministic. These are synthetic scenarios only.
    private const EXPIRATIONS = ['2026-06-30', '2027-01-31', '2028-12-31'];

    public function run(AuditLogger $logger): void
    {
        if (!app()->environment('local', 'testing') || config('stockcard.development.seed_demo') !== true) {
            $this->command?->warn('Demo inventory skipped: local/testing and demo flag env. are required.');
            return;
        }

        $email = config('stockcard.admin.email');

        if (blank($email)) {
            $this->command?->warn('Demo inventory skipped: ADMIN_EMAIL is not configured.');
            return;
        }

        $admin = User::where('email', $email)
            ->whereHas('role', fn ($query) => $query->where('code', Role::ADMIN))
            ->first();

        if (! $admin) {
            $this->command?->warn('Demo inventory skipped: configured active administrator not found.');
            return;
        }

        $definitions = array_merge(self::LOT_PRODUCTS, self::SERIAL_PRODUCTS);

        DB::transaction(function () use ($definitions, $admin, $logger) {
            $categories = Category::whereIn('name', array_unique(array_column($definitions, 2)))
                ->pluck('id', 'name');
            $units = Unit::whereIn('name', array_unique(array_column($definitions, 3)))
                ->pluck('id', 'name');
            $tracking = TrackingType::whereIn('code', [TrackingType::LOT, TrackingType::SERIAL])
                ->pluck('id', 'code');

            foreach ($definitions as $definition) {
                if (! $categories->has($definition[2]) || ! $units->has($definition[3])) {
                    throw new RuntimeException("Missing active standardized master data: {$definition[2]} / {$definition[3]}.");
                }
            }

            if (! $tracking->has(TrackingType::LOT) || ! $tracking->has(TrackingType::SERIAL)) {
                throw new RuntimeException('Missing LOT or SERIAL tracking type.');
            }

            foreach (self::LOT_PRODUCTS as [$code, $description, $category, $unit, $expiry]) {
                $product = $this->seedProduct($admin, $logger, $code, $description,
                    $categories[$category], $units[$unit], $tracking[TrackingType::LOT], $expiry);

                if ($product->trashed()) {
                    continue;
                }

                for ($i = 1; $i <= 3; $i++) {
                    $this->seedLot($admin, $logger, $product, $i,
                        $expiry ? self::EXPIRATIONS[$i - 1] : null);
                }
            }

            foreach (self::SERIAL_PRODUCTS as [$code, $description, $category, $unit, $expiry, $grouped]) {
                $product = $this->seedProduct($admin, $logger, $code, $description,
                    $categories[$category], $units[$unit], $tracking[TrackingType::SERIAL], $expiry);

                if ($product->trashed()) {
                    continue;
                }

                $lotA = $grouped ? $this->seedLot($admin, $logger, $product, 1, null) : null;
                $lotB = $grouped ? $this->seedLot($admin, $logger, $product, 2, null) : null;

                for ($i = 1; $i <= 10; $i++) {
                    $lot = $i <= 4 ? $lotA : ($i <= 8 ? $lotB : null);

                    if ($lot?->trashed()) {
                        continue;
                    }

                    $this->seedSerial($admin, $logger, $product, $lot, $i,
                        $expiry ? self::EXPIRATIONS[($i - 1) % 3] : null);
                }
            }
        });

        $this->command?->info('Demo inventory seeding complete. Existing balances were not modified.');
    }

    private function seedProduct(
        User $admin, 
        AuditLogger $logger, 
        string $code, 
        string $description,
        int $categoryId, 
        int $unitId, 
        int $trackingId, 
        bool $expiry,
    ): Product {
        $product = Product::withTrashed()->firstOrCreate([
            'code' => 'DEMO-STK-'.$code,
            'description' => $description,
            'unit_id' => $unitId,
            'tracking_type_id' => $trackingId,
        ], [
            'category_id' => $categoryId,
            'requires_expiry' => $expiry,
        ]);

        if ($product->trashed()) {
            return $product;
        }

        if ((int) $product->category_id !== $categoryId || $product->requires_expiry !== $expiry) {
            throw new RuntimeException("Demo product {$product->id} has conflicting category or expiry configuration.");
        }

        if ($product->wasRecentlyCreated) {
            $logger->record($admin, AuditAction::ProductCreated,
                "Created demo product {$product->code} - {$product->description} through seeding.",
                'products', $product->id);
        }

        return $product;
    }

    private function seedLot(
        User $admin,
        AuditLogger $logger, 
        Product $product, 
        int $number, 
        ?string $expiry,
    ): Lot {
        $lot = Lot::withTrashed()->firstOrCreate([
            'product_id' => $product->id,
            'lot_number' => sprintf('DEMO-LOT-%03d', $number),
        ], [
            'expiration_date' => $expiry,
        ]);

        if ($lot->trashed()) {
            return $lot;
        }

        if ($lot->expiration_date?->format('Y-m-d') !== $expiry) {
            throw new RuntimeException("Demo lot {$lot->id} has a conflicting expiration date.");
        }

        if ($lot->wasRecentlyCreated) {
            $logger->record($admin, AuditAction::LotCreated,
                "Created demo lot {$lot->lot_number} for product {$product->id} through seeding.",
                'lots', $lot->id);
        }

        return $lot;
    }

    private function seedSerial(
        User $admin, 
        AuditLogger $logger, 
        Product $product, 
        ?Lot $lot, 
        int $number, 
        ?string $expiry,
    ): Serial {
        $serial = Serial::withTrashed()->firstOrCreate([
            'product_id' => $product->id,
            'serial_number' => sprintf('DEMO-SN-%03d', $number),
        ], [
            'lot_id' => $lot?->id,
            'expiration_date' => $expiry,
        ]);

        if ($serial->trashed()) {
            return $serial;
        }

        if (($serial->lot_id === null ? null : (int) $serial->lot_id) !== $lot?->id
            || $serial->expiration_date?->format('Y-m-d') !== $expiry) {
            throw new RuntimeException("Demo serial {$serial->id} has conflicting lot or expiration metadata.");
        }

        if ($serial->wasRecentlyCreated) {
            $logger->record($admin, AuditAction::SerialCreated,
                "Created demo serial {$serial->serial_number} for product {$product->id} through seeding.",
                'serials', $serial->id);
        }

        return $serial;
    }
}
