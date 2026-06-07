# Compare remote UAT media/ file count vs local payload-site/media/.
# Sets env UAT_MEDIA_PULL_RECOMMENDED=1 when remote has more files (suggest -IncludeMedia on pull).

param(
  [string]$RemoteHost = "cms-uat.infoservices.com",
  [string]$RemoteUser = "vendoradmin",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$LocalProjectPath = ""
)

$ErrorActionPreference = "Stop"
$backend = Join-Path $PSScriptRoot "putty-ssh-backend.ps1"
. $backend

if ([string]::IsNullOrWhiteSpace($env:INFOSERVICES_SSH_PASSWORD)) {
  throw "Set INFOSERVICES_SSH_PASSWORD for this session."
}

if ([string]::IsNullOrWhiteSpace($LocalProjectPath)) {
  $LocalProjectPath = Split-Path -Parent $PSScriptRoot
}

$localMedia = Join-Path $LocalProjectPath "media"
$localCount = 0
if (Test-Path $localMedia) {
  $localCount = @(Get-ChildItem -Path $localMedia -Recurse -File -ErrorAction SilentlyContinue).Count
}

$remoteScript = @"
set -euo pipefail
if [ -d '$RemotePath/media' ]; then
  find '$RemotePath/media' -type f 2>/dev/null | wc -l | tr -d ' '
else
  echo 0
fi
"@

$remoteLine = ""
$ts = Get-Date -Format "yyyyMMddHHmmss"
$localSh = Join-Path $env:TEMP "compare-media-$ts.sh"
[System.IO.File]::WriteAllBytes(
  $localSh,
  [System.Text.Encoding]::UTF8.GetBytes(($remoteScript -replace "`r`n", "`n" -replace "`r", ""))
)
try {
  if (Test-PuttySshPasswordMode) {
    $pt = Get-PuttyPaths
    $pw = Get-PuttyPassword
    $remoteSh = "/tmp/compare-media-$ts.sh"
    & $pt.Pscp -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw $localSh "${RemoteUser}@${RemoteHost}:$remoteSh"
    if ($LASTEXITCODE -ne 0) { throw "pscp failed" }
    $remoteLine = & $pt.Plink -ssh -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw "${RemoteUser}@${RemoteHost}" "bash $remoteSh; rm -f $remoteSh"
  }
  else {
    $remoteLine = $remoteScript | & ssh -p "$RemotePort" "${RemoteUser}@${RemoteHost}" "bash -s"
  }
}
finally {
  Remove-Item -LiteralPath $localSh -Force -ErrorAction SilentlyContinue
}

$remoteCount = 0
foreach ($line in @($remoteLine)) {
  $t = "$line".Trim()
  if ($t -match '^\d+$') {
    $remoteCount = [int]$t
    break
  }
}

Write-Host "Remote media files: $remoteCount"
Write-Host "Local media files:  $localCount"

if ($remoteCount -gt $localCount) {
  $env:UAT_MEDIA_PULL_RECOMMENDED = "1"
  Write-Host "Recommend: pull with -IncludeMedia ($($remoteCount - $localCount) more on server)." -ForegroundColor Yellow
}
else {
  $env:UAT_MEDIA_PULL_RECOMMENDED = "0"
  Write-Host "DB-only pull is usually enough for media." -ForegroundColor Green
}
