# Deploy & Sync Commands

Use these from `payload-site/` on your local machine.

**Windows + password SSH (PuTTY):** if OpenSSH fails KEX against the server, set `$env:INFOSERVICES_SSH_PASSWORD` before running the same scripts below. `deploy-local-to-server.ps1` and `sync-content.ps1` then use **PuTTY** `pscp`/`plink` instead of `scp`/`ssh`. Install PuTTY (default path). Unset the variable to use OpenSSH + keys again.

```powershell
$env:INFOSERVICES_SSH_PASSWORD = 'your-password'
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-local-to-server.ps1 -RemoteHost "168.144.95.99"
Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
```

## 1) Code deploy: Local -> Server

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-local-to-server.ps1 `
  -RemoteHost "168.144.95.99"
```

Optional flags:

- `-RemoteUser "root"`
- `-RemotePort 22`
- `-RemotePath "/var/www/infoservices"`
- `-RemoteAppUser "infoservices"`
- `-SkipInstall`
- `-SkipBuild`
- `-NoRestart`

## 1b) One-shot: code deploy + DB check + DB push

From `payload-site/` (SSH keys **or** `INFOSERVICES_SSH_PASSWORD` for PuTTY):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-code-and-content.ps1 `
  -RemoteHost "168.144.95.99"
```

Optional: `-IncludeMedia`, `-SkipLintBuild`, `-SkipCodeDeploy`, `-SkipDbVerify`, `-RunRemoteEnsure` (after DB push, runs `remote-ensure-cms-content.ps1` on the server — marketing, about-us, Excel audit fixes, case studies, blog parity, redirects).

After code changes, run locally before push:

```bash
pnpm cms:apply-prod-content
pnpm run db:verify
```

Full production runbook (QA fixes): [docs/PROD_DEPLOY_QA_FIXES.md](../docs/PROD_DEPLOY_QA_FIXES.md)

## 1c) Verify local DB only

```bash
pnpm run db:verify
```

## 2) Content sync — PostgreSQL (recommended)

When local `.env` uses `PAYLOAD_DATABASE=postgres`, push/pull the live Postgres database (not `payload.db`):

```powershell
# Push local Postgres -> server (stops PM2 briefly, backs up prod DB first)
powershell -ExecutionPolicy Bypass -File .\scripts\sync-postgres-content.ps1 `
  -Direction push `
  -RemoteHost "168.144.95.99"

# Pull server Postgres -> local
powershell -ExecutionPolicy Bypass -File .\scripts\sync-postgres-content.ps1 `
  -Direction pull `
  -RemoteHost "168.144.95.99"
```

Requires `pg_dump` / `psql` locally (PostgreSQL 17 install on Windows) and the same tools on the server. Server `.env` must already have `PAYLOAD_DATABASE=postgres` and `DATABASE_URL`.

### One-shot: code + Postgres DB (production cutover)

```powershell
$env:INFOSERVICES_SSH_PASSWORD = 'your-password'   # if using PuTTY
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-prod-postgres.ps1 `
  -RemoteHost "168.144.95.99"
```

This runs lint/build, deploys code, verifies local DB counts, pushes Postgres (`sync-postgres-content.ps1`), runs `pnpm payload migrate` on the server, and smoke-tests `/` and `/blogs`.

**Pre-flight on server:** confirm `/var/www/infoservices/.env` has `PAYLOAD_DATABASE=postgres` and a valid `DATABASE_URL` (not `file:./payload.db`).

## 2b) Content sync (SQLite + optional media) — legacy

### Pull server content -> local

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-content.ps1 `
  -Direction pull `
  -RemoteHost "168.144.95.99" `
  -IncludeMedia
```

### Push local content -> server

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\sync-content.ps1 `
  -Direction push `
  -RemoteHost "168.144.95.99" `
  -IncludeMedia
```

## Notes

- These scripts intentionally do **not** copy `.env`.
- `deploy-local-to-server.ps1` excludes `.env`, `node_modules`, `.next`, and SQLite db files.
- `sync-content.ps1` stops app briefly while copying `payload.db` to avoid file-lock/corruption issues.

When replacing `payload.db` manually on the server, delete stale `payload.db-wal` and `payload.db-shm` before restarting the app so the new database is not corrupted by an old WAL.

## 3) Live uses PostgreSQL (or DB push did not update content)

If production `.env` sets `PAYLOAD_DATABASE=postgres` (or otherwise does not read `payload.db`), **copying `payload.db` from your laptop does not change what the site serves**. Symptoms: new pages 404, contact/footer/about unchanged while your local SQLite looks correct.

From `payload-site/`, run the ensure scripts **on the server** (they use the server’s `.env` and DB):

```powershell
$env:INFOSERVICES_SSH_PASSWORD = '***'
powershell -ExecutionPolicy Bypass -File .\scripts\remote-ensure-cms-content.ps1 -RemoteHost "168.144.95.99"
Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
```

That runs `ensureAiMlServicesV2Page`, `ensureMarketingPagesAndLinks` (contact + footer + nav), and `refreshAboutUsPage`, then restarts PM2.

Alternatively SSH in and run the same `pnpm exec tsx …` commands as `infoservices` from `/var/www/infoservices` after `set -a; . ./.env; set +a`.
