<?php

namespace App\Http\Controllers\Transaction;

use App\Http\Controllers\Controller;
use App\Http\Requests\Transaction\StoreIncomingRequest;
use App\Services\IncomingStockService;
use Illuminate\Http\RedirectResponse;
use Illuminate\Http\Request;
use Inertia\Inertia;

class IncomingController extends Controller
{
    /**
     * Display a listing of the resource.
     */
    public function index(Request $request)
    {
        return Inertia::render('Transaction/Incoming');
    }

    /**
     * Store a newly created resource in storage.
     */
    public function store(StoreIncomingRequest $request, IncomingStockService $service): RedirectResponse
    {
        $transaction = $service->post($request->validated(), $request->user());

        return to_route('incoming.index')->with('success', "Incoming stock posted as #{$transaction->id}.");
    }
}
