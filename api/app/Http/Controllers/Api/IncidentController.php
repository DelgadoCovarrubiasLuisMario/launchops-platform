<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Http\Requests\UpdateIncidentRequest;
use App\Http\Resources\IncidentResource;
use App\Models\Incident;
use App\Services\AuditLogger;
use Illuminate\Http\Request;
use Illuminate\Http\Resources\Json\AnonymousResourceCollection;

class IncidentController extends Controller
{
    public function __construct(private readonly AuditLogger $auditLogger) {}

    public function index(Request $request): AnonymousResourceCollection
    {
        $incidents = Incident::query()
            ->with(['application', 'owner'])
            ->when($request->query('status'), fn ($query, $status) => $query->where('status', $status))
            ->orderByRaw("CASE severity WHEN 'sev1' THEN 1 WHEN 'sev2' THEN 2 ELSE 3 END")
            ->orderByDesc('opened_at')
            ->get();

        return IncidentResource::collection($incidents);
    }

    public function update(UpdateIncidentRequest $request, Incident $incident): IncidentResource
    {
        $status = $request->validated()['status'];

        $incident->update([
            'status' => $status,
            'resolved_at' => $status === Incident::STATUS_RESOLVED ? now() : null,
        ]);

        $this->auditLogger->record($request->user(), 'incident.status_changed', $incident->title, [
            'status' => $status,
        ]);

        return new IncidentResource($incident->load(['application', 'owner']));
    }
}
