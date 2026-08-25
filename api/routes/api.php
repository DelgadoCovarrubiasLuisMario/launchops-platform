<?php

use App\Http\Controllers\Api\AuditLogController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\DeploymentController;
use App\Http\Controllers\Api\FeatureFlagController;
use App\Http\Controllers\Api\IncidentController;
use Illuminate\Support\Facades\Route;

Route::post('/auth/login', [AuthController::class, 'login'])
    ->middleware('throttle:6,1')
    ->name('auth.login');

Route::middleware('auth:sanctum')->group(function () {
    Route::get('/auth/me', [AuthController::class, 'me'])->name('auth.me');
    Route::post('/auth/logout', [AuthController::class, 'logout'])->name('auth.logout');

    Route::get('/dashboard/summary', [DashboardController::class, 'summary'])->name('dashboard.summary');

    Route::get('/deployments', [DeploymentController::class, 'index'])->name('deployments.index');
    Route::get('/incidents', [IncidentController::class, 'index'])->name('incidents.index');
    Route::get('/feature-flags', [FeatureFlagController::class, 'index'])->name('feature-flags.index');

    Route::middleware('role:admin,engineer')->group(function () {
        Route::post('/deployments', [DeploymentController::class, 'store'])->name('deployments.store');
        Route::patch('/incidents/{incident}', [IncidentController::class, 'update'])->name('incidents.update');
        Route::patch('/feature-flags/{featureFlag}', [FeatureFlagController::class, 'update'])
            ->name('feature-flags.update');
    });

    Route::middleware('role:admin')->group(function () {
        Route::get('/audit-logs', [AuditLogController::class, 'index'])->name('audit-logs.index');
    });
});
