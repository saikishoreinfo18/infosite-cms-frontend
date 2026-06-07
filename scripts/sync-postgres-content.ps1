param(
  [Parameter(Mandatory = $true)]
  [ValidateSet("pull", "push")]
  [string]$Direction,

  [Parameter(Mandatory = $true)]
  [string]$RemoteHost,

  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [string]$LocalProjectPath = "",
  [string]$LocalDatabaseUrl = ""
)

$ErrorActionPreference = "Stop"

$backend = Join-Path $PSScriptRoot "putty-ssh-backend.ps1"
. $backend

function Get-PgTool([string]$Name) {
  if ($env:OS -match "Windows") {
    foreach ($ver in @("17", "16")) {
      $p = "C:\Program Files\PostgreSQL\$ver\bin\$Name.exe"
      if (Test-Path $p) { return $p }
    }
  }
  return $Name
}

function Read-LocalDatabaseUrl {
  param([string]$Root, [string]$Override)
  if (-not [string]::IsNullOrWhiteSpace($Override)) { return $Override.Trim() }
  $envFile = Join-Path $Root ".env"
  if (-not (Test-Path $envFile)) {
    throw "Local .env not found and -LocalDatabaseUrl not provided."
  }
  foreach ($line in Get-Content $envFile) {
    if ($line -match '^\s*DATABASE_URL\s*=\s*(.+)\s*$') {
      $val = $Matches[1].Trim().Trim('"').Trim("'")
      if ($val -and -not $val.StartsWith("file:")) { return $val }
    }
  }
  throw "DATABASE_URL in .env must be a Postgres URL (not SQLite file:)."
}

if ([string]::IsNullOrWhiteSpace($LocalProjectPath)) {
  $LocalProjectPath = Split-Path -Parent $PSScriptRoot
}
$ResolvedLocalPath = (Resolve-Path $LocalProjectPath).Path
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$PgDump = Get-PgTool "pg_dump"
$Psql = Get-PgTool "psql"
$LocalDbUrl = Read-LocalDatabaseUrl -Root $ResolvedLocalPath -Override $LocalDatabaseUrl

$RemoteDumpPath = "/tmp/kinfo2-pg-$Direction-$Timestamp.sql"
$RemoteBackupPath = "/tmp/kinfo2-pg-backup-$Timestamp.dump"
$LocalDumpPath = Join-Path $env:TEMP "kinfo2-pg-$Direction-$Timestamp.sql"

Write-Host "Transport: $(if (Test-PuttySshPasswordMode) { 'PuTTY' } else { 'OpenSSH' })" -ForegroundColor Cyan
Write-Host "Local Postgres: $($LocalDbUrl -replace ':([^:@/]+)@', ':***@')"

if ($Direction -eq "pull") {
  $remotePull = @"
set -euo pipefail
cd '$RemotePath'
set -a; . ./.env; set +a
if [ -z "`${DATABASE_URL:-}" ]; then echo "FATAL: DATABASE_URL missing on server" >&2; exit 1; fi
systemctl stop pm2-infoservices
pg_dump --no-owner --no-acl --clean --if-exists -f '$RemoteDumpPath' "`$DATABASE_URL"
systemctl start pm2-infoservices
"@

  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remotePull -Label "pg-pull-dump"
  Invoke-ScpDownload -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDumpPath" -LocalPath $LocalDumpPath -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort

  Write-Host ">>> Restoring into local Postgres"
  & $Psql $LocalDbUrl -v ON_ERROR_STOP=1 -f $LocalDumpPath
  if ($LASTEXITCODE -ne 0) { throw "local psql restore failed" }

  $rm = "rm -f '$RemoteDumpPath'"
  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $rm -Label "pg-pull-cleanup"
  Remove-Item -Force $LocalDumpPath -ErrorAction SilentlyContinue
  Write-Host "Postgres pull completed."
  return
}

# push
Write-Host ">>> pg_dump local"
& $PgDump --no-owner --no-acl --clean --if-exists -f $LocalDumpPath $LocalDbUrl
if ($LASTEXITCODE -ne 0) { throw "local pg_dump failed" }

Invoke-ScpUpload -LocalPath $LocalDumpPath -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDumpPath" -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort

$remotePush = @"
set -euo pipefail
cd '$RemotePath'
set -a; . ./.env; set +a
if [ -z "`${DATABASE_URL:-}" ]; then echo "FATAL: DATABASE_URL missing on server" >&2; exit 1; fi
mkdir -p '$RemotePath/db-backups'
systemctl stop pm2-infoservices
sleep 2
pg_dump -Fc -f '$RemoteBackupPath' "`$DATABASE_URL"
psql "`$DATABASE_URL" -v ON_ERROR_STOP=1 -f '$RemoteDumpPath'
chown -R ${RemoteAppUser}:${RemoteAppUser} '$RemotePath'
rm -f '$RemoteDumpPath'
systemctl start pm2-infoservices
sleep 5
systemctl is-active pm2-infoservices
curl -sS -I --max-time 20 http://127.0.0.1/admin/login | head -n 6
"@

Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remotePush -Label "pg-push"
Remove-Item -Force $LocalDumpPath -ErrorAction SilentlyContinue
Write-Host "Postgres push completed. Backup: $RemoteBackupPath"
