<?php

namespace App\Http\Controllers\Maintenance;

use App\Enums\AuditAction;
use App\Http\Requests\Maintenance\StoreUserRequest;
use App\Http\Requests\Maintenance\UpdateUserRequest;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class UserController
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        $users = User::withTrashed()
            ->with('role')
            ->latest('id')
            ->paginate(15);
        
        return Inertia::render("Maintenance/Users", [
            "users" => $users,
        ]);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request, AuditLogger $logger): JsonResponse
    {
        $password = $request->validated('password') ?? config('stockcard.auth.default');

        if (blank($password)) {
            throw ValidationException::withMessages([
                'password' => 'A password is required.',
            ]);
        }

        $user = DB::transaction(function () use ($request, $logger, $password) {
            $user = new User();

            $user->forceFill([
                'name' => $request->validated('name'),
                'email' => $request->validated('email'),
                'password' => $password,
                'role_id' => $request->validated('role_id'),
            ])->save();

            $logger->record(
                $request->user(),
                AuditAction::UserCreated,
                "Created a user account for {$user->name}.",
                'users',
                $user->id,
            );

            return $user;
        });

        return response()->json($user->load('role'), 201);
    }

    /**
     * Display the specified resource.
     */
    public function show(User $user): JsonResponse
    {
        return response()->json($user->load('role'));
    }

    /**
     * Update the specified resource in storage.
     */
    public function update(UpdateUserRequest $request, User $user, AuditLogger $logger)
    {
        $data = $request->safe()->only([
            'name', 'email', 'password', 'role_id',
        ]);

        // Prevent users from changing their own role.
        if (
            $request->user()->is($user)
            && isset($data['role_id'])
            && (int) $data['role_id'] !== (int) $user->role_id
        ) {
            throw ValidationException::withMessages([
                'role_id' => 'You cannot change your own role.',
            ]);
        }

        DB::transaction(function () use ($request, $user, $data, $logger) {
            $user->forceFill($data);

            if ($user->isDirty('email')) {
                $user->email_verified_at = null;
            }

            if (! $user->isDirty()) {
                return;
            }

            // Capture changed fields for Auditing.
            $changes = [];

            foreach (['name', 'email', 'role_id', 'email_verified_at'] as $field) {
                if ($user->isDirty($field)) {
                    $changes[$field] = [
                        'old' => $user->getRawOriginal($field),
                        'new' => $user->getAttributes()[$field],
                    ];
                }
            }

            $description = "Updated the user account of {$user->name}.";

            if ($user->isDirty('password')) {
                $description .= ' Password changed.';
            }

            $user->save();

            $logger->record(
                $request->user(),
                AuditAction::UserUpdated,
                $description,
                'users',
                $user->id,
                $changes,
            );
        });

        return response()->json($user->load('role'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, User $user, AuditLogger $logger)
    {
        if ($request->user()->is($user)) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete your own account.',
            ]);
        }

        DB::transaction(function () use ($request, $user, $logger) {
            $user->delete();

            $logger->record(
                $request->user(),
                AuditAction::UserRetired,
                "Retired the account of {$user->name}.",
                'users',
                $user->id,
            );
        });

        return response()->noContent();
    }


    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(Request $request, User $user, AuditLogger $logger): JsonResponse
    {
        abort_unless(
            $user->trashed(), 409, 'This account is not retired.'
        );

        DB::transaction(function () use ($request, $user, $logger) {
            $user->restore();

            $logger->record(
                $request->user(),
                AuditAction::UserRestored,
                "Restored the account of {$user->name}.",
                'users',
                $user->id,
            );
        });

        return response()->json($user->load('role'));
    }
}
