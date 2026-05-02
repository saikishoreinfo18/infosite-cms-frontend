# Deploy & Sync Commands

Use these from `payload-site/` on your local machine.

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

From `payload-site/` (SSH key loaded for `root@` host):

```powershell
powershell -ExecutionPolicy Bypass -File .\scripts\deploy-code-and-content.ps1 `
  -RemoteHost "168.144.95.99"
```

Optional: `-IncludeMedia`, `-SkipLintBuild`, `-SkipCodeDeploy`, `-SkipDbVerify`.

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
