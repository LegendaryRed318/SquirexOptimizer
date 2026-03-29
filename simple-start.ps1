# SQUIRE X OPTIMIZER OS - Simple Service Manager
# Clean version to avoid PowerShell syntax issues

Write-Host "🚀 SQUIRE X OPTIMIZER OS - Simple Service Manager" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = $PSScriptRoot

Write-Host "🔍 Checking port availability..." -ForegroundColor Yellow

# Kill any existing Node processes that might be using ports
Write-Host "  🔪 Killing existing Node processes..." -ForegroundColor Yellow
Get-Process -Name "node" -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue

Write-Host "  ✅ Node processes cleared" -ForegroundColor Green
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
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\src-tauri'; cargo tauri dev"

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Service URLs:" -ForegroundColor Cyan
Write-Host "  Backend API   : http://localhost:3001" -ForegroundColor Gray
Write-Host "  Frontend     : http://localhost:1420" -ForegroundColor Gray
Write-Host "  Tauri App    : Desktop application" -ForegroundColor Gray
Write-Host ""
Write-Host "🔧 Troubleshooting:" -ForegroundColor Yellow
Write-Host "  • If ports are still in use, run this script again" -ForegroundColor Gray
Write-Host "  • Manual port kill: Get-Process -Name 'node' | Stop-Process -Force" -ForegroundColor Gray
Write-Host ""

Write-Host "Press any key to exit this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
