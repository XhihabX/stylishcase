# Project Overview — Stylish Case BD (Universal Inventory & Commerce System)

## 1. Overview
Stylish Case BD is an end-to-end, enterprise-grade Fashion E-commerce and Manufacturing ERP (Enterprise Resource Planning) platform tailored for clothing brands, tailor shops, and multi-location retail chains. It combines a customer-facing online storefront for browsing, ordering, and tracking fashion products with a comprehensive back-office admin portal covering Point of Sale (POS), raw materials inventory, purchase orders, production work order management, worker attendance & payroll, location stock movements, and automated financial reporting.

**Overall Maturity**: **Production-Ready**. The application features fully integrated backend API endpoints with ACID database transactions, strict Spatie role-based access control, responsive glassmorphism UI design, and static export packaging optimized for cPanel deployment.

---

## 2. Tech Stack

- **Frontend Framework & Language**: Next.js 15.0.3 (React 19, TypeScript 5)
- **Backend Framework & Language**: Laravel 11.0 (PHP 8.2+)
- **Styling Approach**: Tailwind CSS v3.4 with custom dark mode glassmorphism (`backdrop-blur-3xl`), `clsx`, `tailwind-merge`, `tailwindcss-animate`, and Lucide Icons (`lucide-react`)
- **State Management**:
  - **Server State**: TanStack React Query v5 (`@tanstack/react-query`) for API fetching, background revalidation, and cache management.
  - **Local UI State**: React `useState` / `useReducer` & custom Context (`CartContext`) for local cart drawer state.
- **Database & ORM**: MySQL 8.0+ / MariaDB via Laravel Eloquent ORM.
- **Authentication**:
  - **Backend**: Laravel Sanctum for API token-based authentication.
  - **Authorization**: Spatie Laravel Permissions (`spatie/laravel-permission`) with middleware gates (`can:permission.name`).
  - **Social Auth**: Laravel Socialite for Google OAuth redirection & callback.
- **Hosting & Deployment Setup**:
  - **Frontend**: Next.js static HTML export (`output: 'export'`, `trailingSlash: true`) pre-packaged as POSIX-compliant `.zip` archives for static host deployment / cPanel Public HTML.
  - **Backend**: Standard Laravel PHP backend pre-packaged as root directory `.zip` deployment packages for Linux cPanel web servers.

---

## 3. Project Structure

```
Stylish Case BD/
├── backend/                         # Laravel 11 API Backend Engine
│   ├── app/                         # Core Application Logic
│   │   ├── Console/                 # Artisan CLI commands (SetupStorage, etc.)
│   │   ├── Couriers/                # Courier integration adapters (Pathao, Steadfast, Manual)
│   │   ├── Http/                    # HTTP Controllers & Request Middleware
│   │   │   └── Controllers/API/     # API Controllers for Storefront & Admin Portal (34 controllers)
│   │   ├── Models/                  # Eloquent Models & DB Relationships (39 models)
│   │   ├── Notifications/           # Email & Database Notifications
│   │   ├── Providers/               # Service Providers (App, Auth, Event)
│   │   └── Services/                # Business Domain Logic Services (Payroll, WorkOrders, Stock, OrderService, etc.)
│   ├── bootstrap/                   # Application Bootstrap & Middleware Registrations
│   ├── config/                      # Framework Configuration Files
│   ├── database/                    # Database Migrations, Seeders & Factories
│   ├── routes/                      # Route Definitions (api.php)
│   └── storage/                     # Storage disk mounts for uploads & logs
├── frontend/                        # Next.js 15 App Router Frontend
│   ├── app/                         # Next.js App Router Structure
│   │   ├── (admin)/                 # Superadmin Portal Route Group
│   │   │   └── adminportal/superadmin/# Admin Dashboard & Management Pages (17 sub-routes)
│   │   └── (storefront)/            # Public Storefront Route Group (11 sub-routes)
│   ├── components/                  # Reusable UI Components
│   │   ├── admin/                   # Admin Portal Navigation & Components
│   │   ├── storefront/              # Storefront Header, Footer, Cart Drawer & Tracking
│   │   └── providers/               # Global Context & Query Client Providers
│   ├── lib/                         # Core Client Libraries
│   │   ├── api/                     # Axios API Service Modules (18 domain API files)
│   │   ├── context/                 # React Contexts (CartContext)
│   │   ├── hooks/                   # Custom TanStack React Query Hooks (19 hook files)
│   │   └── utils.ts                 # Utility Functions (formatting, image URL builder, permissions)
│   ├── public/                      # Static Brand Assets & Images
│   └── types/                       # TypeScript Type Definitions
├── docs/                            # Documentation Archives & Guides
├── PRD.md                           # Product Requirements Document
├── API_SPEC.md                      # API Specification Manual
└── DATABASE_SCHEMA.md               # Database Entity Relationship Blueprint
```

