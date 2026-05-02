param(
  [Parameter(Mandatory = $true)]
  [string]$RemoteHost,

  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [switch]$SkipLintBuild,
  [switch]$SkipCodeDeploy,
  [switch]$SkipDbVerify,
  [switch]$IncludeMedia
)

$ErrorActionPreference = "Stop"
$here = Split-Path -Parent $MyInvocation.MyCommand.Path
$root = Split-Path -Parent $here

Push-Location $root
try {
  if (-not $SkipLintBuild) {
    Write-Host "=== pnpm lint ===" -ForegroundColor Cyan
    pnpm lint
    Write-Host "=== pnpm build ===" -ForegroundColor Cyan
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

  if (-not $SkipDbVerify) {
    Write-Host "=== DB verify (local) ===" -ForegroundColor Cyan
    pnpm run db:verify
  }

  Write-Host "=== DB + optional media push ===" -ForegroundColor Cyan
  $mediaArg = @()
  if ($IncludeMedia) { $mediaArg = @("-IncludeMedia") }
  & powershell -ExecutionPolicy Bypass -File (Join-Path $here "sync-content.ps1") `
    -Direction push `
    -RemoteHost $RemoteHost `
    -RemoteUser $RemoteUser `
    -RemotePort $RemotePort `
    -RemotePath $RemotePath `
    -RemoteAppUser $RemoteAppUser `
    @mediaArg

  Write-Host "=== All steps completed ===" -ForegroundColor Green
}
finally {
  Pop-Location
}
