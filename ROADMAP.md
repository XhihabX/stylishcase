# ROADMAP.md — Phased Build Plan

Build in this order. Each phase must be fully working (backend + frontend +
tests for critical paths) before moving to the next. Feed one phase at a
time to Antigravity as a task list — don't paste the whole PRD and ask for
everything at once, agentic IDEs perform far better with scoped, sequential
tasks.

## Phase 0 — Foundation
- Laravel project setup, Sanctum, spatie/laravel-permission installed,
  seed permission list from `DATABASE_SCHEMA.md` §1
- Next.js project setup, Tailwind + shadcn/ui, route groups for
  `(storefront)` and `(admin)`
- `users`, `roles`, `permissions`, `locations` tables + seed: 1 Super Admin
  user, 1 default location
- Admin login page + Sanctum auth wired end-to-end
- Sub-admin creation UI (Super Admin creates a user, assigns a role built
  from the permission checklist)
- Empty Dashboard shell page (layout + nav, no widgets yet)
- **Exit criteria:** can log in as Super Admin, create a sub-admin with a
  restricted permission set, log in as that sub-admin, confirm restricted
  nav items are hidden and restricted API calls return 403.

## Phase 1 — Raw Materials Module
- `material_categories`, `materials`, `suppliers`,
  `material_purchase_orders` (+items), `material_stock`,
  `material_stock_movements`, `material_wastage` tables
- Full CRUD UI: categories, materials, suppliers
- Purchase order flow: create → approve → receive (partial + full) →
  confirms stock-in movement
- Manual stock adjustment (with required reason) + wastage logging
- Material list page shows current stock, low-stock badge
- Dashboard: wire up low-stock-materials widget
- **Exit criteria:** can create a material, raise a PO, receive it, and see
  stock reflected correctly with a full movement history.

## Phase 2 — Workers & Production Module
- `departments`, `workers`, `attendance`, `bill_of_materials`,
  `work_orders` (+stages), `piece_rate_logs`, `worker_payroll` tables
- Worker CRUD, department CRUD, attendance marking (daily + bulk)
- Product/variant tables introduced here (minimum needed for BOM to
  reference something — full product catalog UI can wait to Phase 4, but the
  `products`/`product_variants` tables and basic create form come in now)
- BOM builder: attach materials + quantities to a product variant
- Work order flow: create (planned qty) → assign to stages/workers → log
  progress per stage → complete work order, which:
  - deducts raw materials per BOM × quantity produced (creates
    `consumption_out` movements)
  - adds finished goods to `product_stock` (creates `production_in`
    movement)
- Piece-rate logging tied to work order stages
- Payroll generation (pulls attendance + piece-rate logs for the period)
- Dashboard: production snapshot + worker attendance widgets
- **Exit criteria:** completing a work order correctly reduces raw material
  stock and increases finished-goods stock, and a piece-rate worker's payroll
  reflects logged output.

## Phase 3 — Product Catalog & Inventory (full)
- Complete `products`/`product_variants`/`product_images` CRUD, categories,
  barcode field, image upload
- `product_stock_movements`, stock transfer UI (works even with 1 location,
  proves the multi-location path)
- Bulk CSV import/export for catalog
- **Exit criteria:** full product catalog manageable independent of
  production (e.g. can also manually stock-in a product without a work
  order, for initial data seeding).

## Phase 4 — E-commerce Storefront
- Public storefront: home, category, PLP/PDP, cart, checkout
- Customer auth: email/password + **Google Sign-In**
- `orders`, `order_items`, `order_status_history`, `customer_addresses`
  tables
- Checkout creates an order (channel=online), deducts stock on confirmed
  payment (not on cart add)
- Payment gateway integration: implement **COD first** (simplest, unblocks
  end-to-end testing), then bKash, Nagad, SSLCommerz via the adapter pattern
- Order confirmation email
- **Exit criteria:** a customer can browse, sign in with Google, check out
  with COD, and the order appears correctly in the admin order list with
  stock deducted.

## Phase 5 — Marketing, SEO & Tracking Integrations
- Settings tabs: Marketing & Analytics, Auth (Google OAuth config UI),
  SEO
- Facebook Pixel + GA4 + GTM injected conditionally from Settings values,
  firing standard e-commerce events (ViewContent, AddToCart,
  InitiateCheckout, Purchase)
- Sitemap.xml, robots.txt, meta tags per product/category
- **Exit criteria:** changing a Pixel/GA4 ID in Settings immediately changes
  what fires on the storefront, no redeploy needed.

## Phase 6 — Courier Integration & Shipment Tracking
- `shipments` table, courier adapter interface, implement **manual courier**
  first (unblocks order fulfillment immediately), then Pathao, Steadfast,
  RedX as real adapters
- Admin: create shipment from an order, view tracking status
- Courier webhook endpoint(s) to receive status updates
- **Exit criteria:** an order can be handed to a real (or sandbox) courier
  API and its status updates flow back into the order timeline.

## Phase 7 — Physical Shop / POS
- `cash_register_sessions` table, POS terminal UI (Next.js, scanner-friendly)
- Sale flow deducts from the same `product_stock` as e-commerce
- Register open/close with cash counting
- Returns/exchanges at POS
- **Exit criteria:** a POS sale and an online sale of the same variant both
  correctly reduce the same shared stock count.

## Phase 8 — Orders Unification, Customers, Finance, Reports
- Unified order list (channel filter), manual/phone order creation, bulk
  actions
- Customer module: profile, order history, lifetime value
- Finance: expenses, supplier payments, payroll payments
- Reports module: inventory valuation, sales, production cost, wastage,
  payroll register — CSV/PDF export
- Full Dashboard: all widgets wired to real data
- **Exit criteria:** Dashboard tells a true, real-time story of the business
  with no mock data anywhere.

## Phase 9 — Hardening & Polish
- Reviews & wishlists, coupons
- Feature test coverage for critical financial/stock paths (per `RULES.md`)
- Rate limiting on auth/checkout, encrypted settings audit, activity log UI
- Performance pass: N+1 query audit, list endpoint indexes
- Deployment setup (staging + production environments, queue workers for
  webhooks/emails/SMS)

---
### Notes for vibecoding with Antigravity
- Paste one phase (plus the relevant sections of `RULES.md` and
  `DATABASE_SCHEMA.md`) as the task, not the whole doc set at once.
- Ask the agent to generate migrations first, review the schema output
  against `DATABASE_SCHEMA.md` before letting it proceed to
  controllers/frontend — catching a schema mistake early is far cheaper.
- Re-run/point the agent back at `RULES.md` if you notice it drifting (e.g.
  editing stock quantities directly instead of writing movement rows).
