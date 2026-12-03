# Project Architecture — Stylish Case BD

*This file describes the current state of the system. Update it in place whenever something changes — this is not a log, see CHANGELOG.md for history.*

## Overview
**Stylish Case BD** (Universal Inventory & Commerce System — UICS) is a Mobile Accessories E-commerce and Retail Operations platform built for smartphone cases, MagSafe covers, camera lens protectors, tempered glass screen guards, chargers, and mobile tech accessories in Bangladesh. It pairs a fast, mobile-first Cash on Delivery (COD) storefront with a full back-office admin portal covering catalog & model/color variant management, Point of Sale (POS), multi-location inventory, courier integrations (Steadfast Logistics & BD Courier risk checks), expenses, and automated P&L accounting.

## Tech Stack
- **Frontend Framework & Language**: Next.js 15.0.3 (App Router, React 19, TypeScript 5, static HTML export `output: 'export'`)
- **Backend Framework & Language**: Laravel 11.0 (PHP 8.2+)
- **Database & ORM**: MySQL 8.0+ / MariaDB via Laravel Eloquent ORM (`utf8mb4_unicode_ci` for Bangla & English support)
- **Styling & UI**: Tailwind CSS v3.4 with dual Light/Dark admin theme, `@radix-ui` primitives, and `lucide-react` icons
- **State Management & API Clients**: TanStack React Query v5, React Context (`CartContext`), Zustand v5, and domain-isolated Axios clients (`adminClient.ts` using `uics_admin_token`, `customerClient.ts` using `uics_customer_token`) with dynamic browser origin resolution (`${window.location.origin}/api/v1`) so any live production domain targets its own backend automatically.
- **Authentication & Authorization**: Laravel Sanctum (API bearer tokens) + Spatie Laravel Permissions (`spatie/laravel-permission` v6.9). Only active users with the `super_admin` role bypass granular permissions via `Gate::before`; staff follow assigned Spatie permissions, and storefront customers receive zero admin permissions and are blocked from `/api/v1/auth/admin/login`.
- **Security & Monitoring**: Sentry (`sentry/sentry-laravel`), Spatie Activity Log, production `APP_DEBUG` guard, masked production 500 error responses (`bootstrap/app.php`), strict `realpath()` media storage sandboxing (`routes/web.php` & `frontend/public/storage/index.php`), server-side checkout pricing/coupon calculation (`OrderService`), signed courier webhook verification (`ShipmentController`), domain-agnostic CORS (`config/cors.php` driven by `FRONTEND_URL`/`ADMIN_URL`/`APP_URL`), `isomorphic-dompurify` CMS HTML sanitization, failed-login lockout protection (`AuthService`), and CLI check (`php artisan stylishcase:production-check`).
- **Deployment & Hosting Setup**: Domain-agnostic single-domain cPanel shared hosting (no terminal/SSH required):
  - **Frontend (`stylishcase_frontend_cpanel.zip`)**: Next.js static export extracted directly inside `public_html/`, including:
    - `public_html/api/index.php` + `.htaccess` — bridges `/api/v1/*` directly to Laravel beside `public_html`.
    - `public_html/storage/index.php` + `.htaccess` — streams uploaded product images from `../stylishcase/storage/app/public/` with strict `realpath()` containment and zero manual symlinks required.
    - `public_html/.htaccess` — forces HTTPS (preserving AutoSSL ACME challenges), handles clean static URLs, and rewrites dynamic product slugs (`/products/{slug}`) to `/products/item/index.html`.
  - **Backend (`stylishcase_backend_cpanel.zip`)**: Laravel 11 API engine extracted in `/home/<username>/stylishcase/` **beside `public_html`** (excludes `.env`, tests, SQLite files, and any stray public PHP scripts).
  - **Database (`stylishcase_database.sql`)**: Clean, blank-catalog (0 categories, 0 products, 0 orders) MySQL/MariaDB 70-table schema with 1 Super Admin account (`superadmin@stylishcase.com`), 49 permissions, 8 starter universal expense categories, Chart of Accounts, full Daily Expenses schema (`title`, `quantity`, `unit_rate`, `paid_amount`, `payment_method`, `vendor_name`, `reference_no`), and Stylish Case BD CMS defaults.

