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
  [switch]$IncludeMedia
)

$ErrorActionPreference = "Stop"

$backend = Join-Path $PSScriptRoot "putty-ssh-backend.ps1"
. $backend

function Invoke-CheckedCommand {
  param(
    [string]$Exe,
    [string[]]$CmdArgs
  )

  Write-Host ">>> $Exe $($CmdArgs -join ' ')"
  & $Exe @CmdArgs
  if ($LASTEXITCODE -ne 0) {
    throw "Command failed: $Exe $($CmdArgs -join ' ')"
  }
}

if ([string]::IsNullOrWhiteSpace($LocalProjectPath)) {
  $LocalProjectPath = Split-Path -Parent $PSScriptRoot
}

$ResolvedLocalPath = (Resolve-Path $LocalProjectPath).Path
$LocalDbPath = Join-Path $ResolvedLocalPath "payload.db"
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"

if (Test-PuttySshPasswordMode) {
  Write-Host "Transport: PuTTY (INFOSERVICES_SSH_PASSWORD set)" -ForegroundColor Cyan
}
else {
  Write-Host "Transport: OpenSSH scp/ssh" -ForegroundColor Cyan
}

$RemoteDbExport = "/tmp/payload-db-export-$Timestamp.db"
$RemoteDbImport = "/tmp/payload-db-import-$Timestamp.db"
$RemoteMediaTar = "/tmp/payload-media-sync-$Timestamp.tar.gz"
$LocalTempMediaTar = Join-Path $env:TEMP "payload-media-sync-$Timestamp.tar.gz"

if ($Direction -eq "pull") {
  $remotePullScript = @"
set -euo pipefail
systemctl stop pm2-infoservices
cp '$RemotePath/payload.db' '$RemoteDbExport'
if [ -d '$RemotePath/media' ] && [ '$($IncludeMedia.IsPresent)' = 'True' ]; then
  tar -czf '$RemoteMediaTar' -C '$RemotePath' media
fi
systemctl start pm2-infoservices
"@

  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remotePullScript -Label "pull-prep"

  Invoke-ScpDownload -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDbExport" -LocalPath $LocalDbPath -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort

  if ($IncludeMedia) {
    Invoke-ScpDownload -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteMediaTar" -LocalPath $LocalTempMediaTar -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort

    if (Test-Path (Join-Path $ResolvedLocalPath "media")) {
      Remove-Item -Recurse -Force (Join-Path $ResolvedLocalPath "media")
    }

    Invoke-CheckedCommand -Exe "tar" -CmdArgs @(
      "-xzf", $LocalTempMediaTar,
      "-C", $ResolvedLocalPath
    )
    Remove-Item -Force $LocalTempMediaTar
  }

  $rmScript = "rm -f '$RemoteDbExport' '$RemoteMediaTar'"
  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $rmScript -Label "pull-cleanup"

  Write-Host "Pull completed successfully."
  return
}

# push
if (-not (Test-Path $LocalDbPath)) {
  throw "Local SQLite file not found: $LocalDbPath"
}

$dbCopy = Join-Path $env:TEMP "payload-db-upload-$Timestamp.db"
Copy-Item -LiteralPath $LocalDbPath -Destination $dbCopy -Force
try {
  Invoke-ScpUpload -LocalPath $dbCopy -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDbImport" -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort
}
finally {
  Remove-Item -LiteralPath $dbCopy -Force -ErrorAction SilentlyContinue
}

if ($IncludeMedia) {
  $LocalMediaPath = Join-Path $ResolvedLocalPath "media"
  if (-not (Test-Path $LocalMediaPath)) {
    throw "IncludeMedia was requested but local media folder was not found: $LocalMediaPath"
  }

  if (Test-Path $LocalTempMediaTar) {
    Remove-Item -Force $LocalTempMediaTar
  }

  Invoke-CheckedCommand -Exe "tar" -CmdArgs @(
    "-czf", $LocalTempMediaTar,
    "-C", $ResolvedLocalPath,
    "media"
  )

  Invoke-ScpUpload -LocalPath $LocalTempMediaTar -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteMediaTar" -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort
}

$mediaExtract = if ($IncludeMedia) {
  @"
rm -rf '$RemotePath/media'
tar -xzf '$RemoteMediaTar' -C '$RemotePath'
"@
}
else {
  "echo 'Skipping media sync'"
}

$remotePushScript = @"
set -euo pipefail
TS=`$(date '+%Y%m%d-%H%M%S')
systemctl stop pm2-infoservices
sleep 2

mkdir -p '$RemotePath/db-backups'
if [ -f '$RemotePath/payload.db' ]; then
  mv '$RemotePath/payload.db' "$RemotePath/db-backups/payload.db.pre-push-`$TS"
fi
rm -f '$RemotePath/payload.db-wal' '$RemotePath/payload.db-shm'

mv '$RemoteDbImport' '$RemotePath/payload.db'
$mediaExtract
chown -R ${RemoteAppUser}:${RemoteAppUser} '$RemotePath'
chmod 664 '$RemotePath/payload.db'
rm -f '$RemoteMediaTar'

INTEGRITY=`$(sqlite3 '$RemotePath/payload.db' 'PRAGMA integrity_check;' | head -n 1)
echo "integrity_check=`$INTEGRITY"
if [ "`$INTEGRITY" != "ok" ]; then
  echo "FATAL: pushed payload.db failed integrity_check (`$INTEGRITY); aborting" >&2
  exit 1
fi

systemctl start pm2-infoservices
sleep 5
systemctl is-active pm2-infoservices
curl -sS -I --max-time 20 http://127.0.0.1/admin/login | head -n 6
"@

Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remotePushScript -Label "push"

if (Test-Path $LocalTempMediaTar) {
  Remove-Item -Force $LocalTempMediaTar
}

Write-Host "Push completed successfully."
