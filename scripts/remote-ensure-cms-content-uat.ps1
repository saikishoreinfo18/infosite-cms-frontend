# Run CMS ensure scripts on UAT (cms-uat.infoservices.com server).
#
# Usage (from payload-site/):
#   $env:INFOSERVICES_SSH_PASSWORD = 'your-password'
#   powershell -ExecutionPolicy Bypass -File .\scripts\remote-ensure-cms-content-uat.ps1
#   Remove-Item Env:INFOSERVICES_SSH_PASSWORD -ErrorAction SilentlyContinue
#
# Override host: -RemoteHost "x.x.x.x"

param(
  [string]$RemoteHost = "cms-uat.infoservices.com",
  [string]$RemoteUser = "root",
  [int]$RemotePort = 22,
  [string]$RemotePath = "/var/www/infoservices",
  [string]$RemoteAppUser = "infoservices",
  [switch]$NoRestart
)

$ErrorActionPreference = "Stop"

if ([string]::IsNullOrWhiteSpace($env:INFOSERVICES_SSH_PASSWORD)) {
  throw "Set environment variable INFOSERVICES_SSH_PASSWORD (never commit it)."
}
$pw = $env:INFOSERVICES_SSH_PASSWORD

$plink = "C:\Program Files\PuTTY\plink.exe"
$pscp = "C:\Program Files\PuTTY\pscp.exe"
foreach ($exe in @($plink, $pscp)) {
  if (-not (Test-Path $exe)) { throw "Missing $exe. Install PuTTY." }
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
    [string]$Label,
    [string]$Ts
  )
  $localSh = Join-Path $env:TEMP "remote-uat-$Label-$Ts.sh"
  Write-LfUtf8File -Path $localSh -Content $ScriptBody
  try {
    & $pscp -batch -P $RemotePort -pw $pw $localSh "${RemoteUser}@${RemoteHost}:$RemoteScriptPath"
    if ($LASTEXITCODE -ne 0) { throw "pscp failed ($Label)" }
    $bashWrap = 'bash ' + $RemoteScriptPath + '; ec=$?; rm -f ' + $RemoteScriptPath + '; exit $ec'
    & $plink -ssh -batch -P $RemotePort -pw $pw "${RemoteUser}@${RemoteHost}" $bashWrap
    if ($LASTEXITCODE -ne 0) { throw "remote failed ($Label)" }
  }
  finally {
    Remove-Item -LiteralPath $localSh -Force -ErrorAction SilentlyContinue
  }
}

$ts = Get-Date -Format "yyyyMMdd-HHmmss"
$restart = if ($NoRestart) { "echo 'Skipping pm2 restart'" } else { "systemctl restart pm2-infoservices && systemctl is-active pm2-infoservices" }

$remote = @'
set -euo pipefail
sudo -u REMOTE_APPUSER bash -c 'cd REMOTE_PATH && set -a && [ -f .env ] && . ./.env && set +a && pnpm payload migrate'
sudo -u REMOTE_APPUSER bash -c 'cd REMOTE_PATH && set -a && [ -f .env ] && . ./.env && set +a && pnpm exec tsx src/scripts/applyQaRenderingFixes.ts'
sudo -u REMOTE_APPUSER bash -c 'cd REMOTE_PATH && set -a && [ -f .env ] && . ./.env && set +a && pnpm exec tsx src/scripts/migrateBlogFaqsToLexicalBlock.ts --apply'
sudo -u REMOTE_APPUSER bash -c 'cd REMOTE_PATH && set -a && [ -f .env ] && . ./.env && set +a && pnpm exec tsx src/scripts/migratePageLayoutFaqs.ts --apply'
RESTART_BLOCK
curl -sS -I --max-time 20 http://127.0.0.1/ | head -n 5
'@
$remote = $remote.Replace('REMOTE_APPUSER', $RemoteAppUser).Replace('REMOTE_PATH', $RemotePath).Replace('RESTART_BLOCK', $restart)

Write-Host "=== UAT CMS ensure ($RemoteHost) ===" -ForegroundColor Cyan
Invoke-RemoteBashFile -ScriptBody $remote -RemoteScriptPath "/tmp/is-ensure-uat-$ts.sh" -Label "ensure-uat" -Ts $ts
Write-Host "=== Done ===" -ForegroundColor Green