---

## 4. Pages / Routes

### 🛒 Public Storefront Routes (`frontend/app/(storefront)/`)
- `/` — Homepage featuring Hero Banners, Trust Badges, Category Grid, Featured Products, and Marquee Banner.
- `/products` — Product Catalog page with search, category filtering, price filter, sorting, and 4-column responsive grid layout.
- `/products/[slug]` — Product Details Page (PDP) with image gallery, color/size variant selection, price calculation, quantity picker, stock status, and add-to-cart/buy-now actions.
- `/cart` — Cart Drawer & Cart Overview.
- `/checkout` — One-page Checkout with customer contact form, division/city selectors, delivery zone rates, promo coupon input, and Order Placement.
- `/account` — Customer Account Profile dashboard showing order history, status tracking, and addresses.
- `/login` — Customer Login page (Phone / Email + Password) with Google OAuth login option.
- `/register` — Customer Registration page.
- `/about` — Brand story and company overview page.
- `/contact` — Contact form, support hotline, and store address details.
- `/privacy` — Privacy Policy document page.
- `/terms` — Terms of Service & Refund Policy document page.
- `/wishlist` — Saved Customer Wishlist items page.

### 🛡️ Admin Portal Routes (`frontend/app/(admin)/adminportal/superadmin/`)
- `/adminportal/superadmin/login` — Admin Staff Authentication page.
- `/adminportal/superadmin/dashboard` — Main Analytics Dashboard with key performance metrics, revenue charts, recent orders, and activity feed.
- `/adminportal/superadmin/ecommerce` — E-commerce Control Center with quick navigation shortcuts to catalog, orders, POS, categories, coupons, and store settings.
- `/adminportal/superadmin/products` — Product Catalog list with search, category/status filters, image thumbnails, pagination, layout overflow protection, and CSV Import/Export.
- `/adminportal/superadmin/products/new` — Create Product form with media upload, base pricing, tax class, SEO, and auto-generating Size/Color variant matrix.
- `/adminportal/superadmin/products/[id]` — Edit Product page for updating single product details, variants, prices, and media gallery.
- `/adminportal/superadmin/products/categories` — Product Categories management with hierarchical parent-sub category tree structure.
- `/adminportal/superadmin/products/stock` — Finished Goods Inventory stock balances table and stock movement audit ledger.
- `/adminportal/superadmin/orders` — Orders Management table with status filter (*Pending, Processing, Shipped, Delivered, Cancelled*), courier assignment, and payment tracking.
- `/adminportal/superadmin/orders/[id]` — Detailed Order view with customer details, item breakdown, printable invoice, courier booking, and status timeline.
- `/adminportal/superadmin/pos` — Counter Point of Sale (POS) register with barcode scanning, instant search, quick cash tender buttons, expected drawer total tracking, and 80mm thermal receipt printing.
- `/adminportal/superadmin/raw-materials` — Raw Materials Inventory table with SKU, category, unit of measure, reorder level, and stock adjustment dialogs.
- `/adminportal/superadmin/raw-materials/categories` — Raw Material Categories parent-child management.
- `/adminportal/superadmin/raw-materials/purchase-orders` — Purchase Orders (PO) management to order raw materials from suppliers and receive stock into inventory.
- `/adminportal/superadmin/raw-materials/suppliers` — Vendor & Supplier Directory management.
- `/adminportal/superadmin/production` — Work Orders management for manufacturing, tracking line items, worker assignments, pause/resume, and material consumption.
- `/adminportal/superadmin/workers` — Factory Workers & Staff directory (*Tailors, Helpers, Operators*) with daily rate, salary type, and employment status.
- `/adminportal/superadmin/workers/attendance` — Multi-status Daily Attendance tracking (*Present, Half Day, Absent, Leave*) with bulk actions.
- `/adminportal/superadmin/workers/salary` — Payroll Management to process wages based on attendance multipliers, review pending disbursements, mark paid, or delete pending payroll records.
- `/adminportal/superadmin/customers` — Customer Directory showing customer details, orders count, and total spend.
- `/adminportal/superadmin/finance` — Financial Overview & Automated P&L tracking store revenues, payroll disbursed, material PO costs, operating expenses, and net profit.
- `/adminportal/superadmin/reports` — Advanced Business Reports & Analytics download.
- `/adminportal/superadmin/locations` — Multi-Store Outlet & Warehouse location management.
- `/adminportal/superadmin/users-roles` — Staff User Management and RBAC Role Assigning.
- `/adminportal/superadmin/users-roles/roles` — Custom Role & Permission Matrix definition.
- `/adminportal/superadmin/marketing/coupons` — Promo Coupon Vouchers management (*Percentage / Fixed Discount*).
- `/adminportal/superadmin/settings` — Store Settings (General Store Info, Marketing Pixels, SEO, Google OAuth, Courier APIs).
- `/adminportal/superadmin/activity-logs` — System Audit Logs for tracking administrative actions.

