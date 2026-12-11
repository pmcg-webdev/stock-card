<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreUnitRequest;
use App\Http\Requests\Maintenance\UpdateUnitRequest;
use App\Models\Unit;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;

class UnitController
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $units = Unit::withTrashed()
            ->orderBy('name')
            ->paginate(15);

        return Inertia::render("Maintenance/Units", [
            "units" => $units,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUnitRequest $request, AuditLogger $logger): JsonResponse
    {
        $unit = DB::transaction(function () use ($request, $logger) {
            $unit = Unit::create($request->validated());

            $logger->record(
                $request->user(),
                AuditAction::UnitCreated,
                "Created unit {$unit->name}.",
                'units',
                $unit->id,
            );

            return $unit;
        });

        return response()->json($unit, 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(Unit $unit)
    {
        return response()->json($unit);
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUnitRequest $request, Unit $unit, AuditLogger $logger): JsonResponse
    {
        DB::transaction(function () use ($request, $unit, $logger) {
            $unit->fill($request->validated());

            if (! $unit->isDirty()) {
                return;
            }

            abort_if(
                $unit->isDirty('name') && $unit->products()->withTrashed()->exists(),
                409,
                'Cannot rename a unit that is referenced by products.'
            );

            $changes = [];

            foreach ($unit->getDirty() as $field => $value) {
                $changes[$field] = [
                    'old' => $unit->getRawOriginal($field),
                    'new' => $value,
                ];
            }

            $unit->save();

            $logger->record(
                $request->user(),
                AuditAction::UnitUpdated,
                "Updated unit {$unit->name}.",
                'units',
                $unit->id,
                $changes,
            );
        });

        return response()->json($unit);
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Unit $unit, AuditLogger $logger)
    {
        DB::transaction(function () use ($request, $unit, $logger) {
            abort_if(
                $unit->products()->withTrashed()->exists(),
                409,
                'You cannot remove a unit that is referenced by products.'
            );

            $unit->delete();

            $logger->record(
                $request->user(),
                AuditAction::UnitRemoved,
                "Retired unit {$unit->name}.",
                'units',
                $unit->id,
            );
        });

        return response()->noContent();
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, Unit $unit, AuditLogger $logger): JsonResponse 
    {
        abort_unless(
            $unit->trashed(), 409, 'This unit is not retired.'
        );

        DB::transaction(function () use ($request, $unit, $logger) {
            $unit->restore();

            $logger->record(
                $request->user(),
                AuditAction::UnitRestored,
                "Restored unit {$unit->name}.",
                'units',
                $unit->id,
            );
        });

        return response()->json($unit);
    }
}
