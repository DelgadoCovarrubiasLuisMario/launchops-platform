<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Services\DeliveryMetrics;
use Illuminate\Http\JsonResponse;

class DashboardController extends Controller
{
    public function __construct(private readonly DeliveryMetrics $metrics) {}

    public function summary(): JsonResponse
    {
        return response()->json($this->metrics->summary());
    }
}
