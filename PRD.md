# PRD.md — Universal Inventory & Commerce System (UICS)
### Product Requirements Document

## 1. Vision

A single backend system that runs an entire clothing brand end-to-end: from raw
materials and labour on the production side, to online store and physical shop
on the selling side — with one dashboard giving real-time visibility into the
whole business.

The system must be built to **international inventory-management standards**:
full audit trails, double-entry-style stock movements (nothing changes stock
without a logged movement record), role-based access control, multi-location
readiness, and clean API-first architecture.

## 2. Tech Stack

| Layer | Choice |
|---|---|
| Frontend (storefront + admin) | Next.js (App Router, TypeScript) |
| Backend / API | PHP Laravel (REST API, Sanctum auth) |
| Database | MySQL 8 |
| Auth | Laravel Sanctum (SPA tokens) + Google OAuth (Socialite) |
| RBAC | spatie/laravel-permission |
| File storage | S3-compatible (or local disk in dev) |
| Queue/Jobs | Laravel Queues (Redis driver recommended) for emails, SMS, courier sync |
| Search (optional, Phase 2+) | Laravel Scout + Meilisearch/Algolia |

## 3. Top-Level Structure

```
UICS
├── DASHBOARD                       (cross-cutting KPIs from everything below)
├── PRODUCTION
│   ├── Raw Materials & Suppliers
│   └── Labour / Workers
├── SELLING
│   ├── E-commerce (virtual shop)
│   └── Physical Shop (POS)
├── SHARED
│   ├── Products & Inventory (finished goods — feeds both selling channels)
│   ├── Orders (unified: online + POS)
│   ├── Customers
│   ├── Finance (expenses, supplier payments, payroll)
│   └── Reports
├── SYSTEM
│   ├── Users, Roles & Permissions (Super Admin / Sub-admin)
│   ├── Locations (warehouses/shops — starts with 1, scalable to many)
│   ├── Integrations & Settings
│   └── Activity Log / Audit Trail
```

## 4. User Roles

- **Super Admin** — full, unrestricted access to every module. Only role that
  can create/edit other admins and assign permissions. Cannot be restricted.
- **Sub-admin** — created by Super Admin. Access is assembled from granular
  permissions (see `DATABASE_SCHEMA.md` permission list), e.g. a "Production
  Manager" sub-admin might get `materials.*` + `workers.*` but nothing in
  `finance.*`. A "Store Cashier" sub-admin might get only `pos.sell` +
  `pos.view_own_session`.
- **Worker** (optional login) — workers may or may not have login access;
  attendance/production can be logged on their behalf by a supervisor. If a
  worker account exists, it's scoped to view only their own attendance/pay.
- **Customer** — storefront-only account (email/password or Google Sign-In).

Permissions must be **granular and additive** — never hardcoded role checks in
code. Every permission check goes through the permission system so Super Admin
can build any custom sub-admin role from the UI without a code change.

## 5. Module: Dashboard

Single landing page after login. Content changes based on the logged-in
admin's permissions (a Sub-admin only sees widgets for modules they can
access).

Must show, at a glance:
- Revenue today / this week / this month (online vs POS split)
- Orders: new, processing, shipped, delivered, cancelled/returned counts
- Low-stock alerts: raw materials below reorder level, finished goods below
  reorder level, per location
- Production snapshot: active work orders, units in progress, units completed
  today
- Worker snapshot: present/absent today, pending payroll
- Top-selling products (7/30 day)
- Cash-in-hand per POS register (open sessions)
- Recent activity feed (audit log, latest 20 events)
- Quick alerts: failed payments, courier delivery failures, pending purchase
  order approvals

All widgets must be backed by real API endpoints (no hardcoded/mock data),
date-range filterable, and location-filterable once multi-location is active.

## 6. Module: Raw Materials (Production → Goods)

**Purpose:** track every raw material from purchase to consumption.

Features:
- Material catalog: SKU, name, category, unit of measure (m, kg, pcs, yard,
  roll, etc.), reorder level, standard cost, image, active/inactive
- Material categories (fabric, thread, buttons, zippers, packaging, labels…)
- Supplier directory: name, contact, address, payment terms, linked materials
- Purchase Orders (PO): create PO → supplier → items + quantities + cost →
  approval workflow → mark received (partial receiving supported) → auto
  stock-in on receipt
- Stock ledger per material per location: every increase/decrease is a
  **movement record** (purchase-in, consumption-out, wastage, adjustment,
  transfer) — never a raw quantity edit. Current stock = sum of movements.
- Wastage/damage logging with reason codes
- Stock transfer between locations (once multi-location is enabled)
- Low-stock / reorder-point alerts feeding the dashboard
- Reports: material consumption by product/work order, supplier purchase
  history, wastage report, valuation report (stock on hand × cost)

## 7. Module: Labour / Workers (Production → People)

