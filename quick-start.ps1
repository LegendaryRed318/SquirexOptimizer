# SQUIRE X OPTIMIZER OS - Quick Start Script
# Run each service in sequence

Write-Host "🚀 SQUIRE X OPTIMIZER OS - Quick Start" -ForegroundColor Cyan
Write-Host "=====================================" -ForegroundColor Cyan
Write-Host ""

# Kill existing Node processes
Write-Host "🔪 Killing existing Node processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

# Start Backend
Write-Host "📡 Starting Backend API Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd backend; npm run dev"
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "🎨 Starting Frontend Dev Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd frontend; npm run dev"
Start-Sleep -Seconds 4

# Start Tauri
Write-Host "⚡ Starting Tauri Application..." -ForegroundColor Yellow
try {
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd src-tauri; tauri dev"
} catch {
    Write-Host "  ⚠️ Tauri command failed, trying alternative..." -ForegroundColor Red
    Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd src-tauri; cargo tauri dev"
}

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Access your application:" -ForegroundColor Cyan
Write-Host "  Backend API   : http://localhost:3001" -ForegroundColor Gray
Write-Host "  Frontend Web  : http://localhost:1420" -ForegroundColor Gray
Write-Host "  Desktop App   : Opens automatically" -ForegroundColor Gray
Write-Host ""
Write-Host "Wait for all services to start completely!" -ForegroundColor Green
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
