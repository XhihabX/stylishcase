# Stylish Case BD — cPanel Production Deployment & Rollback Checklist

Single-domain cPanel shared hosting deployment guide (no terminal/SSH required). Works on **any live domain**.

---

## 1. Pre-Deployment Preparation (Local)

- [ ] **Set your final live domain (once purchased)** in `frontend/.env.production`:
  ```env
  NEXT_PUBLIC_SITE_URL=https://your-domain.com
  ```
- [ ] **Build the static frontend export:**
  ```bash
  cd frontend
  npm run build
  ```
  Confirm **0 errors** and verify `frontend/out/` is populated.
- [ ] **Ensure Laravel vendor dependencies exist in `backend/vendor/`** (run `composer install --no-dev --optimize-autoloader` locally if not yet installed).
- [ ] **Generate clean cPanel upload archives:**
  ```bash
  python build_cpanel_zips.py
  ```
  This generates:
  - `stylishcase_frontend_cpanel.zip` (for `public_html/`)
  - `stylishcase_backend_cpanel.zip` (for `/home/<cpanel_user>/stylishcase/`)

---

## 2. cPanel Upload & Configuration (No Terminal Needed)

### Step A — Create MySQL Database & Import Clean Schema
1. In cPanel → **MySQL Databases**, create a new database + database user with **ALL PRIVILEGES**.
2. Open **phpMyAdmin**, select the new database, click **Import**, and upload [stylishcase_database.sql](file:///d:/Projects/Stylish%20Case/stylishcase_database.sql).
   - Starts with **0 categories, 0 products, 0 orders** (blank catalog) and 1 Super Admin account (`superadmin@stylishcase.com`).

### Step B — Upload & Configure Backend (Beside `public_html`)
1. Open cPanel **File Manager** → go to your home folder `/home/<cpanel_user>/` (one level **above** `public_html`).
2. Create folder `stylishcase` and upload `stylishcase_backend_cpanel.zip` into `/home/<cpanel_user>/stylishcase/`.
3. Extract the zip inside `/home/<cpanel_user>/stylishcase/`.
4. Copy `.env.example` to `.env` inside `/home/<cpanel_user>/stylishcase/` and fill in:
   - `APP_KEY=` *(generate a fresh 32-byte base64 key, e.g. `base64:...`)*
   - `APP_URL=https://your-domain.com`
   - `FRONTEND_URL=https://your-domain.com`
   - `ADMIN_URL=https://your-domain.com`
   - `SANCTUM_STATEFUL_DOMAINS=your-domain.com,www.your-domain.com`
   - `DB_DATABASE`, `DB_USERNAME`, `DB_PASSWORD`
   - `SYSTEM_MIGRATE_KEY` *(strong random secret string)*
   - `MAIL_*` *(your cPanel email SMTP settings)*
   - `STEADFAST_*` & `BDCOURIER_API_KEY` *(your own fresh merchant API keys)*
5. Ensure `/home/<cpanel_user>/stylishcase/storage/` and `bootstrap/cache/` are writable (`755` or `775`).

### Step C — Upload Frontend (Inside `public_html`)
1. Go to `public_html/` in cPanel File Manager.
2. Upload and extract `stylishcase_frontend_cpanel.zip` directly inside `public_html/`.
3. Verify these files exist inside `public_html/`:
   - `.htaccess` (HTTPS redirect + Next.js static routes + `/products/item/index.html` fallback)
   - `api/index.php` and `api/.htaccess` (bridges `/api/v1/*` to `../stylishcase/public/index.php`)
   - `storage/index.php` and `storage/.htaccess` (streams uploaded product images from `../stylishcase/storage/app/public/` — no symlink required)
4. Enable **AutoSSL / Let's Encrypt** in cPanel SSL/TLS Status.

### Step D — Optional cPanel Cron Job (Recommended for Scheduled Tasks & Queues)
In cPanel → **Cron Jobs**, add a once-per-minute job:
```bash
* * * * * /usr/local/bin/php /home/<cpanel_user>/stylishcase/artisan schedule:run >> /dev/null 2>&1
```

---

## 3. Post-Launch Verification

- [ ] Visit `https://your-domain.com/api/v1/health` → confirm `database: ok`, `cache: ok`, `storage: ok`.
- [ ] Visit `https://your-domain.com/adminportal/superadmin/login` and log in as `superadmin@stylishcase.com`.
- [ ] Go to **Settings** → configure your Store Hotline, WhatsApp number, Logo, Facebook Page URL, and Courier keys.
- [ ] Add your first mobile accessory category and product (with an uploaded photo) → confirm it appears immediately on `https://your-domain.com` and the uploaded image loads cleanly.
- [ ] Place a real COD test order from a mobile phone, verify it appears in Admin Orders, and test Steadfast dispatch + label print.

---

## 4. Rollback Procedure

1. Export a backup of your database from cPanel **phpMyAdmin** before any future update.
2. Keep a copy of your previous `public_html/` and `stylishcase/` folders (or use `php artisan backup:run-daily`).
3. To roll back, restore the previous files and re-import the pre-update SQL dump in phpMyAdmin.