**Purpose:** manage the people who turn raw material into product, and tie
their output to production and cost.

Features:
- Worker directory: name, phone, photo, department (cutting, sewing, QC,
  finishing, packaging…), designation, wage type (daily / monthly /
  piece-rate), wage rate, join date, status, optional linked login account
- Departments management
- Attendance: daily check-in/out or simple present/absent/half-day/leave
  marking, bulk marking, monthly attendance sheet/export
- Production / Work Orders: plan production of a product (or variant) in a
  quantity, assign to department/workers, track stage progress (cut → sew →
  finish → QC → pack), record quantity completed per stage
- Bill of Materials (BOM): define which raw materials + quantities are
  required per unit of a product/variant — consuming a work order auto-drafts
  the required raw-material stock-out (with confirm step)
- Piece-rate logging: quantity completed × rate = pay, linked to worker +
  work order + stage, for piece-rate workers
- Payroll: generate pay per worker per period (daily/monthly/piece-rate
  combined), bonuses/deductions, mark as paid, payment history
- Reports: production output by worker/department, cost-per-unit (labour +
  material rollup), attendance summary, payroll register

## 8. Module: Products & Inventory (Finished Goods)

Shared master data feeding both selling channels.

Features:
- Product catalog: name, description, category, brand, images (multiple),
  base price, cost price, tax class, status (draft/active/archived), SEO
  fields (meta title/description/slug)
- Variants: size, colour, SKU, barcode (auto-generate/print), price override,
  cost override, weight/dimensions (for shipping calc)
- Stock per variant per location, again via movement ledger (purchase from
  production, sale-out, return-in, adjustment, transfer, damage)
- Stock transfer between locations with approval
- Low-stock alerts and automatic reorder suggestions (based on sales velocity,
  Phase 2+)
- Barcode/QR generation and label printing support
- Bulk import/export (CSV) for catalog and stock

## 9. Module: E-commerce (Selling → Virtual Shop)

Customer-facing Next.js storefront + admin-managed catalog/marketing.

Storefront features:
- Home, category, product listing (filter/sort/search), product detail
  (variant selection, stock-aware — out-of-stock variants disabled)
- Cart, guest checkout + logged-in checkout
- Customer accounts: register/login (email+password **and** Google Sign-In),
  order history, saved addresses, wishlist
- Coupons/discount codes, flash sale/scheduled pricing (Phase 2+)
- Product reviews & ratings (moderated)
- Checkout: shipping address, courier/shipping method selection, payment
  method selection
- Order confirmation + email notification

Payment gateway integration (configurable in Settings, not hardcoded):
- bKash, Nagad, SSLCommerz (covers Visa/Mastercard/Amex + Rocket + more in
  Bangladesh), Cash on Delivery
- Architecture must use an adapter/interface pattern so new gateways (Stripe,
  PayPal for international expansion) can be added without touching core
  order logic

Courier / shipping integration (configurable in Settings):
- Adapter pattern for courier APIs — ship-out creates a consignment via the
  courier's API, pulls tracking status back via webhook or polling
- Target couriers for Bangladesh: **Pathao Courier, Steadfast, RedX, Paperfly**
  — implement as pluggable adapters; admin picks active courier(s) per order
  or per zone
- Manual/offline courier option for couriers without an API (enter tracking
  number manually)

Marketing & tracking integrations (Settings-configurable, no code redeploy
needed to change an ID):
- Facebook Pixel ID (fires PageView, ViewContent, AddToCart, InitiateCheckout,
  Purchase events)
- Google Analytics 4 measurement ID + Google Tag Manager container ID
- (Recommended addition) TikTok Pixel — optional, same pattern, since it's
  now standard for clothing brands
- (Recommended addition) Server-side conversion API support for FB (Conversions
  API) for iOS14+/ad-blocker resilience — Phase 2+

Authentication:
- Google Sign-In (OAuth 2.0 via Laravel Socialite) for customers
- (Recommended addition) Facebook Login as a second social option — common
  for clothing brand storefronts, optional toggle in Settings

SEO essentials (recommended addition, standard for an international-grade
store):
- Per-product/category meta title/description, auto sitemap.xml, robots.txt,
  canonical URLs, Open Graph tags (also needed for Pixel/social sharing to
  work properly)

## 10. Module: Physical Shop / POS (Selling → Physical Shop)

- POS terminal interface (Next.js, works on tablet/desktop, barcode-scanner
  friendly)
- Search/scan product → add to sale → apply discount → select payment
  method(s) (cash, card, mobile banking) → checkout → print/email receipt
- Cash register sessions: open with opening float, log cash in/out, close with
  counted amount vs expected amount (over/short report)
- POS sales deduct from the **same** finished-goods stock ledger as
  e-commerce (shared inventory, not a separate pool) — critical for accuracy
