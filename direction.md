# Stylish Case BD — Deployment Direction & Multi-Device Handoff

*Last Updated: 2026-12-13*  
*Purpose: Resume deployment, DNS/SSL launch, or future development from any device without losing context.*  
*Security Note: This repository is public. All real passwords, `.env` secrets, API keys, and tokens are intentionally omitted — manage them only inside `/home/stylishc/stylishcase/.env` and cPanel.*

---

## 1. Project & Live Hosting Snapshot

| Item | Current Value / Status |
| :--- | :--- |
| **Brand / Project** | Stylish Case BD (Mobile Accessories E-commerce & Operations — Organic Luxury Redesign) |
| **Repository** | `https://github.com/XhihabX/stylishcase.git` (`main` branch) |
| **Live Domain** | `https://stylishcasebd.com` (Registrar: **Hostinger**) |
| **Hosting Provider** | cPanel Shared Hosting on **MirHostBD** |
| **Server Public IP** | `43.246.200.234` |
| **cPanel User / Home** | `stylishc` (`/home/stylishc`) |
| **Backend Directory** | `/home/stylishc/stylishcase` (Laravel 11, PHP `8.2.35`, **25/25 PHPUnit Feature Tests / 143 assertions passing**) |
| **Frontend Directory** | `/home/stylishc/public_html` (Next.js 15.5.26 static export — **57/57 routes** + `/api` & `/storage` PHP bridges, WebP cutouts & compressed images, Open Graph + JSON-LD SEO) |
| **Database** | MySQL (`stylishc_store` — upgraded 70-table schema with 72 `DECIMAL` columns & 24 `UNIQUE`/index blocks) |
| **Codebase Status** | **100% Live Production Ready & Verified** (All 7 Critical + 13 High + Medium/Low audit items resolved, 25/25 PHPUnit tests, 57/57 static pages, Organic Luxury storefront, fixed direct-buy & checkout variant flow, Open Graph + `Organization`/`WebSite`/`Product` JSON-LD SEO, anti-enumeration auth, webhook `lockForUpdate`, and safe `.env`-preserving cPanel zips) |
| **Live Server Sync Needed** | Upload today's fresh `stylishcase_frontend_cpanel.zip` + `stylishcase_backend_cpanel.zip` and re-import upgraded `stylishcase_database.sql` (before adding real products) |
| **External Blocker** | **DNS `SERVFAIL` on MirHostBD nameservers** blocking public resolution & cPanel AutoSSL DCV (see Section 3) |

---

## 2. What Is Already Completed on the Live cPanel Server ✅

Do **not** re-run these unless doing a full wipe/reinstall:

1. **PHP Runtime & Extensions:**
   - PHP `8.2.35` active.
   - Required extensions enabled: `curl`, `mbstring`, `pdo_mysql`, `zip`, and **`fileinfo`** (enabled via **cPanel → Select PHP Version → Extensions**).
2. **Backend (`/home/stylishc/stylishcase`):**
   - Deployed from `backend/` in this repo.
   - All **91** production Composer dependencies installed & autoloader optimized.
   - Production `.env` configured for `https://stylishcasebd.com` (`APP_ENV=production`, `APP_DEBUG=false`, fresh `APP_KEY` and `SYSTEM_MIGRATE_KEY`, file permissions `chmod 600 .env`).
   - Writable directories created (`storage/framework/{cache/data,sessions,views}`, `storage/logs`, `storage/app/public`, `bootstrap/cache`, `resources/views`).
   - `php artisan storage:link`, `config:cache`, `route:cache`, and `view:cache` completed.
   - `php artisan stylishcase:production-check` passed all critical checks (`APP_DEBUG`, `APP_ENV`, `APP_KEY`, `APP_URL`, Database, File Cache, Storage). *(Optional `SENTRY_LARAVEL_DSN` warning can be ignored unless Sentry is added later.)*
3. **Database (`stylishc_store`):**
   - **Important before adding real products:** Drop old tables and re-import the upgraded `stylishcase_database.sql` (70 tables, 72 proper `DECIMAL(12,2)`/`DECIMAL(10,4)` columns, 24 `utf8mb4`-safe `UNIQUE` + performance index blocks, dynamic shipping defaults `৳70 / ৳130 / Free at ৳3,000`, Chart of Accounts, 49 permissions, Super Admin account, and Stylish Case BD CMS defaults).
   - Run `php artisan migrate --force` to confirm `Nothing to migrate.`
