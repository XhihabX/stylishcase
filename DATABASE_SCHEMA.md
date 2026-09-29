# DATABASE_SCHEMA.md — UICS Data Model

Conventions: all tables have `id BIGINT PK`, `created_at`, `updated_at`
(and `deleted_at` where marked **[soft delete]**). FK columns are named
`{table_singular}_id`. Money = `decimal(12,2)`. Quantities =
`decimal(12,3)` (supports fractional units like 2.5 metres).

## 1. Auth & Access Control

**users**
`id, name, email (unique), email_verified_at, password (nullable — social
login users may have none), phone, avatar, google_id (nullable, unique),
status [active|inactive], last_login_at` [soft delete]

**roles** (spatie/laravel-permission) — `id, name, guard_name`
Seeded: `super_admin` (system role, not editable), any custom sub-admin roles
created via UI are stored here too (e.g. "Production Manager").

**permissions** (spatie/laravel-permission) — `id, name, guard_name`
Seed list, grouped by module (dot-notation names):
```
dashboard.view

materials.view, materials.create, materials.edit, materials.delete,
materials.adjust_stock, materials.purchase_orders.manage

workers.view, workers.create, workers.edit, workers.delete,
workers.attendance.manage, workers.payroll.manage,
production.work_orders.manage

products.view, products.create, products.edit, products.delete,
products.stock.adjust, products.stock.transfer

ecommerce.catalog.manage, ecommerce.coupons.manage,
ecommerce.reviews.moderate, ecommerce.settings.manage

pos.sell, pos.register.manage, pos.returns.manage

orders.view, orders.manage, orders.refund

customers.view, customers.manage

finance.expenses.manage, finance.supplier_payments.manage,
finance.payroll_payments.manage, finance.reports.view

reports.view

locations.manage
users.manage, roles.manage
settings.integrations.manage, settings.general.manage
activity_log.view
```

**role_has_permissions**, **model_has_roles**, **model_has_permissions**
— standard spatie pivot tables.

**activity_log** (spatie/laravel-activitylog) — `id, log_name, description,
subject_type, subject_id, causer_type, causer_id, properties (json: old/new
values), created_at`

## 2. Locations

**locations** — `id, name, type [warehouse|shop|both], address, phone,
is_active, is_default` [soft delete]
> Seeded with exactly one row at install. Every stock/order table below
> references `location_id` from day one.

## 3. Raw Materials (Production → Goods)

**material_categories** — `id, name, parent_id (nullable, self-ref)`

**materials** — `id, sku (unique), name, category_id, unit_of_measure
[m|kg|pcs|yard|roll|litre|...], reorder_level, standard_cost, image_path,
is_active` [soft delete]

**suppliers** — `id, name, contact_person, phone, email, address,
payment_terms, is_active` [soft delete]

**material_purchase_orders** — `id, po_number (unique), supplier_id,
location_id, status [draft|pending_approval|approved|partially_received|
received|cancelled], subtotal, total, notes, created_by (user_id),
approved_by (user_id, nullable), ordered_at, expected_at`

**material_purchase_order_items** — `id, material_purchase_order_id,
material_id, quantity_ordered, quantity_received, unit_cost, line_total`

**material_stock** (cached balance) — `id, material_id, location_id,
quantity` — unique on (material_id, location_id)

**material_stock_movements** (source of truth) — `id, material_id,
location_id, type [purchase_in|consumption_out|wastage|adjustment_in|
adjustment_out|transfer_in|transfer_out], quantity, reference_type
(polymorphic: PO/WorkOrder/Transfer/Manual), reference_id, notes, created_by
(user_id), created_at`

**material_wastage** — `id, material_id, location_id, quantity, reason,
recorded_by (user_id), occurred_at`

**stock_transfers** (generic — used by both material and product stock,
distinguished by `stockable_type`) — `id, stockable_type [material|product],
stockable_id, from_location_id, to_location_id, quantity, status
[pending|in_transit|completed|cancelled], requested_by, approved_by,
created_at, completed_at`

## 4. Labour / Workers (Production → People)

**departments** — `id, name` (e.g. Cutting, Sewing, Finishing, QC, Packaging)

**workers** — `id, user_id (nullable FK to users, if worker has login),
name, phone, photo_path, department_id, designation, wage_type
[daily|monthly|piece_rate], wage_rate, join_date, status [active|inactive]`
[soft delete]

**attendance** — `id, worker_id, date, status
[present|absent|half_day|leave], check_in, check_out, notes` — unique on
(worker_id, date)

**bill_of_materials** — `id, product_variant_id, material_id,
quantity_required` (quantity of material needed per 1 unit of the variant)

**work_orders** (production orders) — `id, work_order_number (unique),
product_variant_id, location_id, quantity_planned, quantity_produced,
status [planned|in_progress|completed|cancelled], created_by, start_date,
due_date, completed_at`

**work_order_stages** — `id, work_order_id, stage_name [cutting|sewing|
finishing|qc|packaging|custom], department_id (nullable), assigned_worker_id
(nullable), quantity_target, quantity_completed, status
[pending|in_progress|completed], started_at, completed_at`

**piece_rate_logs** — `id, worker_id, work_order_id, work_order_stage_id,
quantity_completed, rate_applied, amount, logged_date, recorded_by`

**worker_payroll** — `id, worker_id, period_start, period_end, base_amount,
piece_rate_amount, bonus, deduction, net_pay, status [pending|paid], paid_at,
paid_by`

