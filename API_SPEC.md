# API_SPEC.md — REST Endpoint Map

Base URL: `/api/v1`. Auth: Bearer token (Sanctum), except storefront public
GETs and auth endpoints. Every protected route is annotated with the
permission it requires (see `DATABASE_SCHEMA.md` §1 for the full permission
list). Response envelope and pagination rules are defined in `RULES.md` §2.

## Auth
```
POST   /auth/register                         (customer, public)
POST   /auth/login                             (public)
POST   /auth/google/redirect                   (public)
GET    /auth/google/callback                   (public)
POST   /auth/logout                            (auth)
GET    /auth/me                                (auth)
POST   /auth/admin/login                       (public — admin panel login)
```

## Dashboard
```
GET  /dashboard/summary          dashboard.view   (revenue, orders, low-stock, production, worker snapshot — accepts ?from=&to=&location_id=)
GET  /dashboard/activity-feed    dashboard.view
```

## Locations
```
GET    /locations                                    locations.manage (or public-readable for internal dropdowns)
POST   /locations                                     locations.manage
PUT    /locations/{id}                                locations.manage
DELETE /locations/{id}                                locations.manage
```

## Users, Roles & Permissions
```
GET    /users                                         users.manage
POST   /users                                          users.manage        (create sub-admin)
PUT    /users/{id}                                     users.manage
DELETE /users/{id}                                     users.manage
PUT    /users/{id}/status                              users.manage        (activate/deactivate)
GET    /roles                                          roles.manage
POST   /roles                                          roles.manage        (custom sub-admin role + permission set)
PUT    /roles/{id}                                     roles.manage
DELETE /roles/{id}                                     roles.manage
GET    /permissions                                    roles.manage        (grouped list, for the checklist UI)
GET    /activity-log                                   activity_log.view
```

## Raw Materials
```
GET    /materials                                      materials.view
POST   /materials                                       materials.create
GET    /materials/{id}                                  materials.view
PUT    /materials/{id}                                   materials.edit
DELETE /materials/{id}                                   materials.delete
GET    /materials/{id}/stock                             materials.view          (per-location breakdown)
GET    /materials/{id}/movements                         materials.view
POST   /materials/{id}/adjust-stock                      materials.adjust_stock  (manual correction, requires reason)
GET    /material-categories                              materials.view
POST   /material-categories                              materials.create
GET    /suppliers                                        materials.purchase_orders.manage
POST   /suppliers                                        materials.purchase_orders.manage
GET    /material-purchase-orders                         materials.purchase_orders.manage
POST   /material-purchase-orders                         materials.purchase_orders.manage
POST   /material-purchase-orders/{id}/approve             materials.purchase_orders.manage
POST   /material-purchase-orders/{id}/receive             materials.purchase_orders.manage   (partial or full)
POST   /material-wastage                                  materials.adjust_stock
POST   /stock-transfers                                   materials.adjust_stock or products.stock.transfer (by stockable_type)
```

## Workers & Production
```
GET    /departments                                       workers.view
POST   /departments                                       workers.create
GET    /workers                                           workers.view
POST   /workers                                           workers.create
PUT    /workers/{id}                                       workers.edit
DELETE /workers/{id}                                       workers.delete
GET    /workers/{id}/attendance                            workers.attendance.manage
POST   /attendance                                          workers.attendance.manage       (single or bulk mark)
GET    /attendance?date=&department_id=                    workers.attendance.manage
GET    /bill-of-materials?product_variant_id=               workers.view
POST   /bill-of-materials                                   production.work_orders.manage
GET    /work-orders                                          production.work_orders.manage
POST   /work-orders                                           production.work_orders.manage
GET    /work-orders/{id}                                     production.work_orders.manage
PUT    /work-orders/{id}/stages/{stageId}                     production.work_orders.manage   (update progress)
POST   /work-orders/{id}/complete                             production.work_orders.manage   (triggers finished-goods stock-in + material consumption)
POST   /piece-rate-logs                                       production.work_orders.manage
GET    /worker-payroll?period=                                workers.payroll.manage
POST   /worker-payroll/generate                               workers.payroll.manage
POST   /worker-payroll/{id}/pay                                workers.payroll.manage
```