4. **Frontend (`/home/stylishc/public_html`):**
   - Upload and extract the latest `stylishcase_frontend_cpanel.zip` (57 static Next.js routes including `/track-order`, `/forgot-password`, `/reset-password`, branded `/_not-found`, `.htaccess` with dynamic `/orders/[id]` rewrite, `api/index.php`, `storage/index.php`, `robots.txt`, and `sitemap.xml` pre-baked for `https://stylishcasebd.com`).
   - Temporary clone & installer (`~/stylishcase-repo`, `~/stylishcase/composer.phar`) cleaned up.
5. **Live Server Verification Passed:**
   - Tested directly against server IP `43.246.200.234` with SNI (`curl -sk --resolve "stylishcasebd.com:443:43.246.200.234"`):
     - `/api/v1/health` → `{"database":"ok","cache":"ok","storage":"ok","environment":"production"}`
     - `/api/v1/storefront/config` → `{"success":true,"data":{"general":{"store_name":"Stylish Case BD",...}}}`

---

## 3. Active Blocker — Fix DNS & AutoSSL (Start Here!)

### What Is Happening
- `stylishcasebd.com` (registered at **Hostinger**) currently uses nameservers `NS1.MIRHOSTBD.NET` and `NS2.MIRHOSTBD.NET` (both resolve to `43.246.200.234`, `DNSSEC: unsigned`).
- When the internet (Google `8.8.8.8`, Cloudflare `1.1.1.1`, or cPanel AutoSSL) queries `43.246.200.234:53` for `stylishcasebd.com A`, MirHostBD's DNS server returns **`SERVFAIL`** instead of `43.246.200.234`.
- As a result, `stylishcasebd.com` cannot resolve in browsers and cPanel AutoSSL fails **Domain Control Validation (DCV)**.

### Fix Option A — Recommended & Fastest (Fix Yourself in 2 Minutes at Hostinger)
Bypass MirHostBD's broken nameserver by using **Hostinger's DNS**:
1. Log into **Hostinger → Domains → `stylishcasebd.com` → DNS / Nameservers**.
2. Switch nameservers back to **Hostinger Nameservers** (`ns1.dns-parking.com` and `ns2.dns-parking.com`).
3. Under **DNS Records**, delete any conflicting `@` / `www` `A` or `AAAA` records and add:
   - `A` | Name: `@` | Points to: `43.246.200.234`
   - `A` | Name: `www` | Points to: `43.246.200.234`
   - *(Optional for cPanel email)* `A` | Name: `mail` | Points to: `43.246.200.234`
   - *(Optional for cPanel email)* `MX` | Name: `@` | Mail server: `mail.stylishcasebd.com` | Priority: `0`
4. Wait ~10–15 minutes for DNS propagation, then verify from any terminal:
   ```bash
   dig +short A stylishcasebd.com
   # Expected output: 43.246.200.234
   ```
5. Once `43.246.200.234` appears, open **cPanel → SSL/TLS Status** and click **Run AutoSSL**.

### Fix Option B — Keep MirHostBD Nameservers
1. Check **cPanel → Zone Editor → `stylishcasebd.com` → Manage** (ensure `A` record points to `43.246.200.234`, or try **Actions → Reset DNS Zone**).
2. If `dig @43.246.200.234 A stylishcasebd.com` still returns `SERVFAIL`, contact **MirHostBD Support**:
   > *"Hi, my domain `stylishcasebd.com` uses `ns1.mirhostbd.net` / `ns2.mirhostbd.net`, but `43.246.200.234:53` returns `SERVFAIL` for `stylishcasebd.com` A queries (blocking AutoSSL). Please repair/reload the DNS zone for `stylishcasebd.com`."*

### Confirm Live Site After DNS + AutoSSL
```bash
curl -i https://stylishcasebd.com/api/v1/health
curl -s https://stylishcasebd.com/api/v1/storefront/config | head -c 300; echo ""
```

---

## 4. Immediate Post-Launch Checklist (Once HTTPS Opens)

1. **Admin Login & Password Change:**
   - Open `https://stylishcasebd.com/adminportal/superadmin/login` (use the initial Super Admin account created during setup).
   - Immediately change the Super Admin password under **Settings → Authentication**.
2. **Rotate MySQL Database Password:**
   - In **cPanel → Manage My Databases**, set a strong random password for the MySQL database user.
   - Update `DB_PASSWORD` inside `/home/stylishc/stylishcase/.env`.
   - Rebuild Laravel's config cache in cPanel Terminal:
     ```bash
     cd ~/stylishcase && php artisan config:cache
     ```
