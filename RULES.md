# RULES.md — Engineering Rules for Building UICS

These are binding rules for whoever (or whatever agent) writes code in this
repo. Read this fully before generating any code. If a request conflicts with
these rules, follow the rules and flag the conflict.

## 1. Repository Structure

Two separate apps, one repo (monorepo) or two repos — prefer monorepo for
easier vibecoding:

```
/backend      → Laravel API (PHP)
/frontend     → Next.js app (storefront + /admin section, TypeScript)
/docs         → PRD.md, RULES.md, DATABASE_SCHEMA.md, API_SPEC.md, ROADMAP.md
```

The Next.js app serves **both** the public storefront (`/`) and the admin
panel (`/admin/*`), sharing the same codebase but with route-group separation
(`app/(storefront)` and `app/(admin)`), separate layouts, and admin routes
protected by middleware that checks the auth session + permissions.

## 2. Backend Rules (Laravel)

- Laravel latest LTS-stable version. PHP 8.2+.
- **API-only**: no Blade views except password-reset/email templates. All
  responses are JSON.
- Auth: **Laravel Sanctum**, SPA token mode. Social login via **Laravel
  Socialite** (Google, optionally Facebook).
- RBAC: **spatie/laravel-permission**. Every route protected by
  `->middleware('permission:materials.view')` style checks — never
  `if ($user->role === 'admin')` string checks in controllers.
- Every list endpoint: paginated (`?page=`, `?per_page=`), filterable, and
  sortable via query params. Never return an unbounded collection.
- Controllers stay thin. Business logic lives in **Service classes**
  (`app/Services/...`). Controllers call services, services call models.
- All input validation via **FormRequest** classes, never inline
  `$request->validate()` in controllers for anything non-trivial.
- **Stock is never edited directly.** Any change to
  `material_stock`/`product_stock` quantity must go through a Service method
  that (a) writes a movement row, (b) recalculates the balance, inside a DB
  transaction. Direct `Model::update(['quantity' => ...])` on stock tables is
  forbidden.
- Money stored as integers in the smallest currency unit (e.g. paisa/poisha)
  OR as `decimal(12,2)` — pick one and be consistent everywhere; recommend
  `decimal(12,2)`.
- Soft deletes (`SoftDeletes` trait) on: products, materials, workers,
  customers, orders. Hard deletes are not allowed on records with financial
  history.
- Every model that represents a business entity gets an
  `activity_log` entry on create/update/delete of sensitive fields, using
  `spatie/laravel-activitylog`.
- Third-party integrations (payment gateways, couriers, SMS) are built behind
  an **interface + adapter pattern**:
  ```
  app/Services/Payments/PaymentGatewayInterface.php
  app/Services/Payments/BkashGateway.php
  app/Services/Payments/NagadGateway.php
  app/Services/Payments/SslcommerzGateway.php
  app/Services/Payments/CodGateway.php

  app/Services/Couriers/CourierInterface.php
  app/Services/Couriers/PathaoCourier.php
  app/Services/Couriers/SteadfastCourier.php
  app/Services/Couriers/RedxCourier.php
  app/Services/Couriers/ManualCourier.php
  ```
  Core order logic depends only on the interface, resolved from Settings at
  runtime (config-driven, not hardcoded `if` chains on gateway name where
  avoidable — use a factory/resolver).
- Integration credentials (API keys/secrets) are stored in a `settings` table,
  **encrypted** using Laravel's `Crypt` facade, editable from the admin UI —
  not only `.env`. `.env` is only for infra-level config (DB creds, app key,
  mail driver fallback).
- Webhooks (payment callbacks, courier status updates) must verify signatures
  where the provider supports it, and must be **idempotent** (check if the
  event was already processed before applying it).
- API responses use a consistent envelope:
  ```json
  { "success": true, "data": {...}, "message": "..." }
  { "success": false, "message": "...", "errors": {...} }
  ```
