# Mirfashion (UICS) — cPanel Single-Domain Deployment & Update Guide

This guide details how to deploy or update **Mirfashion** on cPanel (`mirfashion.shop`) **without requiring SSH / Terminal access**.

---

## 📁 Architecture Overview

On cPanel hosting (`mirfashion.shop`):
```text
/home/username/
├── mirfashion/                       <-- Backend engine (mirfashion_backend_cpanel.zip extracted here)
│   ├── app/
│   ├── bootstrap/
│   ├── config/
│   ├── database/
│   ├── routes/
│   ├── storage/
│   └── .env                          <-- Production Environment Config
│
└── public_html/                      <-- Frontend static export (mirfashion_frontend_cpanel.zip extracted here)
    ├── _next/
    ├── storage/                      <-- Symlink or rewrite to backend/storage/app/public
    ├── .htaccess                     <-- Apache URL Rewrite & Security Rules
    └── index.html
```

---

## 🚀 Part A: First-Time Deployment Guide

### Step 1: Create Database & User in cPanel
1. Log into your cPanel → **MySQL Databases**.
2. Create a new database (e.g., `username_mirfashion`).
3. Create a new MySQL User (e.g., `username_miruser`) with a strong password.
4. Add the user to the database with **ALL PRIVILEGES**.

### Step 2: Import Database SQL in phpMyAdmin
1. cPanel → **phpMyAdmin**.
2. Select your newly created database (`username_mirfashion`) from the left menu.
3. Click **Import** tab at the top.
4. Click **Choose File**, select `mirfashion_database.sql` (57.85 KB), and click **Go**.
5. All 67 tables will import cleanly without syntax or auto-increment errors.

### Step 3: Deploy Backend Engine (`mirfashion_backend_cpanel.zip`)
1. cPanel → **File Manager**.
2. Navigate to your root directory `/home/username/` (located **BESIDE `public_html`**, NOT inside it).
3. Upload `mirfashion_backend_cpanel.zip`.
4. Right-click and **Extract** it. It will create/extract into a folder named `mirfashion`.
5. Open `/home/username/mirfashion/.env` (or copy `.env.example` to `.env`):
   ```ini
   APP_NAME="Mirfashion"
   APP_ENV=production
   APP_DEBUG=false
   APP_URL=https://mirfashion.shop

   DB_CONNECTION=mysql
   DB_HOST=localhost
   DB_PORT=3306
   DB_DATABASE=username_mirfashion
   DB_USERNAME=username_miruser
   DB_PASSWORD="your_database_password"

   FRONTEND_URL=https://mirfashion.shop
   SANCTUM_STATEFUL_DOMAINS=mirfashion.shop,www.mirfashion.shop
   ```

### Step 4: Deploy Frontend Static Site (`mirfashion_frontend_cpanel.zip`)
1. cPanel → **File Manager** → navigate into `public_html/`.
2. Upload `mirfashion_frontend_cpanel.zip`.
3. Right-click and **Extract** directly into `public_html/`.
4. Ensure `.htaccess` is present in `public_html/` for proper SPA routing and security.

---

## 🔄 Part B: How to Update an Existing Site on cPanel

When updating an existing live site with new features or fixes:

### 1. Updating Frontend Only
1. Open cPanel → **File Manager** → `public_html/`.
2. Upload the new `mirfashion_frontend_cpanel.zip`.
3. Extract and overwrite existing files in `public_html/`.
4. Clear browser cache (`Ctrl + Shift + R`).

### 2. Updating Backend Code Only
1. Open cPanel → **File Manager** → `/home/username/mirfashion/`.
2. Upload the new `mirfashion_backend_cpanel.zip`.
3. Extract and overwrite existing files in `/home/username/mirfashion/`.
4. **Crucial**: Keep your existing `.env` file intact (do NOT delete your database credentials).

### 3. Updating Database Schema / Running Migrations
If a code update introduces new database tables or columns:
- **Option 1 (Automatic Web Migration Endpoint)**:
  Open your web browser and visit:
  `https://mirfashion.shop/api/v1/system/migrate?key=YOUR_SYSTEM_MIGRATE_KEY`
  (or log in as Super Admin and visit `/api/v1/system/migrate`).
- **Option 2 (phpMyAdmin Re-import)**:
  In phpMyAdmin, import the updated `mirfashion_database.sql`.

---

## ⚙️ Cron Job Setup (Queue Worker)

To enable background queue jobs (email notifications, courier status syncing, automated stock alerts):
1. cPanel → **Cron Jobs**.
2. Set frequency to **Every Minute** (`* * * * *`).
3. Command:
   ```bash
   php /home/username/mirfashion/artisan schedule:run >> /dev/null 2>&1
   ```

---

## 🔐 Default Admin Credentials

- **Email**: `admin@mirfashion.com`
- **Password**: `ChangeMe@2026!`
- **Login URL**: `https://mirfashion.shop/adminportal/superadmin/login`
