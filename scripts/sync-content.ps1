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

  Invoke-CheckedCommand -Exe "ssh" -CmdArgs @(
    "-p", "$RemotePort",
    "$RemoteUser@$RemoteHost",
    $remotePullScript
  )

  Invoke-CheckedCommand -Exe "scp" -CmdArgs @(
    "-P", "$RemotePort",
    "$RemoteUser@$RemoteHost`:$RemoteDbExport",
    $LocalDbPath
  )

  if ($IncludeMedia) {
    Invoke-CheckedCommand -Exe "scp" -CmdArgs @(
      "-P", "$RemotePort",
      "$RemoteUser@$RemoteHost`:$RemoteMediaTar",
      $LocalTempMediaTar
    )

    if (Test-Path (Join-Path $ResolvedLocalPath "media")) {
      Remove-Item -Recurse -Force (Join-Path $ResolvedLocalPath "media")
    }

    Invoke-CheckedCommand -Exe "tar" -CmdArgs @(
      "-xzf", $LocalTempMediaTar,
      "-C", $ResolvedLocalPath
    )
    Remove-Item -Force $LocalTempMediaTar
  }

  Invoke-CheckedCommand -Exe "ssh" -CmdArgs @(
    "-p", "$RemotePort",
    "$RemoteUser@$RemoteHost",
    "rm -f '$RemoteDbExport' '$RemoteMediaTar'"
  )

  Write-Host "Pull completed successfully."
  return
}

# push
if (-not (Test-Path $LocalDbPath)) {
  throw "Local SQLite file not found: $LocalDbPath"
}

Invoke-CheckedCommand -Exe "scp" -CmdArgs @(
  "-P", "$RemotePort",
  $LocalDbPath,
  "$RemoteUser@$RemoteHost`:$RemoteDbImport"
)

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

  Invoke-CheckedCommand -Exe "scp" -CmdArgs @(
    "-P", "$RemotePort",
    $LocalTempMediaTar,
    "$RemoteUser@$RemoteHost`:$RemoteMediaTar"
  )
}

$mediaExtract = if ($IncludeMedia) {
  @"
rm -rf '$RemotePath/media'
tar -xzf '$RemoteMediaTar' -C '$RemotePath'
"@
} else {
  "echo 'Skipping media sync'"
}

$remotePushScript = @"
set -euo pipefail
systemctl stop pm2-infoservices
cp '$RemoteDbImport' '$RemotePath/payload.db'
$mediaExtract
chown -R ${RemoteAppUser}:${RemoteAppUser} '$RemotePath'
rm -f '$RemoteDbImport' '$RemoteMediaTar'
systemctl start pm2-infoservices
systemctl is-active pm2-infoservices
curl -I --max-time 20 http://127.0.0.1/admin/login | sed -n '1,6p'
"@

Invoke-CheckedCommand -Exe "ssh" -CmdArgs @(
  "-p", "$RemotePort",
  "$RemoteUser@$RemoteHost",
  $remotePushScript
)

if (Test-Path $LocalTempMediaTar) {
  Remove-Item -Force $LocalTempMediaTar
}

Write-Host "Push completed successfully."