---

## 5. Key Components

- **`AdminSidebar`**: Collapsible, glassmorphism-styled navigation sidebar with active route highlighting, user role badge, and category groupings.
- **`StorefrontNavbar`**: Floating, glassmorphic header navbar featuring logo, navigation links, live search bar, wishlist counter, and cart trigger with drawer preview.
- **`StorefrontFooter`**: Footer with newsletter signup, brand links, accepted payment methods, and contact info.
- **`CartDrawer`**: Slide-over cart drawer with quantity selectors, item subtotals, free shipping threshold progress bar, and direct checkout navigation.
- **`AnalyticsProvider` & `StorefrontTracking`**: Automatic injection of Facebook Pixel, Google Analytics 4 (GA4), and Google Tag Manager (GTM) scripts based on admin settings.
- **UI Libraries & Styling**:
  - `lucide-react`: Complete icon suite across storefront and admin portal.
  - Custom Tailwind CSS Design System: Built using vanilla CSS and Tailwind utilities (`bg-black/60`, `backdrop-blur-3xl`, `border-white/[0.08]`) without external heavy UI framework bloat.

---

## 6. Data & APIs

### Data Models (39 Eloquent Models in `backend/app/Models/`)
1. **User & Auth**: `User`, `Customer`, `CustomerAddress`, `Wishlist`, `Review`
2. **Catalog**: `Product`, `ProductCategory`, `ProductVariant`, `ProductImage`, `ProductStock`, `ProductStockMovement`
3. **E-commerce & Sales**: `Order`, `OrderItem`, `OrderStatusHistory`, `Payment`, `Shipment`, `Coupon`
4. **POS & Retail**: `CashRegisterSession`, `Location`, `Setting`
5. **Raw Materials & POs**: `Material`, `MaterialCategory`, `MaterialStock`, `MaterialStockMovement`, `MaterialPurchaseOrder`, `MaterialPurchaseOrderItem`, `Supplier`, `SupplierPayment`, `MaterialWastage`
6. **Workers & Production**: `Worker`, `WorkerCategory`, `WorkerAttendance`, `WorkerSalaryRecord`, `WorkOrder`, `WorkOrderItem`, `WorkOrderMaterialConsumption`, `WorkOrderWorkerAssignment`
7. **Finance**: `Expense`, `ExpenseCategory`

