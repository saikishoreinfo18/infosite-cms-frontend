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

## 3) V2-only deploy (safe for production `/`)

Use this to deploy **only** to `/var/www/infoservices-v2` and restart only `infoservices-v2`.

Set password once in the shell:

```powershell
$env:V2_DEPLOY_PASSWORD = "YOUR_SERVER_PASSWORD"
```

Deploy latest local code to V2:

```powershell
python .\scripts\v2_sync_and_deploy.py
```

Rollback V2 to latest snapshot:

```powershell
python .\scripts\v2_sync_and_deploy.py --rollback
```

Rollback V2 to specific snapshot timestamp:

```powershell
python .\scripts\v2_sync_and_deploy.py --rollback --rollback-ts 20260429_091500
```
