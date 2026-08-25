# Technical notes

Decisions worth explaining in a code review or interview.

## Backend (Laravel 11)

**Thin controllers.** Controllers only orchestrate: validation lives in Form Requests
(`StoreDeploymentRequest`, `UpdateFeatureFlagRequest`), response shaping lives in API Resources, and business logic
lives in services (`DeliveryMetrics`, `AuditLogger`).

**Fail-closed RBAC.** `EnsureUserHasRole` returns `403` unless the authenticated user's role is explicitly listed. It is
registered as the `role` alias in `bootstrap/app.php` and applied per route group in `routes/api.php`, so a new endpoint
is protected by default rather than accidentally public.

**Metrics without loading collections.** `DeliveryMetrics::deploymentsByStatus()` uses a grouped
`SELECT status, count(*) ... GROUP BY status` and plucks the result, instead of fetching every deployment into memory.

**Lazy loading prevention.** `Model::preventLazyLoading()` is enabled in local environments, so an accidental N+1 throws
during development instead of silently degrading production. Listing endpoints eager-load with `with(['application',
'triggeredBy'])`.

**Indexes that match the queries.** `deployments` has composite indexes on `(status, created_at)` and
`(environment, created_at)` — the exact filters exposed by the API. `incidents` indexes `(status, severity)`.

**Validation beyond "required".** Deployment versions must match semantic versioning (`/^v?\d+\.\d+\.\d+$/`),
environments are constrained with `Rule::in`, application slugs must exist, and rollout percentages are bounded 0–100.

**Auditing writes.** Every mutation goes through `AuditLogger`, which stores actor, action, target and JSON context. The
audit endpoint is admin-only.

**Rate limiting.** The `api` limiter is declared in `AppServiceProvider` (60 req/min per user or IP) and login is
additionally throttled to 6 attempts per minute.

## Frontend (Angular 19)

**Standalone components with lazy routes.** Each feature is loaded via `loadComponent`, so the initial bundle stays
small and every screen ships as its own chunk.

**Functional interceptor.** `authInterceptor` attaches the bearer token, sets `Accept: application/json`, and on a `401`
clears the session and redirects to `/login` — one place to handle expired tokens.

**Functional guards.** `authGuard` protects the shell; `roleGuard('admin')` and `roleGuard('admin', 'engineer')` hide
routes the API would reject anyway. The UI mirrors server rules; it never replaces them.

**RxJS for reload streams.** Filters push into a `BehaviorSubject` and the list is produced with `switchMap`, so a fast
filter change cancels the in-flight request instead of racing it.

**Typed HTTP layer.** `OperationsService` returns typed observables (`Paginated<Deployment>`, `DashboardSummary`), so
template bindings are checked at compile time.

**Reactive forms with validation parity.** The deployment form validates the same semantic-version pattern the API
enforces, giving immediate feedback without trusting the client.

## Database profiles

`.env.example` ships three profiles: MySQL (default for local/staging), SQL Server (`sqlsrv`, production) and SQLite for
a zero-config demo. Tests run against in-memory SQLite via `phpunit.xml`, so the suite needs no database server.

## Verification performed

- `php artisan test` — 11 passing tests (auth, token issuing, RBAC denials, validation, filtering, audited toggles).
- Live API smoke test: `200` on login/dashboard/listings, `403` for viewer writes and admin-only audit, `401` without a
  token, `422` for a non-semantic version.
- Browser run of the SPA: login → dashboard KPIs → deployment filter → incident transitions → flag toggle → audit →
  logout, with no console errors and no failed requests.