### Internal API Endpoints (`/api/v1/`)
- **Storefront**: `/storefront/config`, `/storefront/categories`, `/storefront/products`, `/storefront/checkout`, `/storefront/validate-coupon`, `/storefront/register`, `/storefront/login`, `/storefront/wishlist`, `/storefront/reviews`
- **Auth**: `/auth/admin/login`, `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`, `/auth/google/redirect`, `/auth/google/callback`
- **Admin Resource APIs**: `/dashboard/*`, `/products/*`, `/product-categories/*`, `/product-stock/*`, `/orders/*`, `/pos/*`, `/raw-materials/*`, `/material-categories/*`, `/purchase-orders/*`, `/suppliers/*`, `/work-orders/*`, `/workers/*`, `/attendance/*`, `/salary-records/*`, `/customers/*`, `/finance/*`, `/locations/*`, `/users/*`, `/roles/*`, `/coupons/*`, `/settings/*`, `/activity-logs/*`

### External Services Integration
- **Couriers**: Steadfast Courier API, Pathao Courier API
- **Social Auth**: Google OAuth 2.0 (via Laravel Socialite)
- **Analytics**: Facebook Pixel, Google Analytics 4 (GA4), Google Tag Manager (GTM)

### Data Flow Pattern
1. **User Action**: User interacts with a Next.js App Router UI component.
2. **Hook Trigger**: UI calls a custom React Query hook in `frontend/lib/hooks/`.
3. **API Client**: Hook invokes an Axios method in `frontend/lib/api/` sending bearer tokens stored in localStorage.
4. **Backend Route**: Request hits Laravel `routes/api.php` protected by `auth:sanctum` and Spatie permission middleware (`can:...`).
5. **Service Layer Execution**: Controller delegates to domain Service classes (`OrderService`, `WorkerPayrollService`, `MaterialStockService`, `WorkOrderService`) wrapped in `DB::transaction()` with `lockForUpdate()` for ACID data integrity.
6. **Database Persistence**: Eloquent updates MySQL tables and returns structured JSON responses.
7. **Query Cache Update**: React Query invalidates cached query keys (`qc.invalidateQueries`), triggering instant optimistic UI updates without page reloads.

---

## 7. Features (Verified & Working)

- **Storefront & Catalog Browsing**: Product filtering by category, search, responsive product grid, PDP variant selection (Size/Color), and dynamic pricing updates.
- **Cart & Slide-over Drawer**: Local CartContext state management with instant quantity adjustment and subtotals.
- **Checkout & Coupon Validation**: Division/City shipping calculator, coupon validation API, order placement, and COD processing.
- **Customer Portal**: Account registration, authentication, order history tracking, and address book.
- **Point of Sale (POS)**: Register opening/closing balance tracking, barcode auto-scanning, quick cash tender note buttons, change calculation, and 80mm thermal receipt printing.
- **Product Catalog Management**: Multi-image drag & drop upload, auto-generating Size/Color variant matrix, parent-sub category structure, and CSV Import/Export.
- **Finished Goods Stock Control**: Real-time stock balance tracking per location, stock movement audit ledger, and manual stock adjustment dialogs.
- **Order Management & Shipping**: Admin order status timeline updates (*Pending → Processing → Shipped → Delivered*), payment confirmation, and automated courier consignment booking.
- **Raw Materials Management**: Material SKU cataloging, category tree, reorder point thresholds, supplier directory, and purchase order fulfillment receiving.
- **Work Orders & Production**: Work order creation, worker assignments/unassignments, status controls (*Start, Pause, Resume, Complete, Cancel*), finished goods production, and raw material stock consumption.
- **Workers & Daily Attendance**: Worker profile directory, daily attendance tracking with multipliers (*Present = 1.0, Half-day = 0.5, Absent = 0.0*), and attendance summary metrics.
- **Payroll Processing**: Automated wage generation based on attendance multipliers, decimal working days precision, pending review, deletion, and disbursement marking.
- **Automated Financial Rollup**: Automated P&L summary combining sales revenue, worker payroll, material purchase costs, manual operating expenses, and net profit balance.
- **Store Settings & Marketing Integrations**: Store branding configuration, FB Pixel, GA4, GTM, Google OAuth, and Steadfast/Pathao Courier API keys setup.
- **Security & Role-Based Access Control**: Multi-user admin accounts with granular Spatie permissions and system audit logs.

