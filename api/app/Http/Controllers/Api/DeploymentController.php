<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\StoreDeploymentRequest;
use App\Http\Resources\DeploymentResource;
use App\Models\Application;
use App\Models\Deployment;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class DeploymentController extends Controller
{
    public function __construct(private readonly AuditLogger $auditLogger) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $deployments = Deployment::query()
            ->with(['application', 'triggeredBy'])
            ->status($request->query('status'))
            ->environment($request->query('environment'))
            ->latest()
            ->paginate(10)
            ->withQueryString();

        return DeploymentResource::collection($deployments);
    }

    public function store(StoreDeploymentRequest $request): DeploymentResource
    {
        $payload = $request->validated();
        $application = Application::query()->where('slug', $payload['application'])->firstOrFail();

        $deployment = Deployment::create([
            'application_id' => $application->id,
            'triggered_by_id' => $request->user()->id,
            'environment' => $payload['environment'],
            'version' => $payload['version'],
            'status' => Deployment::STATUS_QUEUED,
        ]);

        $this->auditLogger->record(
            $request->user(),
            'deployment.created',
            "{$application->slug}@{$payload['version']}",
            ['environment' => $payload['environment']],
        );

        return new DeploymentResource($deployment->load(['application', 'triggeredBy']));
    }
}
