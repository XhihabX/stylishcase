# UICS — Universal Inventory & Commerce System
### Doc set for vibecoding this build with Google Antigravity

## Files in this set

| File | Purpose |
|---|---|
| `PRD.md` | What to build — every module, every feature, non-functional requirements |
| `RULES.md` | How to build it — architecture, coding conventions, patterns the agent must follow |
| `DATABASE_SCHEMA.md` | The full data model — tables, fields, relationships, permission list |
| `API_SPEC.md` | Every REST endpoint, grouped by module, with the permission it requires |
| `ROADMAP.md` | The order to build things in, phase by phase, with exit criteria per phase |

## How to use these with Antigravity

1. **Set up the project first** (Phase 0 in `ROADMAP.md`): create the repo
   structure described in `RULES.md` §1, initialize the Laravel and Next.js
   apps.

2. **Give Antigravity persistent context.** Put `RULES.md` and
   `DATABASE_SCHEMA.md` somewhere the agent treats as standing instructions
   for the whole project (Antigravity supports project-level rules/context
   files — add both there, or reference them explicitly in your first
   message of every session: *"Follow /docs/RULES.md and
   /docs/DATABASE_SCHEMA.md for everything you build in this repo."*).

3. **Work phase by phase**, per `ROADMAP.md`. For each phase, prompt
   Antigravity with something like:

   > Build Phase 1 (Raw Materials Module) from `/docs/ROADMAP.md`, following
   > `/docs/RULES.md` and the schema in `/docs/DATABASE_SCHEMA.md` sections
   > 1 and 3, and the endpoints in `/docs/API_SPEC.md` under "Raw
   > Materials". Reference `/docs/PRD.md` section 6 for the exact feature
   > list. Generate migrations first and show them to me before continuing
   > to models/controllers/frontend.

4. **Review migrations before letting it continue.** This is the single
   highest-leverage checkpoint — a wrong schema early cascades into every
   later phase. Confirm each new table matches `DATABASE_SCHEMA.md` before
   approving the agent to move on to services/controllers/UI.

5. **Check exit criteria** at the end of every phase (listed in
   `ROADMAP.md`) before starting the next one. Don't let the agent jump
   ahead to e-commerce/POS before core inventory (Phases 1-3) is solid —
   everything downstream writes to that stock ledger.

6. **When adding something not covered here**, add it to `PRD.md` first
   (even a one-line addition) so the doc set stays the single source of
   truth, then prompt the agent against the updated doc rather than
   describing the feature fresh in chat each time.

7. **Watch for the two most common agent drift patterns** in a project like
   this and correct them immediately by re-pointing at `RULES.md`:
   - Editing a stock quantity directly instead of writing a movement record
     (`RULES.md` §2, §4)
   - Hardcoding a role check (`role === 'admin'`) instead of a permission
     check (`RULES.md` §2)

## What's already decided (don't re-ask the agent to decide these)

- Stack: Next.js (frontend, storefront + admin) + Laravel API (backend) +
  MySQL
- Single location at launch, schema is multi-location-ready from day one
- RBAC: Super Admin (fixed, full access) + Sub-admins with custom,
  per-module permission sets built from a checklist
- Payments: adapter pattern, COD first, then bKash/Nagad/SSLCommerz
- Couriers: adapter pattern, manual first, then Pathao/Steadfast/RedX
- Customer auth: email/password + Google Sign-In
- Marketing: Facebook Pixel, GA4, GTM — all configurable from Settings, no
  hardcoded IDs anywhere in code
