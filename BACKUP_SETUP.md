# Stylish Case BD Backup Configuration & Recovery Guide

## 1. Automated Database Backup (cPanel)

1. Log into your cPanel Control Panel.
2. Go to: **Backup** → **Backup Wizard** → **Configure Backup**.
3. Enable **Daily Automated Backups**.
4. Set retention: Keep last 30 daily backups.

## 2. Manual Database Backup (SSH / Terminal)

Run the following command:
```bash
mysqldump -u [db_user] -p [db_name] > stylishcase_backup_$(date +%Y%m%d).sql
```

## 3. Daily Files & Storage Backup
Ensure the following directories are backed up daily:
- MySQL database dump (`.sql`)
- `backend/storage/app/` (Product images, media, uploads)
- `.env` file (stored securely, outside git)

## 4. Disaster Recovery Targets
- Database restore time: < 15 minutes
- Full system restore time: < 1 hour
