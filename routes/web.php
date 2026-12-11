<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Maintenance\CategoryController;
use App\Http\Controllers\Maintenance\LotController;
use App\Http\Controllers\Maintenance\ProductController;
use App\Http\Controllers\Maintenance\SerialController;
use App\Http\Controllers\Maintenance\UnitController;
use App\Http\Controllers\Maintenance\UserController;
use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

/*
-------------------------------------------------------------
User Authentication
-------------------------------------------------------------
*/
Route::middleware('guest')->group(function () {
    Route::get('/login',  [AuthController::class, 'index'])->name('login');
    Route::post('/login', [AuthController::class, 'store'])->name('login.store');
});

Route::post('/logout', [AuthController::class, 'destroy'])->middleware('auth')->name('logout');


/*
-------------------------------------------------------------
Application Routes
-------------------------------------------------------------
*/
Route::middleware(['auth', 'role'])->group(function () {
    // -- Root (Temporary - might be a dashboard placement) --
    Route::get('/', function () {
        return Inertia::render("Welcome", [
            "name" => "World",
            "laravelVersion" => Application::VERSION
        ]);
    })->name('home');


    // -- Maintenance --
    Route::middleware(['auth', 'role:ADMIN'])->group(function () {
        // User Accounts
        Route::apiResource('users', UserController::class)->withTrashed(['show']);
        
        Route::patch('/users/{user}/restore', [UserController::class, 'restore'])
            ->withTrashed()
            ->name('users.restore');
    });

    Route::middleware(['auth', 'role:ADMIN,SUPERVISOR'])->group(function () {
        // Categories
        Route::apiResource('categories', CategoryController::class)->withTrashed(['show']);

        Route::patch('/categories/{category}/restore', [
            CategoryController::class, 'restore',
        ])->withTrashed()->name('categories.restore');

        // Units
        Route::apiResource('units', UnitController::class)->withTrashed(['show']);

        Route::patch('/units/{unit}/restore', [
            UnitController::class, 'restore',
        ])->withTrashed()->name('units.restore');

        // Products
        Route::apiResource('products', ProductController::class)->withTrashed(['show']);

        Route::patch('/products/{product}/restore', [
            ProductController::class, 'restore'
        ])->withTrashed()->name('products.restore');
    });

    Route::middleware([
        'auth',
        'role:ADMIN,SUPERVISOR,ENCODER',
    ])->group(function () {

        Route::get('/products/{product}/lots',    [LotController::class, 'index'])->withTrashed()->name('products.lots.index');
        Route::get('/products/{product}/serials', [SerialController::class, 'index'])->withTrashed()->name('products.serials.index');

        Route::get('/lots/{lot}',[LotController::class, 'show'])->withTrashed()->name('lots.show');

        Route::get( '/serials/{serial}',[SerialController::class, 'show'])->withTrashed()->name('serials.show');
    });


    // -- Transaction --
});