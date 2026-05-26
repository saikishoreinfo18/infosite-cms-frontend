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
  [switch]$IncludeMedia,
  [ValidateSet("systemctl", "sqliteBackup")]
  [string]$PullMethod = "systemctl",
  [switch]$CopyToDbFolder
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
  $mediaStep = if ($IncludeMedia) {
    @"
if [ -d '$RemotePath/media' ]; then
  tar -czf '$RemoteMediaTar' -C '$RemotePath' media
fi
"@
  }
  else { "echo 'Skipping media archive'" }

  if ($PullMethod -eq "sqliteBackup") {
    # Live app uses WAL mode: copy main DB only via .backup while writing can miss WAL
    # and produce a corrupt pull. Bundle payload.db + -wal + -shm instead.
    $RemoteDbBundle = "/tmp/payload-db-bundle-$Timestamp.tar.gz"
    $remotePullScript = @"
set -euo pipefail
cd '$RemotePath'
FILES='payload.db'
[ -f payload.db-wal ] && FILES="`$FILES payload.db-wal"
[ -f payload.db-shm ] && FILES="`$FILES payload.db-shm"
tar -czf '$RemoteDbBundle' `$FILES
ls -la '$RemoteDbBundle'
$mediaStep
"@
  }
  else {
    $remotePullScript = @"
set -euo pipefail
systemctl stop pm2-infoservices
cp '$RemotePath/payload.db' '$RemoteDbExport'
$mediaStep
systemctl start pm2-infoservices
"@
  }

  $RemoteDbBundle = if ($PullMethod -eq "sqliteBackup") {
    "/tmp/payload-db-bundle-$Timestamp.tar.gz"
  } else {
    $null
  }

  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remotePullScript -Label "pull-prep"

  if ($PullMethod -eq "sqliteBackup") {
    $pullTemp = Join-Path $env:TEMP "payload-db-pull-$Timestamp"
    if (Test-Path $pullTemp) { Remove-Item -Recurse -Force $pullTemp }
    New-Item -ItemType Directory -Path $pullTemp -Force | Out-Null
    $localBundle = Join-Path $env:TEMP "payload-db-bundle-$Timestamp.tar.gz"
    Invoke-ScpDownload -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDbBundle" -LocalPath $localBundle -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort
    Invoke-CheckedCommand -Exe "tar" -CmdArgs @("-xzf", $localBundle, "-C", $pullTemp)
    Remove-Item -Force $localBundle -ErrorAction SilentlyContinue
    $sqlite3 = Get-Command sqlite3 -ErrorAction SilentlyContinue
    if (-not $sqlite3) { throw "sqliteBackup pull requires sqlite3 on PATH to checkpoint WAL locally" }
    $pulledDb = Join-Path $pullTemp "payload.db"
    Push-Location $pullTemp
    try {
      & $sqlite3.Path "payload.db" "PRAGMA wal_checkpoint(TRUNCATE);"
      $integrity = (& $sqlite3.Path "payload.db" "PRAGMA integrity_check;") | Select-Object -First 1
      if ($integrity -ne "ok") { throw "integrity_check failed after WAL bundle pull: $integrity" }
      Write-Host "Pulled DB integrity_check=ok (WAL merged)" -ForegroundColor Green
    }
    finally {
      Pop-Location
    }
    $liveDb = Join-Path $ResolvedLocalPath "payload.db"
    try {
      if (Test-Path $liveDb) { Remove-Item -Force $liveDb -ErrorAction Stop }
      Copy-Item -LiteralPath $pulledDb -Destination $liveDb
      Remove-Item -Force (Join-Path $ResolvedLocalPath "payload.db-wal") -ErrorAction SilentlyContinue
      Remove-Item -Force (Join-Path $ResolvedLocalPath "payload.db-shm") -ErrorAction SilentlyContinue
    }
    catch {
      Write-Host "Could not replace locked $liveDb — stop pnpm dev, then copy from $pulledDb or re-run pull." -ForegroundColor Yellow
    }
    Remove-Item -Recurse -Force $pullTemp -ErrorAction SilentlyContinue
  }
  else {
    Invoke-ScpDownload -RemoteSpec "${RemoteUser}@${RemoteHost}:$RemoteDbExport" -LocalPath $LocalDbPath -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort
  }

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

  $rmBundle = if ($PullMethod -eq "sqliteBackup" -and $RemoteDbBundle) { " '$RemoteDbBundle'" } else { "" }
  $rmScript = "rm -f '$RemoteDbExport'$rmBundle '$RemoteMediaTar'"
  Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $rmScript -Label "pull-cleanup"

  if ($CopyToDbFolder) {
    $gitDbPath = Join-Path $ResolvedLocalPath "db\payload.db"
    $gitDbDir = Split-Path -Parent $gitDbPath
    if (-not (Test-Path $gitDbDir)) {
      New-Item -ItemType Directory -Path $gitDbDir -Force | Out-Null
    }
    $sqlite3 = Get-Command sqlite3 -ErrorAction SilentlyContinue
    if (-not $sqlite3) {
      throw "CopyToDbFolder requires sqlite3 on PATH for a consistent .backup copy"
    }
    if (-not (Test-Path $LocalDbPath)) {
      throw "Local payload.db not found for CopyToDbFolder: $LocalDbPath"
    }
    $tmpGitDb = Join-Path $env:TEMP "payload-db-git-$Timestamp.db"
    if (Test-Path $tmpGitDb) { Remove-Item -Force $tmpGitDb }
    & $sqlite3.Path $LocalDbPath ".backup '$tmpGitDb'"
    if ($LASTEXITCODE -ne 0) { throw "sqlite3 .backup to db/payload.db failed" }
    if (Test-Path $gitDbPath) { Remove-Item -Force $gitDbPath }
    Move-Item -LiteralPath $tmpGitDb -Destination $gitDbPath
    $integrity = (& $sqlite3.Path $gitDbPath "PRAGMA integrity_check;") | Select-Object -First 1
    if ($integrity -ne "ok") { throw "db/payload.db integrity_check failed: $integrity" }
    Write-Host "Copied checkpoint to $gitDbPath (integrity ok)" -ForegroundColor Green
  }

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
