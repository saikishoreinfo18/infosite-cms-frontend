# Client Deployment Guide (SQLite)

Use this guide when production uses **SQLite** (not Postgres) and you need all content/design changes to reflect correctly.

## 1) Prerequisites

- Node.js and pnpm installed on server
- App path: `/var/www/infoservices`
- Service name: `pm2-infoservices`
- App user (example): `infoservices`

## 2) Pull Latest Code

```bash
cd /var/www/infoservices
git pull
pnpm install --frozen-lockfile
pnpm build
```

## 3) Replace SQLite DB

Copy the latest DB dump from your local `db/` folder to server and place it as:

- `/var/www/infoservices/payload.db`

Important after replacing DB:

```bash
rm -f /var/www/infoservices/payload.db-wal /var/www/infoservices/payload.db-shm
```

This prevents stale WAL/SHM files from overriding the new database state.

## 4) (Optional) Sync Media Folder

If content uses uploaded images/files, also sync:

- `/var/www/infoservices/media`

## 5) Fix Ownership

```bash
chown -R infoservices:infoservices /var/www/infoservices
```

## 6) Restart Service

```bash
systemctl restart pm2-infoservices
systemctl is-active pm2-infoservices
```

Expected status: `active`

## 7) Validate Live Routes

Check these pages in browser:

- `/`
- `/capability/ai-and-ml-services-v2`
- `/about-us`
- `/contact`
- `/admin/login`

## Fastest Recommended Method (From Local Machine)

From local project `payload-site/`, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-code-and-content.ps1 -RemoteHost "168.144.95.99"
```

This already handles:

- code deploy
- local DB verification
- DB push to server
- service restart and health checks

For SQLite deployments, this is usually sufficient.  
(`-RunRemoteEnsure` is mainly needed when production DB is Postgres.)
