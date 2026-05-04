# Deploy payload-site to Linux using PuTTY plink/pscp (password auth).
# OpenSSH ssh-keyscan on Windows may fail KEX against newer Ubuntu; plink negotiates OK.
#
# Usage (from payload-site/):
#   $env:INFOSERVICES_SSH_PASSWORD = 'your-password'
#   powershell -ExecutionPolicy Bypass -File .\scripts\deploy-via-putty.ps1 -RemoteHost "168.144.95.99"
#   Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
#
# Optional: -SkipLintBuild, -SkipDbPush, -SkipArchiveDeploy, -IncludeMedia

param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteHost,

  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [switch]$SkipLintBuild,
  [switch]$SkipDbPush,
  [switch]$SkipArchiveDeploy,
  [switch]$IncludeMedia
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($env:INFOSERVICES_SSH_PASSWORD)) {
  throw "Set environment variable INFOSERVICES_SSH_PASSWORD before running (never commit it)."
}
$pw = $env:INFOSERVICES_SSH_PASSWORD

$plink = "C:\Program Files\PuTTY\plink.exe"
$pscp = "C:\Program Files\PuTTY\pscp.exe"
foreach ($exe in @($plink, $pscp)) {
  if (-not (Test-Path $exe)) { throw "Missing $exe. Install PuTTY or adjust paths." }
}

function Write-LfUtf8File {
  param([string]$Path, [string]$Content)
  $norm = $Content -replace "`r`n", "`n" -replace "`r", ""
  [System.IO.File]::WriteAllBytes($Path, [System.Text.Encoding]::UTF8.GetBytes($norm))
}

function Invoke-RemoteBashFile {
  param(
    [string]$ScriptBody,
    [string]$RemoteScriptPath,
    [string]$Label
  )
  $localSh = Join-Path $env:TEMP "remote-$Label-$Timestamp.sh"
  Write-LfUtf8File -Path $localSh -Content $ScriptBody
  try {
    Write-Host ">>> pscp remote script $RemoteScriptPath" -ForegroundColor DarkGray
    & $pscp -batch -P $RemotePort -pw $pw $localSh "${RemoteUser}@${RemoteHost}:$RemoteScriptPath"
    if ($LASTEXITCODE -ne 0) { throw "pscp remote script failed ($Label)" }
    $bashWrap = 'bash ' + $RemoteScriptPath + '; ec=$?; rm -f ' + $RemoteScriptPath + '; exit $ec'
    Write-Host ">>> plink bash $Label" -ForegroundColor DarkGray
    & $plink -ssh -batch -P $RemotePort -pw $pw "${RemoteUser}@${RemoteHost}" $bashWrap
    if ($LASTEXITCODE -ne 0) { throw "remote script failed ($Label)" }
  }
  finally {
    Remove-Item -LiteralPath $localSh -Force -ErrorAction SilentlyContinue
  }
}

