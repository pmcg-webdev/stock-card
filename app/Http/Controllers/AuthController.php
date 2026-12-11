<?php

namespace App\Http\Controllers;

use App\Enums\AuditAction;
use App\Models\User;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\RateLimiter;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use Inertia\Inertia;

class AuthController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index()
    {
        return Inertia::render('Auth/Login');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(Request $request, AuditLogger $logger)
    {
        $credentials = $request->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string'],
        ]);

        $key = 'login:'
            . Str::lower($credentials['email'])
            . '|' . $request->ip();

        if (RateLimiter::tooManyAttempts($key, 5)) {
            throw ValidationException::withMessages([
                'email' => 'Too many login attempts! Try again in '
                    . RateLimiter::availableIn($key)
                    . ' seconds.',
            ]);
        }

        if (!Auth::attemptWhen(
            $credentials,
            fn (User $user) => $user->isUserEligible()
        )) {
            RateLimiter::hit($key, 60);

            throw ValidationException::withMessages([
                'email' => 'The provided credentials do not match our records.',
            ]);
        }

        RateLimiter::clear($key);
        $request->session()->regenerate();

        // Record Activity Log
        $logger->record(
            $request->user(),
            AuditAction::AuthLogin,
            'Signed in to the system.',
            'users',
            $request->user()->id
        );

        return redirect()->intended(route('home'));
    }

    /**
     * Remove the specified resource from storage.
     */
    public function destroy(Request $request, AuditLogger $logger)
    {
        $user = $request->user();

        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        // Record Activity Log
        $logger->record(
            $user,
            AuditAction::AuthLogout,
            'Signed out to the system.',
            'users',
            $user->id
        );

        return redirect()->route('login');
    }
}
