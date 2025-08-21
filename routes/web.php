<?php

use App\Http\Controllers\Auth\GoogleController;
use Illuminate\Support\Facades\Route;

// Main application route - serve React app
Route::get('/', function () {
    return view('app');
});

// Google OAuth routes
Route::get('/auth/google', [GoogleController::class, 'redirectToGoogle']);
Route::get('/auth/google/callback', [GoogleController::class, 'handleGoogleCallback']);
Route::post('/logout', [GoogleController::class, 'logout']);

// Unsubscribe route (for email links)
Route::get('/unsubscribe', function () {
    return view('app'); // React will handle this route
});

// Catch-all route for React Router (exclude API prefix, support nested paths)
Route::get('/{any?}', function () {
    return view('app');
})->where('any', '^(?!api/).*$');
