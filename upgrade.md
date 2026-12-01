# UPGRADE_PLAN.md — Stylish Case BD UICS Stabilization Plan
> Based on the full codebase audit (2026-08-13). Goal: stop the
> "fix one thing, break another" pattern by fixing root causes first,
> then cleaning up, then finishing incomplete features.

Work through this **in order**. Do not skip ahead to Phase C/D features
until Phase A and B are done and verified — most of the instability traces
back to just 5 root causes, and fixing feature bugs on top of an unstable
foundation is why fixes keep un-doing each other.

---

## Phase A — Stop the bleeding (do these first, today)

### A1. Lock down `/setup-images`
**Why first:** this route can force-run migrations with zero auth, which
means your schema can silently drift at any moment — undermining every
other fix you make.

```
Antigravity prompt:
Remove the unauthenticated GET /setup-images route from routes/api.php 
that runs `php artisan migrate --force` and `storage:link`. Replace it 
with a proper Artisan command (`php artisan app:setup-images`) that must 
be run manually from the server CLI, protected by requiring a confirmation 
flag. Do not expose any route that can trigger migrations over HTTP without 
authentication and without the user being users.manage-permission'd AND 
a dedicated CSRF-protected confirmation step. Show me the diff before 
applying.
```

### A2. Confirm and reconcile migration state on every environment
**Why:** this is your `discount_price` bug's actual root cause — not the
column, but not knowing which environments have which migrations run.

```
Antigravity prompt:
Run `php artisan migrate:status` on [local / staging / production — specify 
which you have CLI access to] and show me the full output. Do not run 
`migrate` yet — just report status. I need to see which of the 23 
migrations have and have not run on each environment.
```

Once you have that output, paste it back to me — I'll tell you exactly
which environment is out of sync and the safe order to bring it current.

### A3. Fix the admin/customer token collision
**Why:** this is the most likely cause of your day-to-day "unrelated thing
broke" experience.

```
Antigravity prompt:
In lib/hooks/useAuth.ts and lib/api/client.ts, the admin panel and 
customer storefront currently share the same localStorage keys 
("uics_token" and "uics_user") for authentication. Split these into 
two fully separate, independent auth contexts:

- Admin: localStorage keys "uics_admin_token" / "uics_admin_user", 
  used only under app/(admin)/*
- Customer: localStorage keys "uics_customer_token" / "uics_customer_user", 
  used only under app/(storefront)/*

Create two separate auth hooks (useAdminAuth, useCustomerAuth) and two 
separate axios instances (or two separate request interceptors) so an 
admin login can never overwrite a customer session or vice versa, even 
in the same browser. Update every component currently calling the shared 
useAuth() to use the correct one for its context. Show me every file 
changed.
```

---

## Phase B — Fix the structural coupling (this week)

### B1. Diagnose and fix the real production CSS issue (remove the CRITICAL_CSS hack)
**Why:** the hand-rolled CSS string is a symptom, not a fix — it will keep
causing "this looks fine locally but broken live" bugs on every new page
until the actual cause is found.

```
Antigravity prompt:
app/layout.tsx contains a 370-line hardcoded CRITICAL_CSS string injected 
as an inline <style> tag, apparently working around Tailwind's compiled 
CSS not loading correctly in production. Before removing it:

1. Show me how the frontend is currently deployed (static export? Node 
   server? which host?) and how /_next/static assets are being served 
   in that setup.
2. Identify why the compiled Tailwind CSS file isn't reliably loading in 
   production (common causes: wrong `assetPrefix`/`basePath` config, 
   static export not deployed with the `_next` folder intact, host not 
   serving .css with correct MIME type, or a CDN/caching layer stripping 
   the file).
3. Propose a fix that makes the compiled CSS pipeline work correctly, 
   rather than hardcoding a subset of classes.

Do not remove CRITICAL_CSS until the real cause is confirmed and fixed, 
to avoid the site going unstyled in production.
```

### B2. Reduce the blast radius of `lib/api/client.ts`
```
Antigravity prompt:
lib/api/client.ts is a single Axios instance used by every API call in 
both the admin panel and the storefront, and has been a repeated source 
of app-wide breakage from small changes. Split it into:

- lib/api/adminClient.ts — baseURL, timeout, and auth interceptor using 
  the admin token (from useAdminAuth)
- lib/api/customerClient.ts — same but using the customer token

Keep shared config (baseURL, timeout, error-handling shape) in a small 
shared lib/api/config.ts that both import from, so there's still one 
place to update the API URL, but a bug in the admin interceptor can no 
longer affect storefront requests and vice versa. Update every file in 
lib/api/ to import the correct client for its domain. Show me the full 
list of files changed.
```

