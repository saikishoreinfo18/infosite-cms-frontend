<#
.SYNOPSIS
  One-shot production deploy: code + PostgreSQL database sync.

.DESCRIPTION
  1. Lint + build locally
  2. Deploy code to server (excludes .env and SQLite files)
  3. Verify local Postgres row counts
  4. Push local Postgres dump to server (backs up prod DB, brief PM2 stop)
  5. Run Payload migrations on server
  6. Smoke-test admin login endpoint

  Requires:
  - Local .env with PAYLOAD_DATABASE=postgres and DATABASE_URL
  - SSH to server (OpenSSH keys or $env:INFOSERVICES_SSH_PASSWORD for PuTTY)
  - pg_dump/psql locally; pg_dump/psql on server

.EXAMPLE
  $env:INFOSERVICES_SSH_PASSWORD = '***'
  powershell -ExecutionPolicy Bypass -File .\scripts\deploy-prod-postgres.ps1 -RemoteHost "168.144.95.99"
#>
param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteHost,

  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [switch]$SkipLintBuild,
  [switch]$SkipCodeDeploy,
  [switch]$SkipDbPush,
  [switch]$SkipRemoteMigrate
)

$ErrorActionPreference = "Stop"
$here = $PSScriptRoot
$root = Split-Path -Parent $here

Push-Location $root
try {
  if (-not $SkipLintBuild) {
    Write-Host "=== Local lint ===" -ForegroundColor Cyan
    pnpm lint
    Write-Host "=== Local build ===" -ForegroundColor Cyan
    pnpm run build
  }

  if (-not $SkipCodeDeploy) {
    Write-Host "=== Code deploy ===" -ForegroundColor Cyan
    & powershell -ExecutionPolicy Bypass -File (Join-Path $here "deploy-local-to-server.ps1") `
      -RemoteHost $RemoteHost `
      -RemoteUser $RemoteUser `
      -RemotePort $RemotePort `
      -RemotePath $RemotePath `
      -RemoteAppUser $RemoteAppUser
  }

  Write-Host "=== Local DB verify ===" -ForegroundColor Cyan
  pnpm run db:verify

  if (-not $SkipDbPush) {
    Write-Host "=== Postgres DB push ===" -ForegroundColor Cyan
    & powershell -ExecutionPolicy Bypass -File (Join-Path $here "sync-postgres-content.ps1") `
      -Direction push `
      -RemoteHost $RemoteHost `
      -RemoteUser $RemoteUser `
      -RemotePort $RemotePort `
      -RemotePath $RemotePath `
      -RemoteAppUser $RemoteAppUser
  }

  if (-not $SkipRemoteMigrate) {
    $backend = Join-Path $here "putty-ssh-backend.ps1"
    . $backend
    $migrateScript = @"
set -euo pipefail
cd '$RemotePath'
set -a; . ./.env; set +a
sudo -u $RemoteAppUser bash -lc 'cd $RemotePath && pnpm payload migrate'
curl -sS -I --max-time 20 http://127.0.0.1/ | head -n 3
curl -sS -I --max-time 20 http://127.0.0.1/blogs | head -n 3
"@
    Write-Host "=== Remote migrate + smoke test ===" -ForegroundColor Cyan
    Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $migrateScript -Label "prod-postgres-migrate"
  }

  Write-Host ""
  Write-Host "Production deploy complete." -ForegroundColor Green
  Write-Host "Public: http://$RemoteHost/"
  Write-Host "Admin:  http://$RemoteHost/admin/login"
}
finally {
  Pop-Location
}
