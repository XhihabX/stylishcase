# Stylish Case BD — Production Readiness Audit Report

**Audit Date:** December 1, 2026  
**Target Platform:** Stylish Case BD — Mobile Accessories E-Commerce & Operations Platform (UICS)  
**Backend:** Laravel 11.0 (PHP 8.2/8.3)  
**Frontend:** Next.js 15.0.3 (App Router, React 19, TypeScript 5, Static Export)  
**Database:** MySQL 8.0 / MariaDB (`utf8mb4_unicode_ci`, 70 tables)  
**Payment Mode:** Cash on Delivery (COD)  
**Hosting Architecture:** Domain-Agnostic Single-Domain cPanel Shared Hosting  

---

## 1. Executive Summary

| Area | Status | Summary of Verified Controls |
| :--- | :--- | :--- |
| **1. Security & Secrets** | **PASS** | Zero committed API keys or `APP_KEY` anywhere in repo. All unauthenticated public PHP backdoors (`run_migrations.php`, `install.php`, `migrate.php`, `run-artisan.php`, `clear-cache.php`, `fix_images.php`, `phpcheck.php`, `fix_env.php`, `/run-migrations`) permanently deleted. `build_cpanel_zips.py` blocks `.env` and stray public PHP files. |
| **2. Auth & RBAC Isolation** | **PASS** | `Gate::before` restricted strictly to active `super_admin` role. `AuthService` rejects inactive accounts, blocks storefront customers from admin login, removes empty-DB auto-admin creation, and enforces 5-attempt lockout. `/dashboard/*` requires `can:dashboard.view`; `/returns` ownership enforced in `ReturnController`. |
| **3. Error Handling & Sandbox** | **PASS** | `bootstrap/app.php` masks 500 stack traces when `APP_DEBUG=false`. `routes/web.php` and `frontend/public/storage/index.php` enforce strict `realpath()` prefix containment. CMS HTML sanitized via `isomorphic-dompurify`. |
| **4. Business Logic & COD Flow** | **PASS** | Server-side checkout pricing/shipping/coupon recalculation (`OrderService`), transactional stock locking (`lockForUpdate`), fixed customer confirmation email lookup, clean COD-only checkout UI, instant `nav_categories` cache invalidation on admin category edits. |
| **5. cPanel Hosting & Media** | **PASS** | Domain-agnostic runtime API resolver (`window.location.origin + '/api/v1'`), cPanel `/api` and `/storage` PHP bridges (zero SSH/symlink required), forced HTTPS in `.htaccess` with AutoSSL pass-through, dynamic `/products/item/index.html` fallback for newly added products. |
| **6. Branding & Clean Catalog** | **PASS** | 100% Stylish Case BD mobile accessories branding; zero legacy clothing copy, fake phone numbers, or fake follower counts. Clean `stylishcase_database.sql` starts with 0 categories, 0 products, 0 orders, and 1 Super Admin account (`superadmin@stylishcase.com`). |

---

## 2. Pre-Launch Operational Checklist (Action Required by Site Owner)

1. **Rotate Previously Exposed Credentials:** Because old Steadfast, BD Courier, and `APP_KEY` values existed in earlier Git commits before this cleanup, generate fresh keys in your own Steadfast & BD Courier merchant portals and a fresh `APP_KEY` (`php artisan key:generate --show` or 32-byte base64) for `backend/.env`.
2. **Configure Live Domain in `.env` Once Purchased:**
   - In `backend/.env`: set `APP_URL`, `FRONTEND_URL`, `ADMIN_URL`, `SANCTUM_STATEFUL_DOMAINS`, MySQL credentials, SMTP credentials, `SYSTEM_MIGRATE_KEY`, and courier API keys.
   - In `frontend/.env.production`: set `NEXT_PUBLIC_SITE_URL=https://your-final-domain.com` and rebuild (`npm run build`) + repack (`python build_cpanel_zips.py`) so `sitemap.xml` and `robots.txt` match your domain.
3. **Configure Store Contact & Social Info in Admin Portal:** Log into `/adminportal/superadmin/login` as `superadmin@stylishcase.com`, go to **Settings**, and add your real Hotline Phone, WhatsApp Number, Email, Logo, Facebook Page URL, and Courier keys.
4. **Add Categories & Products:** Create your mobile accessory categories (e.g., iPhone Cases, Samsung Cases, Lens Protectors, Chargers) and products in Admin — they will appear immediately on the storefront.
5. **Run Live End-to-End Smoke Test:** Place a real COD test order on mobile, confirm it in Admin, test Steadfast booking + 3"x3" label printing, and verify a cPanel phpMyAdmin database backup.

---

## 3. Final Verdict

### **READY FOR PRODUCTION LAUNCH (COD + cPanel)**