## Products & Inventory
```
GET    /products                                              products.view      (filters: category, status, search)
POST   /products                                                products.create
GET    /products/{id}                                           products.view
PUT    /products/{id}                                            products.edit
DELETE /products/{id}                                            products.delete
POST   /products/{id}/images                                     products.edit
GET    /product-variants?product_id=                             products.view
POST   /product-variants                                         products.create
PUT    /product-variants/{id}                                     products.edit
GET    /product-variants/{id}/stock                               products.view
GET    /product-variants/{id}/movements                           products.view
POST   /product-variants/{id}/adjust-stock                        products.stock.adjust
GET    /product-categories                                        products.view
POST   /product-categories                                        products.create
```

## Storefront (public, e-commerce)
```
GET    /storefront/products                                   (public — catalog, filter/sort/search, paginated)
GET    /storefront/products/{slug}                             (public)
GET    /storefront/categories                                  (public)
POST   /storefront/cart                                        (session or auth)
GET    /storefront/cart                                        (session or auth)
POST   /storefront/coupons/validate                            (public)
POST   /storefront/checkout                                    (session or auth — creates order + payment intent)
GET    /storefront/orders                                      (auth — customer's own orders)
GET    /storefront/orders/{id}                                  (auth — own order only)
POST   /storefront/reviews                                      (auth, must have delivered order)
POST   /storefront/wishlist                                     (auth)
```

## Payment Webhooks (server-to-server, signature verified)
```
POST   /webhooks/payments/bkash
POST   /webhooks/payments/nagad
POST   /webhooks/payments/sslcommerz
```

## POS
```
POST   /pos/register/open                                      pos.register.manage
POST   /pos/register/close                                      pos.register.manage
GET    /pos/register/current                                    pos.sell
POST   /pos/sale                                                 pos.sell               (creates order with channel=pos, deducts stock, records payment)
POST   /pos/sale/{id}/return                                     pos.returns.manage
```

## Orders (unified, admin side)
```
GET    /orders                                                  orders.view       (filter by channel/status/date/location)
GET    /orders/{id}                                               orders.view
PUT    /orders/{id}/status                                        orders.manage
POST   /orders/{id}/shipment                                      orders.manage      (creates courier consignment via active courier adapter)
GET    /orders/{id}/shipment/track                                orders.view
POST   /orders/{id}/refund                                        orders.refund
GET    /webhooks/couriers/{courier}                               (server-to-server, signature/token verified)
```

## Customers
```
GET    /customers                                               customers.view
GET    /customers/{id}                                            customers.view
PUT    /customers/{id}                                             customers.manage
```

## Finance
```
GET    /expense-categories                                      finance.expenses.manage
POST   /expenses                                                 finance.expenses.manage
GET    /expenses                                                 finance.expenses.manage
POST   /supplier-payments                                        finance.supplier_payments.manage
GET    /supplier-payments                                        finance.supplier_payments.manage
```

## Reports
```
GET    /reports/inventory-valuation                              reports.view
GET    /reports/sales                                            reports.view
GET    /reports/production-cost                                  reports.view
GET    /reports/wastage                                          reports.view
GET    /reports/payroll-register                                 reports.view
(all support ?format=csv|pdf for export)
```

## Settings & Integrations
```
GET    /settings/{group}                                          settings.general.manage or settings.integrations.manage (per group)
PUT    /settings/{group}                                          settings.integrations.manage        (bulk update key/value pairs for a group; secrets encrypted server-side)
POST   /settings/payments/{gateway}/test                          settings.integrations.manage
POST   /settings/couriers/{courier}/test                          settings.integrations.manage
```

---
Every endpoint that mutates data must return the updated resource in
`data`, following the response envelope in `RULES.md`. List endpoints accept
`?page=&per_page=&sort=&filter[...]=` consistently across all modules.
