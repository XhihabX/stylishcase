# 🚀 Mirfashion Production Deployment & Rollback Checklist

Follow this checklist before releasing updates to the production cPanel environment.

---

## 📋 Pre-Deployment Safety Checklist

- [ ] **Step 1: Run Automated Logic Tests**
  Run all money-critical unit & feature tests locally:
  ```bash
  cd backend
  php artisan test
  ```
  *Do not proceed if any test fails.*

- [ ] **Step 2: Generate Pre-Deploy Snapshot**
  Execute the pre-deployment backup command on the server or local environment:
  ```bash
  php artisan backup:pre-deploy
  ```
  This creates a timestamped SQL dump and codebase snapshot in `storage/app/pre-deploy-backups/` outside the public web root.

- [ ] **Step 3: Build Static Frontend Export**
  ```bash
  cd frontend
  npm run build
  ```
  Ensure the build completes with 0 errors and populates `frontend/out/`.

- [ ] **Step 4: Compress Production Archives**
  Package the backend and frontend into deployment archives (`backend.zip` and `frontend.zip`).

---

## 📦 Deployment Execution (cPanel)

- [ ] **Backend Upload**:
  1. Log into cPanel File Manager.
  2. Upload `backend.zip` into the backend directory outside `public_html`.
  3. Extract contents and overwrite updated files.
  4. Run pending migrations via cPanel Terminal or Artisan runner:
     ```bash
     php artisan migrate --force
     ```

- [ ] **Frontend Upload**:
  1. Upload `frontend.zip` into `public_html/`.
  2. Extract files into `public_html/`.
  3. Ensure `.htaccess` SPA rewrite rules remain active.

---

## 🧪 Post-Deployment Verification

- [ ] Open the storefront (`https://your-domain.com`) in an incognito window.
- [ ] Test admin authentication and check the Financial Command Center (`/adminportal/superadmin/finance`).
- [ ] Place a test order or execute a test POS transaction to confirm double-entry accounting triggers cleanly.

---

## ⏪ Rollback Procedure (If Emergency Undo is Needed)

If a deployment causes production errors:
1. **Restore Codebase**: Open cPanel File Manager, navigate to `storage/app/pre-deploy-backups/`, locate the latest `pre_deploy_snapshot_YYYYMMDD_HHMMSS.zip`, and extract the `code/` folder back over your backend directory.
2. **Restore Database**: Open phpMyAdmin in cPanel, select your production database, drop all tables, and import `pre_deploy_database.sql` from the backup snapshot archive.
3. Clear Laravel cache:
   ```bash
   php artisan config:clear
   php artisan cache:clear
   ```
