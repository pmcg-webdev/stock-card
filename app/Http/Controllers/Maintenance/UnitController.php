<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreUnitRequest;
use App\Http\Requests\Maintenance\UpdateUnitRequest;
use App\Models\Unit;
use App\Services\AuditLogger;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;
use Inertia\Response;

class UnitController
{
    /**
     * Display a listing of the resource.
     */
    public function index(): Response
    {
        $units = Unit::withTrashed()
            ->select(['id', 'name', 'code', 'deleted_at'])
            ->orderBy('name')
            ->paginate(10)
            ->withQueryString();

        $units->getCollection()->makeVisible('code');

        // dd($units->toArray());

        return Inertia::render("Maintenance/Units", [
            "units" => $units,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUnitRequest $request, AuditLogger $logger): RedirectResponse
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

        return back()->with('success', "Unit {$unit->name} created.");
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
    public function update(UpdateUnitRequest $request, Unit $unit, AuditLogger $logger): RedirectResponse
    {
        DB::transaction(function () use ($request, $unit, $logger) {
            $unit->fill($request->validated());

            if (! $unit->isDirty()) {
                return;
            }

            // if ($unit->isDirty('name') && $unit->products()->withTrashed()->exists()) {
            //     throw ValidationException::withMessages([
            //         'name' => 'Cannot rename a unit that is referenced by products.',
            //     ]);
            // }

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

        return back()->with('success', "Unit {$unit->name} updated.");
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, Unit $unit, AuditLogger $logger): RedirectResponse
    {
        $unit = DB::transaction(function () use ($request, $unit, $logger) {
            if ($unit->products()->withTrashed()->exists()) {
                throw ValidationException::withMessages([
                    'operation' => 'You cannot archive a unit that is referenced by products.',
                ]);
            }

            $unit->delete();

            $logger->record(
                $request->user(),
                AuditAction::UnitRemoved,
                "Retired unit {$unit->name}.",
                'units',
                $unit->id,
            );

            return $unit;
        });

        return back()->with('success', "Unit {$unit->name} archived.");
    }

    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, Unit $unit, AuditLogger $logger): RedirectResponse
    {
        if (! $unit->trashed()) {
            throw ValidationException::withMessages([
                'operation' => 'This unit is not archived.',
            ]);
        }

        $unit = DB::transaction(function () use ($request, $unit, $logger) {
            $unit->restore();

            $logger->record(
                $request->user(),
                AuditAction::UnitRestored,
                "Restored unit {$unit->name}.",
                'units',
                $unit->id,
            );

            return $unit;
        });

        return back()->with('success', "Unit {$unit->name} restored.");
    }
}
