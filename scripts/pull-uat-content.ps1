# Pull SQLite (+ optional media) from client UAT into local project.
# Does NOT push DB or media back — ship db/payload.db via git for client auto-deploy.
#
# Usage (from payload-site/):
#   $env:INFOSERVICES_SSH_PASSWORD = '<password>'
#   $env:INFOSERVICES_PUTTY_HOSTKEY = 'ssh-ed25519 255 SHA256:...'   # first-time PuTTY batch
#   powershell -ExecutionPolicy Bypass -File .\scripts\pull-uat-content.ps1
#   powershell -ExecutionPolicy Bypass -File .\scripts\pull-uat-content.ps1 -IncludeMedia
#
# Optional: run .\scripts\compare-uat-media.ps1 first to see if -IncludeMedia is needed.

param(
  [string]$RemoteHost = "cms-uat.infoservices.com",
  [string]$RemoteUser = "vendoradmin",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [switch]$IncludeMedia,
  [switch]$SkipMediaCompare
)

$ErrorActionPreference = "Stop"
$here = $PSScriptRoot

if ([string]::IsNullOrWhiteSpace($env:INFOSERVICES_SSH_PASSWORD)) {
  throw "Set INFOSERVICES_SSH_PASSWORD for this session (never commit it)."
}

if ([string]::IsNullOrWhiteSpace($env:INFOSERVICES_PUTTY_HOSTKEY)) {
  Write-Host "Tip: set INFOSERVICES_PUTTY_HOSTKEY for PuTTY batch mode on new hosts." -ForegroundColor Yellow
}

if (-not $SkipMediaCompare -and -not $IncludeMedia) {
  Write-Host "=== Media compare (remote vs local) ===" -ForegroundColor Cyan
  & powershell -ExecutionPolicy Bypass -File (Join-Path $here "compare-uat-media.ps1") `
    -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -RemotePath $RemotePath
  $includeFromCompare = $env:UAT_MEDIA_PULL_RECOMMENDED -eq "1"
  if ($includeFromCompare) {
    Write-Host "Including media (remote has more files than local)." -ForegroundColor Cyan
    $IncludeMedia = $true
  }
}

$mediaArg = @()
if ($IncludeMedia) { $mediaArg = @("-IncludeMedia") }

Write-Host "=== Pull UAT DB (sqliteBackup, no service stop) ===" -ForegroundColor Cyan
& powershell -ExecutionPolicy Bypass -File (Join-Path $here "sync-content.ps1") `
  -Direction pull `
  -RemoteHost $RemoteHost `
  -RemoteUser $RemoteUser `
  -RemotePort $RemotePort `
  -RemotePath $RemotePath `
  -PullMethod sqliteBackup `
  -CopyToDbFolder `
  @mediaArg

Write-Host "=== db:verify ===" -ForegroundColor Cyan
Push-Location (Split-Path -Parent $here)
try {
  pnpm run db:verify
}
finally {
  Pop-Location
}

Write-Host "=== Done ===" -ForegroundColor Green
Write-Host "Local: payload.db and db/payload.db (git handoff). Commit db/payload.db; do not sync-content push to UAT."
