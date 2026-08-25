# LaunchOps Platform

Operations control tower for release engineering teams: deployments, incidents, feature flags and an audit trail.

Built as a two-tier application: a **Laravel 11 REST API** (PHP 8.2, Sanctum, Eloquent) and an **Angular 19 SPA** (TypeScript 5, RxJS).

![Dashboard](docs/screenshots/dashboard.png)

## Stack

| Layer | Technologies |
|-------|--------------|
| Backend | PHP 8.2, Laravel 11, REST APIs, MVC, Eloquent ORM, migrations & seeders, Composer, Laravel Sanctum |
| Frontend | Angular 19, TypeScript 5, RxJS, Reactive Forms, functional guards & interceptors, lazy-loaded routes |
| Database | MySQL (default), SQL Server (production profile), SQLite (zero-config demo) |
| Quality | PHPUnit feature tests, Form Request validation, API Resources, PSR-12, role middleware |

## Features

- **Token authentication** with Laravel Sanctum; the Angular interceptor attaches the bearer token and clears the session on `401`.
- **Role-based access control** (`admin`, `engineer`, `viewer`) enforced server-side by middleware that fails closed, and mirrored in the UI with route guards.
- **Deployments**: paginated listing with status/environment filters and semantic-version validated creation.
- **Incidents**: severity-ordered listing and status transitions (`open` → `mitigated` → `resolved`).
- **Feature flags**: enable/disable with rollout percentage validation.
- **Audit trail**: every write is recorded with actor, action and target; readable by admins only.
- **Delivery metrics**: success rate, MTTR and deployments-by-status computed with grouped SQL queries instead of in-memory collections.

## Screens

Deployments with status filter and role-gated trigger form:

![Deployments](docs/screenshots/deployments.png)

Audit trail (admin only):

![Audit trail](docs/screenshots/audit.png)

## API surface

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/login` | public (throttled 6/min) |
| GET | `/api/auth/me` | authenticated |
| POST | `/api/auth/logout` | authenticated |
| GET | `/api/dashboard/summary` | authenticated |
| GET | `/api/deployments` | authenticated |
| POST | `/api/deployments` | admin, engineer |
| GET | `/api/incidents` | authenticated |
| PATCH | `/api/incidents/{incident}` | admin, engineer |
| GET | `/api/feature-flags` | authenticated |
| PATCH | `/api/feature-flags/{featureFlag}` | admin, engineer |
| GET | `/api/audit-logs` | admin |

## Run the API

```bash
cd api
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate --seed
php artisan serve
```

The API listens on `http://localhost:8000`.

`.env.example` ships three database profiles: MySQL (default), SQL Server (`sqlsrv`) and SQLite for a zero-config demo.

## Run the SPA

```bash
cd web
npm install
npm start
```

The console runs on `http://localhost:4200` and expects the API at `http://localhost:8000/api`
(`web/src/environments/environment.ts`).

## Seeded accounts

| Email | Password | Role |
|-------|----------|------|
| admin@launchops.dev | password | admin |
| engineer@launchops.dev | password | engineer |
| viewer@launchops.dev | password | viewer |

## Tests

```bash
cd api
php artisan test
```

Feature tests cover authentication, token issuing, RBAC denials, semantic-version validation, status filtering and
audited flag toggles. They run against an in-memory SQLite database configured in `phpunit.xml`.

## Project layout

```
api/
  app/Http/Controllers/Api    REST controllers (thin)
  app/Http/Requests           Form Request validation
  app/Http/Resources          API Resources (response shaping)
  app/Http/Middleware         EnsureUserHasRole (fail-closed RBAC)
  app/Models                  Eloquent models, scopes and relations
  app/Services                DeliveryMetrics, AuditLogger
  database/migrations         Schema with indexes and foreign keys
  database/seeders            Demo dataset
  tests/Feature               PHPUnit feature tests

web/
  src/app/core/auth           AuthService, interceptor, guards
  src/app/core/api            Typed HTTP services
  src/app/features            Lazy-loaded feature components
```