- Use API versioning from day one: all routes under `/api/v1/...`.
- Write **Feature tests** (Pest or PHPUnit) for: auth flow, permission
  enforcement (a sub-admin without permission gets 403), stock movement
  correctness (stock never goes negative unless explicitly allowed), order
  checkout flow, payment webhook idempotency.

## 3. Frontend Rules (Next.js)

- Next.js App Router, TypeScript strict mode.
- Data fetching/mutation: **TanStack Query (React Query)** for all API calls;
  no ad-hoc `useEffect` + `fetch` for server data.
- Forms: **react-hook-form** + **zod** schema validation, mirroring backend
  validation rules.
- UI components: **shadcn/ui** + Tailwind CSS. Follow the design-token
  approach in the frontend-design conventions — no default unstyled
  browser components in the admin panel.
- State: local/server state via React Query; only use a client store
  (Zustand) for things like cart contents or POS session state that must
  survive across pages without refetch.
- Folder structure:
  ```
  /frontend/app
    /(storefront)/...           public site
    /(admin)/admin/dashboard
    /(admin)/admin/raw-materials
    /(admin)/admin/workers
    /(admin)/admin/products
    /(admin)/admin/ecommerce      (catalog/marketing settings scoped to online channel)
    /(admin)/admin/pos
    /(admin)/admin/orders
    /(admin)/admin/customers
    /(admin)/admin/finance
    /(admin)/admin/reports
    /(admin)/admin/settings
    /(admin)/admin/users-roles
  /frontend/components
  /frontend/lib/api        (typed API client, one function per endpoint)
  /frontend/lib/hooks       (React Query hooks wrapping lib/api)
  /frontend/types           (TypeScript types mirroring backend resources)
  ```
- Every admin page checks the logged-in user's permissions before rendering
  its actions (hide/disable buttons the user can't use) **in addition to**
  the backend enforcing it — frontend checks are UX only, never the source of
  truth.
- Marketing pixel scripts (Facebook Pixel, GA4, GTM) are injected
  conditionally based on Settings values fetched from the API — never
  hardcoded `<script>` tags with a fixed ID.
- Google Sign-In uses the official OAuth redirect flow, backend issues the
  Sanctum token after verifying the Google id_token server-side — the
  frontend never trusts a client-side-only login.

## 4. Database Rules

- MySQL 8, InnoDB, `utf8mb4`.
- Every table: `id` (bigint auto-increment PK), `created_at`, `updated_at`;
  add `deleted_at` where soft deletes apply.
- Foreign keys always defined with `constrained()->cascadeOnDelete()` or
  `restrictOnDelete()` — decide per relationship (e.g. don't cascade-delete
  order items if it would delete financial history; restrict instead).
- Every "current stock" figure must be derivable/verifiable from its
  movement table — treat stock tables as a cached balance, movement tables as
  the source of truth.
- Index every foreign key and every column used in list filtering (status,
  location_id, date columns).
- Migrations are the only way schema changes — no manual DB edits.
- See `DATABASE_SCHEMA.md` for the full table list; do not invent parallel
  tables for the same concept.

## 5. Build Order Discipline

- Follow `ROADMAP.md` phase order. Do not start Phase 3 (e-commerce
  storefront) before Phase 1-2 core inventory/RBAC is working — the whole
  point of this system is that inventory is the backbone everything else
  writes to.
- At the end of each phase, there must be a working, testable slice — not
  just scaffolding.

## 6. General Engineering Hygiene

- Environment config via `.env` (backend) and `.env.local` (frontend); commit
  `.env.example` files, never real secrets.
- Consistent code formatting: Laravel Pint (backend), ESLint + Prettier
  (frontend).
- Meaningful commit messages (`feat:`, `fix:`, `refactor:` conventional
  commits).
- No commented-out dead code left in commits.
- Every new module ships with: migration(s), model, FormRequest(s), Service,
  Controller, routes, Policy/permission entries, and corresponding frontend
  page + API hook — a module is not "done" until the full vertical slice
  works end-to-end.