## 5. Products & Finished-Goods Inventory

**product_categories** — `id, name, parent_id (nullable, self-ref)`

**products** — `id, sku_prefix, name, slug (unique), category_id, brand,
description, cost_price, base_price, tax_class, status
[draft|active|archived], meta_title, meta_description` [soft delete]

**product_images** — `id, product_id, path, sort_order`

**product_variants** — `id, product_id, sku (unique), barcode (unique,
nullable), size, color, price (nullable = inherit product base_price), 
cost_price (nullable = inherit), weight_grams, is_active` [soft delete]

**product_stock** (cached balance) — `id, product_variant_id, location_id,
quantity` — unique on (product_variant_id, location_id)

**product_stock_movements** (source of truth) — `id, product_variant_id,
location_id, type [production_in|sale_out|return_in|adjustment_in|
adjustment_out|transfer_in|transfer_out|damage_out], quantity,
reference_type (polymorphic: WorkOrder/Order/Transfer/Manual), reference_id,
notes, created_by, created_at`

## 6. Customers

**customers** — `id, user_id (nullable — links to users table if they have a
storefront login), name, email, phone, notes` [soft delete]

**customer_addresses** — `id, customer_id, label, recipient_name, phone,
address_line, city, area, postcode, is_default`

## 7. Orders (Unified: Online + POS)

**orders** — `id, order_number (unique), channel [online|pos], customer_id
(nullable — guest orders store snapshot fields instead), location_id,
status [pending|confirmed|processing|packed|shipped|delivered|cancelled|
returned|refunded], payment_status [unpaid|partially_paid|paid|refunded],
subtotal, discount_total, tax_total, shipping_fee, grand_total, currency,
guest_name, guest_phone, guest_email, shipping_address (json), notes,
placed_by (user_id, nullable — set for manual/POS orders), created_at`

**order_items** — `id, order_id, product_variant_id, sku_snapshot,
name_snapshot, quantity, unit_price, discount, line_total`

**order_status_history** — `id, order_id, from_status, to_status, changed_by,
note, created_at`

**payments** — `id, order_id, method [bkash|nagad|sslcommerz|card|cod|cash],
amount, status [pending|completed|failed|refunded], transaction_id,
gateway_response (json), created_at`

**shipments** — `id, order_id, courier [pathao|steadfast|redx|paperfly|
manual], tracking_number, status [pending|picked_up|in_transit|delivered|
failed|returned], courier_response (json), shipped_at, delivered_at`

**coupons** — `id, code (unique), type [percentage|fixed], value,
min_order_amount, usage_limit, usage_count, starts_at, expires_at, is_active`

**cash_register_sessions** (POS) — `id, location_id, terminal_name,
opened_by, opening_balance, closing_balance_expected, closing_balance_counted,
status [open|closed], opened_at, closed_at`

**reviews** — `id, product_id, customer_id, order_id (nullable, verifies
purchase), rating [1-5], comment, status [pending|approved|rejected]`

**wishlists** — `id, customer_id, product_variant_id`

## 8. Finance

**expense_categories** — `id, name`

**expenses** — `id, expense_category_id, location_id, amount, date, notes,
receipt_path, recorded_by`

**supplier_payments** — `id, supplier_id, material_purchase_order_id
(nullable), amount, method, paid_at, recorded_by`

## 9. Settings & Integrations

**settings** — `id, group [general|payments|couriers|marketing|auth|
notifications|seo], key, value (text, encrypted for secret keys),
is_encrypted (bool)` — unique on (group, key). Read/written via a Settings
service with a cache layer; never read raw from DB on every request.

Example keys:
```
general.currency, general.timezone, general.tax_rate
payments.bkash.app_key (encrypted), payments.bkash.enabled
payments.sslcommerz.store_id (encrypted), payments.sslcommerz.enabled
couriers.pathao.api_key (encrypted), couriers.pathao.enabled
couriers.steadfast.api_key (encrypted), couriers.steadfast.enabled
marketing.facebook_pixel_id, marketing.ga4_measurement_id,
marketing.gtm_container_id, marketing.tiktok_pixel_id
auth.google.client_id, auth.google.client_secret (encrypted),
auth.google.enabled
notifications.smtp.host/port/username/password(encrypted)/from_address
notifications.sms.provider, notifications.sms.api_key (encrypted)
seo.default_meta_title_template
```

## 10. Entity Relationship Summary (text form)

```
materials 1—N material_stock_movements ——(balances into)—— material_stock
materials 1—N bill_of_materials N—1 product_variants
material_purchase_orders 1—N material_purchase_order_items N—1 materials
work_orders 1—N work_order_stages N—1 workers/departments
work_orders 1—1 product_variants (what's being produced)
work_orders 1—N piece_rate_logs N—1 workers
product_variants 1—N product_stock_movements ——(balances into)—— product_stock
orders 1—N order_items N—1 product_variants
orders 1—N payments
orders 1—1 shipments (0 or 1)
orders N—1 customers (nullable for guest)
orders N—1 locations
workers 1—N attendance
workers 1—1 worker_payroll (per period)
users N—N roles N—N permissions (via spatie pivots)
```

This structure guarantees: every unit of stock (raw or finished) is
traceable to a movement, every movement is traceable to a cause (a PO, a
work order, an order, a manual adjustment by a named user), and every order
is traceable to its payment and shipment status — the audit backbone the PRD
requires.