---

## 8. Dependencies

### Key Frontend Packages (`frontend/package.json`)
- `next` (`15.0.3`): Core React App Router framework.
- `react` / `react-dom` (`^19.0.0`): React 19 UI engine.
- `@tanstack/react-query` (`^5.59.0`): Server state management & API caching.
- `axios` (`^1.7.7`): HTTP client with interceptors for Sanctum tokens.
- `tailwindcss` (`^3.4.1`) & `lucide-react` (`^0.462.0`): Styling engine and icons.
- `react-hook-form` (`^7.53.1`) & `zod` (`^3.23.8`): Schema validation and form state handling.
- `@radix-ui/*`: Accessible unstyled UI primitives (Dialog, Select, Checkbox, Toast, Dropdown Menu).

### Key Backend Packages (`backend/composer.json`)
- `laravel/framework` (`^11.0`): Backend PHP API framework.
- `laravel/sanctum` (`^4.0`): API token authentication for SPAs.
- `laravel/socialite` (`^5.0`): OAuth 2.0 social login integration.
- `spatie/laravel-permission` (`^6.9`): Role and granular permission management.
- `spatie/laravel-activitylog` (`^4.8`): System activity and audit log recorder.

---

## 9. Config & Environment

### Environment Variables Referenced
- **Frontend (`.env.example`)**: `NEXT_PUBLIC_API_URL`, `NEXT_PUBLIC_BKASH_APP_KEY`, `NEXT_PUBLIC_SSLCOMMERZ_STORE_ID`
- **Backend (`.env.example`)**: `APP_NAME`, `APP_ENV`, `APP_KEY`, `APP_DEBUG`, `APP_URL`, `LOG_CHANNEL`, `DB_CONNECTION`, `DB_HOST`, `DB_PORT`, `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`, `CACHE_DRIVER`, `QUEUE_CONNECTION`, `SESSION_DRIVER`, `SANCTUM_STATEFUL_DOMAINS`, `SANCTUM_TOKEN_EXPIRY`, `FRONTEND_URL`, `MAIL_MAILER`, `MAIL_HOST`, `MAIL_PORT`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_ENCRYPTION`, `MAIL_FROM_ADDRESS`

### Notable Config Files
- `frontend/next.config.js`: Static export config (`output: 'export'`, `trailingSlash: true`, `images.unoptimized: true`).
- `frontend/tailwind.config.ts`: Color tokens, glassmorphism utilities, animations, and container breakpoints.
- `backend/bootstrap/app.php`: Global API prefix `/api/v1` and Sanctum middleware registration.
- `backend/config/permission.php`: Spatie RBAC permission configuration.

---

## 10. Issues & Gaps

- **Static Export Image Optimization Limitation**: Because Next.js is configured for static cPanel deployment (`output: 'export'`), Next.js `<Image />` optimization is set to `unoptimized: true`. Product images rely on direct storage URLs.
- **Third-Party Payment Gateway Mock Stubs**: Online payment gateways (bKash, SSLCommerz) have UI and environment variable placeholders but default to Cash on Delivery / POS Cash in current active production build.
- **Manual cPanel Deployment Requirement**: Server hosting has no terminal/SSH access; updates must be uploaded via cPanel File Manager ready-to-extract `.zip` packages (`stylishcase_frontend_v37_cpanel.zip` and `stylishcase_backend_v37_cpanel.zip`).
