# SQUIRE X OPTIMIZER OS - Simple Start Script
# Just starts the three main services

Write-Host "🚀 SQUIRE X OPTIMIZER OS - Simple Start" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = $PSScriptRoot

Write-Host "🔍 Checking for existing processes..." -ForegroundColor Yellow

# Kill any existing Node processes that might be using ports
Write-Host "  🔪 Killing existing Node processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Start Backend
Write-Host "📡 Starting Backend API Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\backend'; npm run dev"
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🎨 Starting Frontend Dev Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\frontend'; npm run dev"
Start-Sleep -Seconds 4

# Start Tauri
Write-Host "⚡ Starting Tauri Application..." -ForegroundColor Yellow
try {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\src-tauri'; cargo tauri dev"
} catch {
    Write-Host "  ⚠️ Tauri command failed, trying alternative..." -ForegroundColor Red
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\src-tauri'; tauri dev"
}

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Access your application:" -ForegroundColor Cyan
Write-Host "  Backend API   : http://localhost:3001" -ForegroundColor Gray
Write-Host "  Frontend Web  : http://localhost:1420" -ForegroundColor Gray
Write-Host "  Desktop App   : Should open automatically" -ForegroundColor Gray
Write-Host ""
Write-Host "Wait for all services to start completely!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
