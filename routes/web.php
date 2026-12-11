<?php

use Illuminate\Foundation\Application;
use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::get('/', function () {
    return Inertia::render("Welcome", [
        "name" => "World",
        "laravelVersion" => Application::VERSION
    ]);
});


Route::get('/unit', function(){
    return Inertia::render("Maintenance/Unit");
});