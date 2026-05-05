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

Optional: `-IncludeMedia`, `-SkipLintBuild`, `-SkipCodeDeploy`, `-SkipDbVerify`, `-RunRemoteEnsure` (after DB push, runs `remote-ensure-cms-content.ps1` on the server; requires `INFOSERVICES_SSH_PASSWORD`; use when live uses **PostgreSQL** so new pages and marketing/footer updates apply to the real DB).

## 1c) Verify local DB only

```bash
pnpm run db:verify
```

## 2) Content sync (SQLite + optional media)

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
