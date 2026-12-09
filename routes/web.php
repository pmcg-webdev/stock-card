<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

// AUTH
Route::middleware('guest')->group(function () {
    Route::get('/login',  [AuthController::class, 'index'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->name('login.store');
});

Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth')->name('logout');

// MODULES
Route::middleware(['auth', 'role'])->group(function () {
    Route::get('/', function () {
        return Inertia::render("Welcome", [
            "name" => "World",
            "laravelVersion" => Application::VERSION
        ]);
    })->name('home');

    // Maintenance
    Route::middleware(['auth', 'role:ADMIN'])->group(function () {
        Route::apiResource('users', UserController::class)->withTrashed(['show']);
        
        Route::patch('/users/{user}/restore', [UserController::class, 'restore'])
            ->withTrashed()
            ->name('users.restore');
    });
});