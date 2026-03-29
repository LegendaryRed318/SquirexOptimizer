# SQUIRE X OPTIMIZER OS - Fix and Run Script
Write-Host "🔧 SQUIRE X OPTIMIZER OS - Setup & Run" -ForegroundColor Cyan
Write-Host "=======================================" -ForegroundColor Cyan
Write-Host ""

# Step 1: Kill any running instances
Write-Host "Step 1: Stopping any running instances..." -ForegroundColor Yellow
taskkill /F /IM squire-optimizer-os.exe 2>$null
Start-Sleep -Seconds 1

# Step 2: Navigate to frontend and install dependencies
Write-Host "Step 2: Installing frontend dependencies..." -ForegroundColor Yellow
Set-Location -Path "$PSScriptRoot\frontend"

if (!(Test-Path "node_modules")) {
    Write-Host "Installing npm packages (this may take a few minutes)..." -ForegroundColor Gray
    npm install
    if ($LASTEXITCODE -ne 0) {
        Write-Host "❌ Failed to install frontend dependencies" -ForegroundColor Red
        exit 1
    }
} else {
    Write-Host "✅ Dependencies already installed" -ForegroundColor Green
}

# Step 3: Navigate to src-tauri
Write-Host "Step 3: Starting Tauri application..." -ForegroundColor Yellow
Set-Location -Path "$PSScriptRoot\src-tauri"

# Step 4: Run the app
Write-Host ""
Write-Host "🚀 Launching SQUIRE X OPTIMIZER OS..." -ForegroundColor Green
Write-Host "   This will:" -ForegroundColor Gray
Write-Host "   - Start the Vite dev server (frontend)" -ForegroundColor Gray
Write-Host "   - Compile the Rust backend" -ForegroundColor Gray
Write-Host "   - Open the application window" -ForegroundColor Gray
Write-Host ""

cargo tauri dev