3. **Configure Storefront Content in Admin Portal:**
   - **Settings → Store Info:** Store phone, email, WhatsApp number, address, announcement bar, logo, and dynamic shipping fees (`Inside Dhaka`, `Outside Dhaka`, `Free Shipping Threshold`).
   - **Settings → Homepage & Banners:** Manage the 100% dynamic homepage sections (Hero banner, editorial promo grid, featured collections, lookbook, promo strips).
   - **Products & Categories:** Add mobile accessory categories (iPhone Case, Lens Protector, Samsung Case, Charger, Glass Protector, Accessories) and products with Phone Model + Color variants.
4. **Optional Integrations (inside `/home/stylishc/stylishcase/.env` or Admin Settings):**
   - **SMTP Email** (`MAIL_HOST`, `MAIL_USERNAME`, `MAIL_PASSWORD`) — required for Customer Forgot/Reset Password emails to deliver in production.
   - **Steadfast / Pathao / BD Courier API keys** + Webhook bearer token (`STEADFAST_WEBHOOK_TOKEN`) for automated COD settlement sync.
   - **Facebook Pixel / CAPI** (configured via Admin → Settings → Marketing Analytics; loaded dynamically by `<FacebookPixel />`).
   - After any `.env` edit, always run: `cd ~/stylishcase && php artisan config:cache`
5. **Recommended Production Cron Jobs (cPanel → Cron Jobs):**
   - **Laravel Scheduler (every minute `* * * * *`):**
     ```bash
     cd /home/stylishc/stylishcase && /usr/local/bin/php artisan schedule:run >> /dev/null 2>&1
     ```
   - **Daily Automated MySQL Backup (daily at 3:00 AM `0 3 * * *`):**
     ```bash
     mkdir -p /home/stylishc/db_backups && mysqldump --single-transaction -u stylishc_user -p'YOUR_DB_PASSWORD' stylishc_store | gzip > /home/stylishc/db_backups/stylishc_$(date +\%F).sql.gz && find /home/stylishc/db_backups -name "*.sql.gz" -mtime +14 -delete
     ```

---

## 5. Working on Another Device & Deploying Future Updates

### Setting Up a New Computer
1. Clone this repository:
   ```bash
   git clone https://github.com/XhihabX/stylishcase.git
   cd stylishcase
   ```
2. Read the core project context files first (required by `.agents/rules/operational-rules.md`):
   - `direction.md` (this file)
   - `docs/ARCHITECTURE.md`
   - `docs/CHANGELOG.md` (top entries)
3. Local development setup:
   - **Backend:** `cd backend && composer install && cp .env.example .env && php artisan key:generate && php artisan serve`
   - **Frontend:** `cd frontend && npm install && npm run dev`

### Deploying Frontend Updates to cPanel
1. Make sure `next dev` is **stopped** before building (avoids `.next/` collision).
2. Clean & export static build locally, then rebuild cPanel zips:
   ```bash
   cd frontend && rm -rf .next out && npm run build
   cd .. && python3 build_cpanel_zips.py
   ```
3. Upload the freshly built `stylishcase_frontend_cpanel.zip` into `/home/stylishc/public_html` via **cPanel File Manager**, then run in **cPanel Terminal**:
   ```bash
   cd ~/public_html
   unzip -o stylishcase_frontend_cpanel.zip
   rm -f stylishcase_frontend_cpanel.zip
   ```
   *(No manual `sed` needed anymore — `frontend/.env.production` bakes `https://stylishcasebd.com` into `robots.txt` and `sitemap.xml` automatically during `npm run build`.)*

### Deploying Backend Updates to cPanel
1. Push backend commits to GitHub (`origin/main`).
2. In **cPanel Terminal**, pull into a temp folder and sync `backend/` into `~/stylishcase` **without overwriting `.env` or `storage/`**:
   ```bash
   git clone --depth 1 https://github.com/XhihabX/stylishcase.git ~/stylishcase-update
   rsync -av --exclude='.env' --exclude='storage/' --exclude='vendor/' --exclude='bootstrap/cache/' ~/stylishcase-update/backend/ ~/stylishcase/
   rm -rf ~/stylishcase-update
   cd ~/stylishcase
   php artisan migrate --force
   php artisan config:cache
   php artisan route:cache
   php artisan view:cache
   ```
   *(If `composer.json` / `composer.lock` changed, re-run Composer with `--no-dev --optimize-autoloader --no-interaction`.)*
