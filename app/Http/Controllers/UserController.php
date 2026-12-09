<?php

namespace App\Http\Controllers;

use App\Http\Requests\StoreUserRequest;
use App\Http\Requests\UpdateUserRequest;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Http\JsonResponse;
use Illuminate\Validation\ValidationException;

class UserController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(): JsonResponse
    {
        $users = User::withTrashed()
            ->with('role')
            ->latest('id')
            ->paginate(15);

        return response()->json($users);
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreUserRequest $request): JsonResponse
    {
        $password = $request->validated('password') ?? config('stockcard.auth.default');

        if (blank($password)) {
            throw ValidationException::withMessages([
                'password' => 'A password is required.',
            ]);
        }

        $user = new User();

        $user->forceFill([
            'name' => $request->validated('name'),
            'email' => $request->validated('email'),
            'password' => $password,
            'role_id' => $request->validated('role_id'),
        ])->save();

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
    public function update(UpdateUserRequest $request, User $user)
    {
        $data = $request->safe()->only([
            'name', 'email', 'password', 'role_id',
        ]);

        // Prevent users from changing their own role.
        if (
            $request->user()->is($user)
            && (int) $data['role_id'] !== (int) $user->role_id
        ) {
            throw ValidationException::withMessages([
                'role_id' => 'You cannot change your own role.',
            ]);
        }

        $user->forceFill($data);

        if ($user->isDirty('email')) {
            $user->email_verified_at = null;
        }
        
        $user->save();

        return response()->json($user->load('role'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, User $user)
    {
        if ($request->user()->is($user)) {
            throw ValidationException::withMessages([
                'user' => 'You cannot delete your own account.',
            ]);
        }

        $user->delete();

        return response()->noContent();
    }


    /*
    ----------------------------------------------
    Helper Methods
    ----------------------------------------------
    */
    public function restore(User $user): JsonResponse
    {
        abort_unless(
            $user->trashed(), 409, 'This account is not retired.'
        );

        $user->restore();

        return response()->json($user->load('role'));
    }
}
