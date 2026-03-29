<#
start-prod.ps1

PowerShell script to build frontend, start backend, and launch frontend preview for production-like testing.

Usage:
  .\start-prod.ps1 [-SkipInstall] [-OpenBrowser]

Options:
  -SkipInstall   : Don't run `npm install` in frontend/backend (fast). Default: install if node_modules missing.
  -OpenBrowser   : Open the frontend preview URL in the default browser after preview is ready.

Behavior:
  - Ensures Node is available.
  - Optionally runs `npm install` in frontend and backend.
  - Builds frontend (npm run build).
  - Starts backend in a new PowerShell window.
  - Starts frontend preview in a new PowerShell window.
  - Waits for backend /health before optionally opening the browser.

#>
param(
    [switch]$SkipInstall,
    [switch]$OpenBrowser
)

function Write-Info($msg){ Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-Warn($msg){ Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg){ Write-Host "[ERROR] $msg" -ForegroundColor Red }

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$frontendDir = Join-Path $repoRoot 'frontend'
$backendDir = Join-Path $repoRoot 'backend'

function Test-CommandExists($exe){
    $which = Get-Command $exe -ErrorAction SilentlyContinue
    if(-not $which){
        Write-Err "Required command '$exe' not found in PATH. Please install it and re-run."
        exit 1
    }
}

Test-CommandExists node
Test-CommandExists npm

function Install-NodeModules($path){
    if($SkipInstall){
        Write-Info "Skipping npm install in $path (SkipInstall is set)."
        return
    }
    $nm = Join-Path $path 'node_modules'
    if(-not (Test-Path $nm)){
        Write-Info "Installing npm dependencies in $path..."
        Push-Location $path
        npm install
        $rc = $LASTEXITCODE
        Pop-Location
        if($rc -ne 0){ Write-Err "npm install failed in $path with exit code $rc"; exit $rc }
    } else {
        Write-Info "node_modules exists in $path. Skipping install."
    }
}

# Run installs
if(Test-Path $frontendDir){ Install-NodeModules $frontendDir } else { Write-Warn "Frontend folder not found at $frontendDir" }
if(Test-Path $backendDir){ Install-NodeModules $backendDir } else { Write-Warn "Backend folder not found at $backendDir" }

# Build frontend
Write-Info "Building frontend..."
Push-Location $frontendDir
npm run build
$rc = $LASTEXITCODE
Pop-Location
if($rc -ne 0){ Write-Err "Frontend build failed with exit code $rc"; exit $rc }

# Launch backend in a new window
$backendCommand = "npm run start"
Write-Info "Launching backend: $backendCommand in $backendDir"
Start-Process pwsh -ArgumentList "-NoExit","-Command","Set-Location -LiteralPath `"$backendDir`"; $backendCommand" -WindowStyle Normal -WorkingDirectory $backendDir -PassThru | Out-Null

# Launch frontend preview in a new window
$frontendPreviewCommand = "npm run preview"
Write-Info "Launching frontend preview: $frontendPreviewCommand in $frontendDir"
Start-Process pwsh -ArgumentList "-NoExit","-Command","Set-Location -LiteralPath `"$frontendDir`"; $frontendPreviewCommand" -WindowStyle Normal -WorkingDirectory $frontendDir -PassThru | Out-Null

# Wait for backend health
function Wait-BackendHealth($url, $timeoutSec=30){
    Write-Info "Waiting for backend health at $url (timeout ${timeoutSec}s)..."
    $timer = [Diagnostics.Stopwatch]::StartNew()
    while($timer.Elapsed.TotalSeconds -lt $timeoutSec){
        try{
            $r = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 5 -ErrorAction Stop
            if($r -and $r.status){ Write-Info "Backend healthy: $($r | ConvertTo-Json -Compress)"; return $true }
        } catch {
            Start-Sleep -Seconds 1
        }
    }
    Write-Warn "Backend did not respond healthy within ${timeoutSec}s"
    return $false
}

$backendHealthUrl = 'http://localhost:3001/health'
$healthOk = Wait-BackendHealth $backendHealthUrl 30

if($OpenBrowser -and $healthOk){
    $frontendUrl = "http://localhost:4173"
    Start-Process "$frontendUrl"
}

Write-Info "All done. Backend and frontend preview should be running in separate windows. Check their logs there." 

# End of script