- Returns/exchanges at POS
- Offline-resilience note (Phase 2+): queue sales locally if connection drops,
  sync when back online

## 11. Module: Orders (Unified)

- Single order list across both channels (filter by channel: online/POS)
- Order detail: items, customer, payment status, fulfillment status, courier
  tracking, internal notes, status history/timeline
- Status workflow: pending → confirmed → processing → packed → shipped →
  delivered → (or) cancelled/returned/refunded
- Manual order creation (admin can place an order on behalf of a customer,
  e.g. phone orders — common for BD clothing brands)
- Bulk actions: bulk status update, bulk courier consignment creation, bulk
  invoice/label printing

## 12. Module: Customers

- Customer list, profile, order history, lifetime value, addresses
- Merge guest orders into an account by matching phone/email (optional)
- Customer segmentation tags (Phase 2+, useful for marketing)

## 13. Module: Finance

- Expense tracking (categories, location, date, notes, receipts upload)
- Supplier payment tracking (linked to Purchase Orders, partial payments)
- Payroll payments (linked to Worker Payroll)
- Simple P&L view: revenue − COGS (material+labour rollup) − expenses
  (Phase 2+, this is the most complex report, plan for it but don't block MVP
  on it)

## 14. Module: Reports

- Inventory valuation (raw material + finished goods)
- Sales report (by channel, by product, by location, by date range)
- Production/cost-per-unit report
- Wastage report
- Payroll register
- All reports exportable to CSV/PDF

## 15. Module: System — Users, Roles & Permissions

- Super Admin account (seeded at install, cannot be deleted, cannot be
  permission-limited)
- Sub-admin creation UI: pick permissions from a grouped checklist (grouped by
  module, matches the permission list in `DATABASE_SCHEMA.md`)
- Sub-admin can be deactivated/reactivated without deleting (preserve audit
  history)
- Every sensitive action (stock adjustment, price change, permission change,
  refund, payroll payment) is written to the **activity log** with actor,
  before/after values, timestamp, IP

## 16. Module: System — Locations

- Location record: name, type (warehouse / shop / both), address, active flag,
  is_default
- System ships with exactly one seeded location; every stock/order table is
  already location-aware from day one so adding a second location later
  requires **zero schema migration**, only UI/data entry
- Stock transfer workflow between locations (built, just unused until a
  second location exists)

## 17. Module: System — Integrations & Settings

Central settings area, grouped into tabs:
- **General**: brand name, logo, currency, timezone, tax rate
- **Payment Gateways**: enable/configure bKash, Nagad, SSLCommerz, COD (each
  with its own credential fields, sandbox/live toggle)
- **Courier / Shipping**: enable/configure Pathao, Steadfast, RedX, Paperfly,
  manual courier; default courier per zone (optional)
- **Marketing & Analytics**: Facebook Pixel ID, Google Analytics 4 ID, Google
  Tag Manager ID, TikTok Pixel ID
- **Authentication**: Google OAuth client ID/secret, Facebook OAuth
  client ID/secret (toggle each on/off)
- **Notifications**: SMTP settings (order emails), SMS gateway settings
  (order/delivery SMS — common BD providers e.g. SSL Wireless, Alpha SMS —
  implement as adapter pattern like payments/couriers)
- **SEO**: default meta title/description template, sitemap toggle
- **API Keys / Webhooks** (Phase 2+): for future third-party integrations

All integration credentials are stored encrypted in DB (not .env) so Super
Admin can change them from the UI without a deploy.

## 18. Non-Functional Requirements

- **Audit-first**: no destructive updates to stock/price/money without a
  logged trail
- **API-first**: Laravel backend is a pure REST API; Next.js frontend (both
  storefront and admin) consumes it — enables future mobile app reuse
- **RBAC everywhere**: every API endpoint checks a permission, not a role name
- **Multi-location-ready schema** even though only 1 location is used at
  launch
- **Idempotent stock movements**: e.g. webhook retries from courier/payment
  gateway must not double-count
- **Data validation**: server-side validation on every write endpoint
  (Laravel FormRequests)
- **Performance**: paginated list endpoints, indexed foreign keys, N+1 query
  prevention
- **Security**: HTTPS only, Sanctum token auth, rate limiting on
  auth/checkout endpoints, encrypted integration secrets, RBAC-checked file
  uploads
- **Internationalization-ready**: currency/timezone stored per install;
  string tables not hardcoded (Phase 2+ can add multi-language)

## 19. Explicit Out-of-Scope (for now)

- Multi-brand/multi-tenant SaaS (single-brand system)
- Native mobile apps (responsive web only for v1)
- Multi-currency checkout (single store currency for v1; schema allows
  extension)
- Full double-entry accounting (Finance module is operational tracking, not a
  GL/ledger system)

These are noted so Antigravity doesn't over-build them prematurely — see
`ROADMAP.md`.
