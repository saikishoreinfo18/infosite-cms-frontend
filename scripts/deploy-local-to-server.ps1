param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteHost,

  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [string]$LocalProjectPath = "",
  [switch]$SkipInstall,
  [switch]$SkipBuild,
  [switch]$NoRestart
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
$Timestamp = Get-Date -Format "yyyyMMdd-HHmmss"
$ArchiveName = "payload-site-deploy-$Timestamp.tar.gz"
$ArchivePath = Join-Path $env:TEMP $ArchiveName
$RemoteArchivePath = "/tmp/$ArchiveName"

Write-Host "Local project: $ResolvedLocalPath"
Write-Host "Remote target: $RemoteUser@$RemoteHost`:$RemotePath"
if (Test-PuttySshPasswordMode) {
  Write-Host "Transport: PuTTY (INFOSERVICES_SSH_PASSWORD set)" -ForegroundColor Cyan
}
else {
  Write-Host "Transport: OpenSSH scp/ssh" -ForegroundColor Cyan
}

if (Test-Path $ArchivePath) {
  Remove-Item -Force $ArchivePath
}

$tarArgs = @(
  "-czf", $ArchivePath,
  "--exclude=.git",
  "--exclude=node_modules",
  "--exclude=.next",
  "--exclude=.env",
  "--exclude=payload.db",
  "--exclude=payload.db-shm",
  "--exclude=payload.db-wal",
  "-C", $ResolvedLocalPath,
  "."
)

Invoke-CheckedCommand -Exe "tar" -CmdArgs $tarArgs

$remoteSpec = "${RemoteUser}@${RemoteHost}:$RemoteArchivePath"
Invoke-ScpUpload -LocalPath $ArchivePath -RemoteSpec $remoteSpec -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort

$InstallStep = if ($SkipInstall) { "echo 'Skipping pnpm install'" } else { "sudo -u $RemoteAppUser bash -lc 'cd $RemotePath && pnpm install --frozen-lockfile'" }
$BuildStep = if ($SkipBuild) { "echo 'Skipping pnpm build'" } else { "sudo -u $RemoteAppUser bash -lc 'cd $RemotePath && export NODE_OPTIONS=--max-old-space-size=1024 && pnpm build'" }
$RestartStep = if ($NoRestart) { "echo 'Skipping service restart'" } else { "systemctl restart pm2-infoservices && systemctl is-active pm2-infoservices" }

$remoteScript = @"
set -euo pipefail
mkdir -p '$RemotePath'
tar -xzf '$RemoteArchivePath' -C '$RemotePath'
chown -R ${RemoteAppUser}:${RemoteAppUser} '$RemotePath'
$InstallStep
$BuildStep
$RestartStep
rm -f '$RemoteArchivePath'
curl -sS -I --max-time 20 http://127.0.0.1/admin/login | head -n 6
"@

Invoke-RemoteBashViaSsh -RemoteHost $RemoteHost -RemoteUser $RemoteUser -RemotePort $RemotePort -ScriptBody $remoteScript -Label "deploy"

Remove-Item -Force $ArchivePath
Write-Host "Deploy completed successfully."
