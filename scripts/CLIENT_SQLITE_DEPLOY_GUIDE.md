# Client Deployment Guide (SQLite)

Use this guide when production uses **SQLite** (not Postgres) and you need all content/design changes to reflect correctly.

## 1) Prerequisites

- Node.js and pnpm installed on server
- App path: `/var/www/infoservices`
- Service name: `pm2-infoservices` (legacy) or PM2 app `infoservices` (client UAT)
- App user (example): `infoservices` / `ubuntu` on UAT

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

**Client auto-deploy (vendor workflow):** commit the binary file as `db/payload.db` in git. The client pipeline installs it on the server — you do **not** need to SCP the DB to UAT yourself.

## 4) (Optional) Sync Media Folder

If content uses uploaded images/files, also sync:

- `/var/www/infoservices/media`

For **client UAT**, pull media to your machine for local preview only. Do **not** push `media/` back over SSH.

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

## 8) (Optional) Configure AI Chat Bot

The home AI search strip and the global floating chat bubble both call
`/api/chat`, which proxies to a Lambda endpoint. The default upstream is
hardcoded so the chat works out of the box, but you can override it by
exporting:

```bash
LAMBDA_CHAT_URL=https://your-lambda-url.example.com/api/chat
```

Place the value in the same `.env` (or `pm2 ecosystem` file) you use for the
rest of the app, then restart the service:

```bash
systemctl restart pm2-infoservices
```

Verify the route responds:

```bash
curl -s -X POST http://127.0.0.1:3000/api/chat \
  -H 'content-type: application/json' \
  -d '{"prompt":"Hello"}'
```

Expected: a JSON body of the form `{"reply":"…"}`.

---

## Vendor workflow: client UAT → local → git (`db/payload.db`)

Use this when the client edits content in admin on **UAT** (`cms-uat.infoservices.com`) and you need their latest SQLite state before merging your code/CMS changes.

**Do not** push DB or media to UAT over SSH. Hand off via git only.

| Step | Action |
|------|--------|
| 1 | Pull DB (+ media if needed) from UAT |
| 2 | Develop locally on that DB |
| 3 | Copy merged DB to `db/payload.db` |
| 4 | `git commit` + `git push` — client auto-deploy installs `db/payload.db` |

### Pull from UAT (PowerShell, from `payload-site/`)

```powershell
$env:INFOSERVICES_SSH_PASSWORD = '<session password>'
# First time on a machine — accept host key for PuTTY batch mode:
$env:INFOSERVICES_PUTTY_HOSTKEY = 'ssh-ed25519 255 SHA256:aFKsC5miPqcilIJx+hPlJbonsK49HP1IOzXT5It2WEE'

# Optional: compare media file counts before pull
powershell -ExecutionPolicy Bypass -File .\scripts\compare-uat-media.ps1

# Pull DB (WAL-safe bundle) and write db/payload.db; add -IncludeMedia if compare step recommended it
powershell -ExecutionPolicy Bypass -File .\scripts\pull-uat-content.ps1 -IncludeMedia
```

UAT details:

- SSH: `vendoradmin@cms-uat.infoservices.com`
- App path: `/var/www/infoservices`
- DB file: `/var/www/infoservices/payload.db`
- `vendoradmin` has **no sudo**; pull uses a **WAL bundle** (`payload.db` + `-wal` + `-shm`) and checkpoints locally (no service stop).

Stop local `pnpm dev` before pull if `payload.db` is locked on Windows.

### After local changes

```powershell
sqlite3 payload.db ".backup 'db/payload.db'"
sqlite3 db/payload.db "PRAGMA integrity_check;"
pnpm run db:verify
git add db/payload.db
git commit -m "chore(db): sync UAT CMS state and vendor updates"
git push
```

### What not to do on client UAT

- `sync-content.ps1 -Direction push` (overwrites client DB outside their pipeline)
- `deploy-code-and-content.ps1` against UAT (includes SSH DB push)
- Pushing local `media/` to the server

---

## Legacy: direct SSH deploy (internal server)

From local project `payload-site/`, run:

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-code-and-content.ps1 -RemoteHost "168.144.95.99"
```

This handles code deploy, local DB verification, DB push over SSH, and service restart.

For **client UAT + git handoff**, use the vendor workflow above instead of this script.
