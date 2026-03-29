<#
start-dev.ps1

PowerShell helper to start frontend and backend dev servers in separate persistent windows.

Usage:
  .\start-dev.ps1 [-SkipInstall] [-FrontendSafe] [-OpenBrowser]

Options:
  -SkipInstall   : Don't run `npm install` in frontend/backend (fast). Default: install if node_modules missing.
  -FrontendSafe  : Use the frontend `dev:safe` script (port detection) if available. Falls back to `dev`.
  -OpenBrowser   : Open the frontend URL in the default browser after the frontend server reports ready.

Behavior:
  - Ensures Node is available.
  - Optionally runs `npm install` in frontend and backend.
  - Launches backend and frontend in new PowerShell windows that remain open on exit.
  - Waits for backend /health before optionally opening the browser.

#>
param(
    [switch]$SkipInstall,
    [switch]$FrontendSafe,
    [switch]$OpenBrowser
)

function Write-Info($msg){ Write-Host "[INFO] $msg" -ForegroundColor Cyan }
function Write-Warn($msg){ Write-Host "[WARN] $msg" -ForegroundColor Yellow }
function Write-Err($msg){ Write-Host "[ERROR] $msg" -ForegroundColor Red }

$repoRoot = Split-Path -Parent $MyInvocation.MyCommand.Definition
$frontendDir = Join-Path $repoRoot 'frontend'
$backendDir = Join-Path $repoRoot 'backend'

# Helper: check for command
function Test-CommandExists($exe){
    $which = Get-Command $exe -ErrorAction SilentlyContinue
    if(-not $which){
        Write-Err "Required command '$exe' not found in PATH. Please install it and re-run."
        exit 1
    }
}

Test-CommandExists node
Test-CommandExists npm

# Optional installs
function Install-NodeModules($path){
    if($SkipInstall){
        Write-Info "Skipping npm install in $path (SkipInstall is set)."
        return
    }
    $nm = Join-Path $path 'node_modules'
    if(!(Test-Path $nm)){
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

# Decide frontend script
$frontendScript = 'dev'
if($FrontendSafe){
    # prefer dev:safe if present
    $fPkg = Join-Path $frontendDir 'package.json'
    if(Test-Path $fPkg){
        try { 
            $pkg = Get-Content $fPkg -Raw | ConvertFrom-Json
            if($pkg.scripts.'dev:safe'){ 
                $frontendScript = 'dev:safe' 
                Write-Info "Using dev:safe script for frontend"
            } else { 
                Write-Warn "dev:safe not found in frontend package.json; falling back to 'dev'" 
            }
        } catch { 
            Write-Warn "Failed to parse frontend package.json: $_"
            Write-Warn "Falling back to 'dev' script"
        }
    }
}

# Decide backend script
$backendScript = 'dev'
$bPkg = Join-Path $backendDir 'package.json'
if(Test-Path $bPkg){
    try{ $pkgb = Get-Content $bPkg -Raw | ConvertFrom-Json } catch { $pkgb = $null }
    if($pkgb -and $pkgb.scripts -and -not $pkgb.scripts.$backendScript){
        # fallback to start
        if($pkgb.scripts.start){ $backendScript = 'start' }
    }
}

# Run installs
if(Test-Path $frontendDir){ Install-NodeModules $frontendDir } else { Write-Warn "Frontend folder not found at $frontendDir" }
if(Test-Path $backendDir){ Install-NodeModules $backendDir } else { Write-Warn "Backend folder not found at $backendDir" }

# Launch backend in a new window
$backendCommand = "npm run $backendScript"
Write-Info "Launching backend: $backendCommand in $backendDir"
Start-Process pwsh -ArgumentList "-NoExit","-Command","Set-Location -LiteralPath `"$backendDir`"; $backendCommand" -WindowStyle Normal -WorkingDirectory $backendDir -WindowTitle "Squire Backend" -PassThru | Out-Null

# Launch frontend in a new window
$frontendCommand = "npm run $frontendScript"
Write-Info "Launching frontend: $frontendCommand in $frontendDir"
Start-Process pwsh -ArgumentList "-NoExit","-Command","Set-Location -LiteralPath `"$frontendDir`"; $frontendCommand" -WindowStyle Normal -WorkingDirectory $frontendDir -WindowTitle "Squire Frontend" -PassThru | Out-Null

# Helper: wait for backend health
function Wait-BackendHealth($url, $timeoutSec=30){
    Write-Info "Waiting for backend health at $url (timeout ${timeoutSec}s)..."
    $timer = [Diagnostics.Stopwatch]::StartNew()
    $attempts = 0
    while($timer.Elapsed.TotalSeconds -lt $timeoutSec){
        $attempts++
        try{
            $r = Invoke-RestMethod -Uri $url -Method Get -TimeoutSec 5 -ErrorAction Stop
            if($r -and $r.status){ 
                Write-Info "Backend healthy after $attempts attempts ($($timer.Elapsed.TotalSeconds)s): $($r | ConvertTo-Json -Compress)"
                return $true 
            }
        } catch {
            if($attempts % 5 -eq 0) {
                Write-Info "Still waiting for backend... ($($timer.Elapsed.TotalSeconds)s elapsed)"
            }
            Start-Sleep -Seconds 1
        }
    }
    Write-Warn "Backend did not respond healthy within ${timeoutSec}s after $attempts attempts"
    return $false
}

# Default backend health URL
$backendHealthUrl = 'http://localhost:3001/health'
$healthOk = Wait-BackendHealth $backendHealthUrl 30

if($OpenBrowser -and $healthOk){
    # If vite default port used in frontend package.json is 1420, open it; otherwise try 5173
    $frontendUrl = "http://localhost:1420"
    try {
        Start-Process "$frontendUrl"
        Write-Info "Opened browser to $frontendUrl"
    } catch {
        Write-Warn "Failed to open browser: $_"
    }
}

Write-Info "All done. Backend and frontend should be running in separate windows. Check their logs there." 

# End of script