## Folder Structure
- `backend/`: Laravel 11 API Backend engine
  - `app/Console/Commands/`: `BackupDailyCommand`, `ProductionCheckCommand` (`stylishcase:production-check`), `PurgeRecycleBin` (`stylishcase:purge-recycle-bin`), etc.
  - `app/Couriers/`: Polymorphic courier drivers (`CourierInterface`, `ManualCourier`, `PathaoCourier`, `SteadfastCourier`)
  - `app/Http/Controllers/API/`: REST API controllers for Storefront, CMS Pages, Checkout, Admin Portal, POS, Orders, Shipments, Finance, Inventory, Workers, and RBAC
  - `app/Models/`: Eloquent models & relationships (with `SoftDeletes` across core entities)
  - `app/Services/`: Business domain logic (`OrderService`, `ProductStockService`, `AccountingService`, `ShipmentService`, `SettingsService`, `MetaCapiService`, `AuthService`, `ReturnService`, etc.)
  - `routes/api.php`: Guarded `/api/v1` API routes (public storefront + `/pages` + authenticated customer routes + permission-guarded admin routes + guarded `/system/migrate` with `?fresh=true` disabled in production)
  - `routes/web.php`: API status root `/` and `realpath`-sandboxed `/storage/{path}` fallback with Stylish Case BD SVG placeholder
- `frontend/`: Next.js 15 App Router Frontend
  - `app/(storefront)/`: Public customer storefront (homepage, dynamic catalog `/products`, PDP `/products/[slug]`, COD checkout `/checkout`, account/order tracking `/account`, wishlist, login/register, about, contact, terms, privacy, dynamic CMS `/pages/[slug]`)
  - `app/(admin)/adminportal/superadmin/`: Admin portal (dashboard, products, categories, orders, POS, expenses, finance, shipments, customers, users-roles, marketing, settings, locations, reports, activity-logs, recycle-bin, notifications)
  - `public/`: Apache `.htaccess`, `/api` Laravel bridge, `/storage` media bridge, brand assets
  - `lib/api/`: `baseUrl.ts` (domain-agnostic resolver + `NEXT_PUBLIC_SITE_URL`), `adminClient.ts`, `customerClient.ts`, `client.ts`
- `docs/`: `ARCHITECTURE.md`, `CHANGELOG.md`, `DEPLOYMENT.md`, `MONITORING.md`
- `direction.md`: Live cPanel deployment snapshot, DNS/AutoSSL troubleshooting runbook, post-launch checklist, and multi-device handoff guide
- `build_cpanel_zips.py`: Security-hardened packager producing `stylishcase_frontend_cpanel.zip` and `stylishcase_backend_cpanel.zip`

## Key Feature Modules

### Storefront & Customer Portal (COD-First Mobile Accessories)
- **Header & Mobile Navigation:** Flush solid-black `#000000` sticky header (`StorefrontNavbar.tsx`) with symmetric mobile layout (left hamburger icon opening a full-height left slide-over White Sidebar Drawer with `#000000` header, phone-model search, expandable category→subcategory accordion, quick links, backdrop dismiss & scroll lock; centered **STYLISH CASE BD** wordmark with `Wholesale and retail` subtitle; right shopping bag with always-visible burnt-orange `#e66437` counter badge) and two-tier `bdapplee.com`-style desktop header (centered wide search bar with burnt-orange search button, Account/Wishlist, Cart with live `৳` subtotal, and secondary `#141414` navigation bar with burnt-orange `"All Categories"` nested dropdown). Sticky 5-tab mobile bottom navigation bar (`HOME`, `SHOP`, `CATEGORIES`, `SEARCH`, `ACCOUNT`) with vertical hairline dividers, burnt-orange active highlighting, slide-up Categories sheet, instant Search modal, dark `#111111` footer, and floating circular black chat bubble.
- **Catalog & Homepage:** Pure `#FFFFFF` canvas starting with a responsive promotional Hero Banner Slider (Admin-configurable banners with clean studio `/hero-cases.jpg` fallback), followed by an always-visible 3-column mobile / 6-column desktop copper-bordered (`#c89a7e`) Category Card Grid featuring bespoke black line-art SVGs (or Admin category images) and editorial serif labels, then the burnt-orange serif `New Arrival` / `View More` showcase, and automatic per-category product rows for each active parent category. `ProductCategoryController` immediately clears `nav_categories` cache on create/update/delete.
- **Product Cards & PDP:** 2-column mobile / 4-column desktop centered white cards (`ProductCard.tsx`) with brick-red `OFF` badge (`#c0392b`), centered serif product title, brick-red sale price (`#b8453a`) + gray strikethrough, and dual `[Add To Cart]` (outlined) + `[Order Now]` (forest green `#1f5c35`, isolated `sessionStorage.stylishcase_direct_buy`) buttons. PDP (`products/[slug]/client-page.tsx`) features a flush main photo, 4-column thumbnail grid, bold serif title, orange `Save ৳X (Y%)` pill, serif `Product Code` & `Availability` metadata, glowing burnt-orange `#e66437` Model & Color pills, and conditional WhatsApp inquiry button.
- **Checkout (Cash on Delivery Only):** Clean COD-only payment flow with server-side pricing, Inside Dhaka (৳70) / Outside Dhaka (৳130) shipping calculation, coupon validation, mandatory Terms/Privacy consent, and customer confirmation email dispatched via `OrderService` to the actual customer email (resolved from `Customer` / linked `User` / `guest_email`).
- **Contact, Socials & CMS Pages:** Zero fake/hardcoded phone numbers, follower counts, or dead social links. Contact cards, WhatsApp chat buttons, social icons, Facebook Page widget, and Thank You Facebook Group CTA render conditionally once configured in Admin Settings. Public CMS pages load from `GET /api/v1/pages` and `GET /api/v1/pages/{slug}` and are sanitized with `isomorphic-dompurify`.

