# Dot-sourced by deploy-local-to-server.ps1 and sync-content.ps1.
# When $env:INFOSERVICES_SSH_PASSWORD is set, use PuTTY pscp/plink (password auth, KEX compatible with newer Ubuntu OpenSSH).
# When unset, use OpenSSH scp/ssh (keys or interactive password).

function Test-PuttySshPasswordMode {
  return -not [string]::IsNullOrWhiteSpace($env:INFOSERVICES_SSH_PASSWORD)
}

function Get-PuttyPassword {
  if (-not (Test-PuttySshPasswordMode)) { return $null }
  return $env:INFOSERVICES_SSH_PASSWORD
}

function Get-PuttyPaths {
  $plink = "C:\Program Files\PuTTY\plink.exe"
  $pscp = "C:\Program Files\PuTTY\pscp.exe"
  if (-not (Test-Path $plink) -or -not (Test-Path $pscp)) {
    throw "PuTTY plink/pscp not found. Install PuTTY or clear INFOSERVICES_SSH_PASSWORD to use OpenSSH."
  }
  return @{ Plink = $plink; Pscp = $pscp }
}

# Optional: set INFOSERVICES_PUTTY_HOSTKEY for batch mode on new hosts, e.g.
# ssh-ed25519 255 SHA256:...
function Get-PuttyHostKeyArgs {
  $key = $env:INFOSERVICES_PUTTY_HOSTKEY
  if ([string]::IsNullOrWhiteSpace($key)) { return @() }
  return @('-hostkey', $key.Trim())
}

function Write-LfUtf8File {
  param([string]$Path, [string]$Content)
  $norm = $Content -replace "`r`n", "`n" -replace "`r", ""
  [System.IO.File]::WriteAllBytes($Path, [System.Text.Encoding]::UTF8.GetBytes($norm))
}

function Invoke-RemoteBashViaSsh {
  param(
    [string]$RemoteHost,
    [string]$RemoteUser,
    [int]$RemotePort,
    [string]$ScriptBody,
    [string]$Label
  )

  $ts = Get-Date -Format "yyyyMMddHHmmssfff"
  $localSh = Join-Path $env:TEMP "remote-$Label-$ts.sh"
  Write-LfUtf8File -Path $localSh -Content $ScriptBody

  try {
    if (Test-PuttySshPasswordMode) {
      $pw = Get-PuttyPassword
      $pt = Get-PuttyPaths
      $remoteSh = "/tmp/remote-$Label-$ts.sh"
      Write-Host ">>> pscp (putty) upload $Label" -ForegroundColor DarkGray
      & $pt.Pscp -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw $localSh "${RemoteUser}@${RemoteHost}:$remoteSh"
      if ($LASTEXITCODE -ne 0) { throw "pscp failed ($Label)" }
      $wrap = 'bash ' + $remoteSh + '; ec=$?; rm -f ' + $remoteSh + '; exit $ec'
      Write-Host ">>> plink (putty) $Label" -ForegroundColor DarkGray
      & $pt.Plink -ssh -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw "${RemoteUser}@${RemoteHost}" $wrap
      if ($LASTEXITCODE -ne 0) { throw "plink failed ($Label)" }
    }
    else {
      Write-Host ">>> ssh bash -s ($Label)" -ForegroundColor DarkGray
      $bytes = [System.IO.File]::ReadAllBytes($localSh)
      $norm = [System.Text.Encoding]::UTF8.GetString($bytes)
      $norm | & ssh -p "$RemotePort" "${RemoteUser}@${RemoteHost}" "bash -s"
      if ($LASTEXITCODE -ne 0) { throw "ssh failed ($Label)" }
    }
  }
  finally {
    Remove-Item -LiteralPath $localSh -Force -ErrorAction SilentlyContinue
  }
}

function Invoke-ScpUpload {
  param(
    [string]$LocalPath,
    [string]$RemoteSpec,
    [string]$RemoteHost,
    [string]$RemoteUser,
    [int]$RemotePort
  )

  if (Test-PuttySshPasswordMode) {
    $pw = Get-PuttyPassword
    $pt = Get-PuttyPaths
    Write-Host ">>> pscp (putty) $LocalPath -> $RemoteSpec" -ForegroundColor DarkGray
    & $pt.Pscp -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw $LocalPath $RemoteSpec
    if ($LASTEXITCODE -ne 0) { throw "pscp upload failed" }
  }
  else {
    Write-Host ">>> scp $LocalPath $RemoteSpec"
    & scp -P $RemotePort $LocalPath $RemoteSpec
    if ($LASTEXITCODE -ne 0) { throw "scp upload failed" }
  }
}

function Invoke-ScpDownload {
  param(
    [string]$RemoteSpec,
    [string]$LocalPath,
    [string]$RemoteHost,
    [string]$RemoteUser,
    [int]$RemotePort
  )

  if (Test-PuttySshPasswordMode) {
    $pw = Get-PuttyPassword
    $pt = Get-PuttyPaths
    Write-Host ">>> pscp (putty) $RemoteSpec -> $LocalPath" -ForegroundColor DarkGray
    & $pt.Pscp -batch @((Get-PuttyHostKeyArgs)) -P $RemotePort -pw $pw $RemoteSpec $LocalPath
    if ($LASTEXITCODE -ne 0) { throw "pscp download failed" }
  }
  else {
    Write-Host ">>> scp $RemoteSpec $LocalPath"
    & scp -P $RemotePort $RemoteSpec $LocalPath
    if ($LASTEXITCODE -ne 0) { throw "scp download failed" }
  }
}