$root = Split-Path -Parent (Split-Path -Parent $MyInvocation.MyCommand.Path)
Push-Location $root
try {
  if (-not $SkipLintBuild) {
    Write-Host "=== pnpm lint ===" -ForegroundColor Cyan
    pnpm lint
    Write-Host "=== pnpm build ===" -ForegroundColor Cyan
    pnpm run build
  }

  $Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
  $ArchiveName = "payload-site-deploy-$Timestamp.tar.gz"
  $ArchivePath = Join-Path $env:TEMP $ArchiveName
  $RemoteArchivePath = "/tmp/$ArchiveName"

  if (-not $SkipArchiveDeploy) {
    if (Test-Path $ArchivePath) { Remove-Item -Force $ArchivePath }

    Write-Host "=== Pack (tar) ===" -ForegroundColor Cyan
    $tarArgs = @(
      "-czf", $ArchivePath,
      "--exclude=.git",
      "--exclude=node_modules",
      "--exclude=.next",
      "--exclude=.env",
      "--exclude=payload.db",
      "--exclude=payload.db-shm",
      "--exclude=payload.db-wal",
      "-C", $root,
      "."
    )
    & tar @tarArgs
    if ($LASTEXITCODE -ne 0) { throw "tar failed" }

    Write-Host "=== Upload archive (pscp) ===" -ForegroundColor Cyan
    & $pscp -batch -P $RemotePort -pw $pw $ArchivePath "${RemoteUser}@${RemoteHost}:$RemoteArchivePath"
    if ($LASTEXITCODE -ne 0) { throw "pscp upload failed" }

    $deployRemote = @'
set -euo pipefail
mkdir -p 'REMOTE_PATH'
tar -xzf 'REMOTE_ARCHIVE' -C 'REMOTE_PATH'
chown -R REMOTE_APPUSER:REMOTE_APPUSER 'REMOTE_PATH'
sudo -u REMOTE_APPUSER bash -lc 'cd REMOTE_PATH && pnpm install --frozen-lockfile'
sudo -u REMOTE_APPUSER bash -lc 'cd REMOTE_PATH && export NODE_OPTIONS=--max-old-space-size=1024 && pnpm build'
systemctl restart pm2-infoservices && systemctl is-active pm2-infoservices
rm -f 'REMOTE_ARCHIVE'
curl -sS -I --max-time 20 http://127.0.0.1/admin/login | head -n 6
'@
    $deployRemote = $deployRemote.Replace('REMOTE_PATH', $RemotePath).Replace('REMOTE_ARCHIVE', $RemoteArchivePath).Replace('REMOTE_APPUSER', $RemoteAppUser)

    Write-Host "=== Remote extract / install / build / restart (plink) ===" -ForegroundColor Cyan
    Invoke-RemoteBashFile -ScriptBody $deployRemote -RemoteScriptPath "/tmp/is-deploy-$Timestamp.sh" -Label "deploy"

    Remove-Item -Force $ArchivePath
  }
  else {
    Write-Host "=== Skip archive deploy (-SkipArchiveDeploy) ===" -ForegroundColor Yellow
  }

  if (-not $SkipDbPush) {
    $LocalDbPath = Join-Path $root "payload.db"
    if (-not (Test-Path $LocalDbPath)) {
      Write-Host "=== Skip DB push: no local payload.db ===" -ForegroundColor Yellow
    }
    else {
      Write-Host "=== pnpm db:verify (local) ===" -ForegroundColor Cyan
      pnpm run db:verify

      $RemoteDbImport = "/tmp/payload-db-import-$Timestamp.db"
      $RemoteMediaTar = "/tmp/payload-media-sync-$Timestamp.tar.gz"
      $LocalTempMediaTar = Join-Path $env:TEMP "payload-media-sync-$Timestamp.tar.gz"

      Write-Host "=== Upload SQLite (pscp) ===" -ForegroundColor Cyan
      $dbCopy = Join-Path $env:TEMP "payload-db-upload-$Timestamp.db"
      Copy-Item -LiteralPath $LocalDbPath -Destination $dbCopy -Force
      try {
        & $pscp -batch -P $RemotePort -pw $pw $dbCopy "${RemoteUser}@${RemoteHost}:$RemoteDbImport"
        if ($LASTEXITCODE -ne 0) { throw "pscp db upload failed" }
      }
      finally {
        Remove-Item -LiteralPath $dbCopy -Force -ErrorAction SilentlyContinue
      }

      if ($IncludeMedia) {
        $LocalMediaPath = Join-Path $root "media"
        if (-not (Test-Path $LocalMediaPath)) { throw "IncludeMedia but media folder missing" }
        if (Test-Path $LocalTempMediaTar) { Remove-Item -Force $LocalTempMediaTar }
        & tar @("-czf", $LocalTempMediaTar, "-C", $root, "media")
        if ($LASTEXITCODE -ne 0) { throw "tar media failed" }
        & $pscp -batch -P $RemotePort -pw $pw $LocalTempMediaTar "${RemoteUser}@${RemoteHost}:$RemoteMediaTar"
        if ($LASTEXITCODE -ne 0) { throw "pscp media upload failed" }
      }

      $mediaExtract = if ($IncludeMedia) {
        $me = @'
rm -rf 'REMOTE_PATH/media'
tar -xzf 'REMOTE_MEDIA_TAR' -C 'REMOTE_PATH'
'@.Replace('REMOTE_PATH', $RemotePath).Replace('REMOTE_MEDIA_TAR', $RemoteMediaTar)
        $me -replace "`r`n", "`n" -replace "`r", ""
      }
      else {
        "echo 'Skipping media sync'"
      }

      $pushRemote = @'
set -euo pipefail
systemctl stop pm2-infoservices
cp 'REMOTE_DB_IMPORT' 'REMOTE_PATH/payload.db'
MEDIA_EXTRACT_BLOCK
chown -R REMOTE_APPUSER:REMOTE_APPUSER 'REMOTE_PATH'
rm -f 'REMOTE_DB_IMPORT' 'REMOTE_MEDIA_TAR'
systemctl start pm2-infoservices
systemctl is-active pm2-infoservices
curl -sS -I --max-time 20 http://127.0.0.1/admin/login | head -n 6
'@
      $pushRemote = $pushRemote.Replace('REMOTE_DB_IMPORT', $RemoteDbImport).Replace('REMOTE_PATH', $RemotePath).Replace('REMOTE_APPUSER', $RemoteAppUser).Replace('REMOTE_MEDIA_TAR', $RemoteMediaTar).Replace('MEDIA_EXTRACT_BLOCK', $mediaExtract)

      Write-Host "=== Remote DB replace + restart (plink) ===" -ForegroundColor Cyan
      Invoke-RemoteBashFile -ScriptBody $pushRemote -RemoteScriptPath "/tmp/is-dbpush-$Timestamp.sh" -Label "dbpush"

      if (Test-Path $LocalTempMediaTar) { Remove-Item -Force $LocalTempMediaTar }
    }
  }

  Write-Host "=== Deploy finished ===" -ForegroundColor Green
}
finally {
  Pop-Location
}
