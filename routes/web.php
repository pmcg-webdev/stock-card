<?php

use App\Http\Controllers\AuthController;
use App\Http\Controllers\Maintenance\CategoryController;
use App\Http\Controllers\Maintenance\LotController;
use App\Http\Controllers\Maintenance\ProductController;
use App\Http\Controllers\Maintenance\SerialController;
use App\Http\Controllers\Maintenance\UnitController;
use App\Http\Controllers\Maintenance\UserController;
use App\Http\Controllers\StockController;
use App\Http\Controllers\Transaction\IncomingController;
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
Route::middleware('auth')->group(function (): void {
    // -- Root (Temporary - might be a dashboard placement) --
    Route::get('/', function () {
        return Inertia::render('Welcome', [
            'name' => 'World',
            'laravelVersion' => Application::VERSION,
        ]);
    })->middleware('role')->name('home');


    // Maintenance (Admin Only)
    Route::middleware('role:ADMIN')->group(function (): void {
        // Users
        Route::apiResource('users', UserController::class)->withTrashed(['show']);
        Route::patch('/users/{user}/restore', [UserController::class, 'restore'])->withTrashed()->name('users.restore');
    });

    // Maintenance (Admin/Supervisor)
    Route::middleware('role:SUPERVISOR')->group(function (): void {
        // Categories
        Route::apiResource('categories', CategoryController::class)->withTrashed(['show']);
        Route::patch('/categories/{category}/restore', [CategoryController::class, 'restore'])->withTrashed()->name('categories.restore');

        // Units
        Route::apiResource('units', UnitController::class)->withTrashed(['show']);
        Route::patch('/units/{unit}/restore', [UnitController::class, 'restore'])->withTrashed()->name('units.restore');

        // Products
        Route::resource('products', ProductController::class)->withTrashed(['show']);
        Route::patch('/products/{product}/restore', [ProductController::class, 'restore',])->withTrashed()->name('products.restore');
    });


    // Inventory tracking methods
    Route::middleware('role:ENCODER')->group(function (): void {
        Route::prefix('api/products')->name('api.products.')->group(function (): void {
            Route::get('/search', [StockController::class, 'products'])->name('search');
            Route::get('/{product}/entries', [StockController::class, 'entries'])->name('identifiers');
        });

        // Transactions
        Route::get('/incoming', [IncomingController::class, 'index'])->name('incoming.index');
        Route::post('/incoming', [IncomingController::class, 'store'])->name('incoming.store');
        Route::get('/incoming/products', [ProductController::class, 'search'])->name('incoming.products');

        Route::prefix('products/{product}')->name('products.')->group(function (): void {
            Route::get('/lots', [LotController::class, 'index'])->withTrashed()->name('lots.index');
            Route::get('/serials', [SerialController::class, 'index'])->withTrashed()->name('serials.index');
        });

        Route::get('/lots/{lot}', [LotController::class, 'show'])->withTrashed()->name('lots.show');
        Route::get('/serials/{serial}', [SerialController::class, 'show'])->withTrashed()->name('serials.show');
    });
});