### B3. Fix the hardcoded fallback API URL
```
Antigravity prompt:
lib/api/config.ts (or wherever NEXT_PUBLIC_API_URL is read) currently 
falls back to "https://api.yourdomain.com/api/v1" — a domain that doesn't 
exist — if the env var is missing at build time. Change this so a missing 
NEXT_PUBLIC_API_URL causes a clear build-time error instead of silently 
building with a broken fallback URL. Also create frontend/.env.example 
listing NEXT_PUBLIC_API_URL with a placeholder value and a comment 
explaining it's required.
```

### B4. Formally define missing Eloquent relationships
```
Antigravity prompt:
Two model relationship issues to fix:

1. app/Models/ProductCategory.php has no formal relationships defined, 
   but StorefrontController calls ->with('children'). Add an explicit 
   `children()` (hasMany self-referencing on parent_id) and `parent()` 
   (belongsTo self-referencing) relationship.
2. app/Models/Customer.php has no orders() relationship despite Order 
   belonging to Customer. Add `orders()` as hasMany(Order::class).

Show me the diff for both models, and confirm no existing query relies 
on the current implicit/undefined behavior in a way that would break.
```

### B5. Centralize repeated hardcoded values
```
Antigravity prompt:
The following values are currently hardcoded in multiple separate files: 
store name "Habib Panjabi House" (app/layout.tsx, StorefrontController.php, 
contact/page.tsx), WhatsApp number 8801404521721 (client-page.tsx), and 
default new-product stock quantity of 100 (ProductController.php).

The backend already has a `settings` table (group/key/value) per the 
Settings module. Move store name and WhatsApp number into Settings 
(group: "general") if not already there, and have all three frontend/
backend locations read from GET /storefront/config or the settings API 
instead of a hardcoded literal. For the default stock quantity of 100, 
remove the hardcoded default entirely — new products should start at 0 
stock unless explicitly set during creation, since phantom inventory 
causes overselling. Show me every file changed.
```

---

## Phase C — Clean up dead weight (once A and B are stable)

```
Antigravity prompt:
Do the following cleanup, one item at a time, showing me the diff for 
each before moving to the next:

1. Delete the dead /product route stub (app/(storefront)/product/) — 
   confirm it is not linked or imported anywhere first.
2. Delete frontend/app/(admin)/adminportal.zip and add *.zip to .gitignore.
3. zustand is installed but imported nowhere. Either remove it from 
   package.json entirely, or if there's a planned use for it (e.g. moving 
   cart state off localStorage-only Context), tell me the use case before 
   deciding.
4. Add SANCTUM_TOKEN_EXPIRY to backend .env.example with a sensible 
   default (e.g. 43200 minutes / 30 days) and wire it into 
   config/sanctum.php if not already respected.
```

---

## Phase D — Finish incomplete features (only after A–C are done)

These are not bugs, they're unfinished work — safe to schedule normally
rather than treating as urgent fixes.

- **Payment gateways**: `CheckoutController` is hard-locked to `cod` only.
  Implement bKash/Nagad/SSLCommerz adapters per the original
  `RULES.md` adapter pattern (§2) — the `payments` table already supports
  the enum values.
- **Reports tabs**: "Profit & Loss" and "Best Selling" are placeholder
  cards; backend routes already exist (`/reports/production-cost`,
  `/reports/wastage`, `/reports/payroll`) — just need frontend wiring.
- **POS returns UI**: backend `POST /pos/returns` exists with no frontend —
  build the UI.
- **Google OAuth**: backend routes exist with no frontend entry point.
  Either build the "Sign in with Google" button on `/login` and
  `/register`, or remove the unused backend routes — don't leave dead
  auth surface area either way.

---

## Suggested order of operations summary

```
Day 1:  A1 → A2 (report back to me) → A3
Day 2-3: B1 (report back to me) → B2 → B3
Day 4:  B4 → B5
Day 5:  Phase C cleanup
Then:   Phase D features, scheduled normally
```

After each Phase A/B prompt, re-test the specific symptom you were
originally seeing ("fix one section, another breaks") — you should notice
it becoming rarer as A3, B1, and B2 land, since those three are the actual
structural causes.