### Admin Portal, POS, Fulfillment & Accounting
- **Executive Dashboard:** Protected by `auth:sanctum` + `can:dashboard.view`. Displays strict period & channel-filtered KPIs (Orders, Revenue, Gross/Net Profit, Universal Expenses, POS vs Online breakdown).
- **Products & Inventory:** Supports simple and variant products (Phone Model + Color matrix), client-side HTML5 Canvas image compression (`compressImageFile`), unified channel status (`Both Active`, `E-Commerce Only`, `POS Terminal Only`, `Disabled`), transactional stock movements, and Recycle Bin soft-delete recovery.
- **POS Terminal:** Barcode scanner + mobile camera scanning, cash register session management, multi-payment counter billing, real-time discount sync, and 80mm isolated thermal receipt printing.
- **Orders, Shipments & Returns:** Bulk Steadfast courier booking, BD Courier AI delivery history risk check, printable Stylish Case BD 3"x3" shipping labels, COD remittance reconciliation, and ownership-verified return requests (`ReturnController`).
- **Universal Daily Expenses, Expenses Report & P&L Finance:** Dedicated **Expenses & Daily Entry** module (`/adminportal/superadmin/expenses/`, aliased at `/raw-materials/`) with an instant top Daily Entry form (date, universal auto-creating/starter categories, Qty × Rate or direct amount, Paid vs Due payable tracking, payment method, vendor/ref/notes) and a **Day 1–31 Monthly Daily Ledger Spreadsheet** (`GET /api/v1/finance/expenses/monthly-ledger`), paired with a dedicated **Expenses Report** (`GET /api/v1/reports/expenses` + `/adminportal/superadmin/reports/`) providing date-range KPIs, category & payment-method breakdowns, daily totals, itemized ledger, print/CSV export, and true Net Profit (`Gross Profit − Operating Expenses`). Double-entry journals (`5040` Expense / `1010` Cash / `1020` Bank / `2010` AP) sync cleanly across `journal_entries` and `journal_entry_lines` on create, update, and delete. Legacy factory **Workers** and **Production** UI sections have been removed from the Admin Panel while keeping familiar **Suppliers** under Operations.
- **RBAC & Audit Logs:** Strict `super_admin` bypass only; inactive staff accounts are blocked at login; 5 failed admin login attempts trigger a 15-minute lockout; all admin actions logged via Spatie Activity Log.

## Known Constraints
- **Static Export (`output: 'export'`):** Requires `images.unoptimized: true` and Apache `.htaccess` rewrite to `/products/item/index.html` for products added after build time.
- **Cash on Delivery Launch Scope:** Online payment gateways (bKash, SSLCommerz) are intentionally disabled for initial COD-only launch.
- **SEO Domain Switch:** Once the final production domain is purchased, set `NEXT_PUBLIC_SITE_URL` in `frontend/.env.production` (for `robots.txt`/`sitemap.xml`) and `APP_URL`/`FRONTEND_URL`/`ADMIN_URL` in `backend/.env` before building/uploading.
