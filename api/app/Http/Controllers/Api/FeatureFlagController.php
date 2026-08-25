<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateFeatureFlagRequest;
use App\Http\Resources\FeatureFlagResource;
use App\Models\FeatureFlag;
use App\Services\AuditLogger;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class FeatureFlagController extends Controller
{
    public function __construct(private readonly AuditLogger $auditLogger) {}

    public function index(): AnonymousResourceCollection
    {
        return FeatureFlagResource::collection(
            FeatureFlag::query()->orderBy('name')->get()
        );
    }

    public function update(UpdateFeatureFlagRequest $request, FeatureFlag $featureFlag): FeatureFlagResource
    {
        $featureFlag->update($request->validated());

        $this->auditLogger->record($request->user(), 'feature_flag.updated', $featureFlag->key, [
            'enabled' => $featureFlag->enabled,
            'rollout_percentage' => $featureFlag->rollout_percentage,
        ]);

        return new FeatureFlagResource($featureFlag);
    }
}
