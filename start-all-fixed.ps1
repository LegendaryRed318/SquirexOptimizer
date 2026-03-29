# SQUIRE X OPTIMIZER OS - Start All Services
# This script starts Backend, Frontend, and Tauri in separate windows

Write-Host "🚀 SQUIRE X OPTIMIZER OS - Starting All Services" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = $PSScriptRoot

# Function to check if port is in use
function Test-PortInUse {
    param([int]$Port)
    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        return $connection.Count -gt 0
    }
    catch {
        return $false
    }
}

# Function to kill process using specific port
function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        foreach ($connection in $connections) {
            $process = Get-Process -Id $connection.OwningProcess -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "  🔄 Stopping $($process.Name) (PID: $($process.Id)) using port $Port" -ForegroundColor Yellow
                Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            }
        }
    }
    catch {
        Write-Host "  ℹ️ No process found on port $Port" -ForegroundColor Gray
    }
}

Write-Host "🔍 Checking for port conflicts..." -ForegroundColor Yellow

# Check and resolve port conflicts
$ports = @(3001, 1420)
foreach ($port in $ports) {
    if (Test-PortInUse $port) {
        Write-Host "  ⚠️ Port $port is in use - attempting to free it..." -ForegroundColor Red
        Stop-ProcessOnPort $port
        Start-Sleep -Seconds 2
    }
}

# Start Backend
Write-Host "📡 Starting Backend API Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\backend'; npm run dev"
Start-Sleep -Seconds 2

# Start Frontend
Write-Host "🎨 Starting Frontend Dev Server..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\frontend'; npm run dev"
Start-Sleep -Seconds 3

# Start Tauri
Write-Host "⚡ Starting Tauri Application..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\src-tauri'; cargo tauri dev"

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "Three PowerShell windows will open:" -ForegroundColor Cyan
Write-Host "  1. Backend API (port 3001)" -ForegroundColor Gray
Write-Host "  2. Frontend Dev Server (port 1420)" -ForegroundColor Gray
Write-Host "  3. Tauri Application" -ForegroundColor Gray
Write-Host ""
Write-Host "Wait for all services to start, then the app will open automatically!" -ForegroundColor Green
Write-Host ""
Write-Host "🔧 If you encounter port conflicts in the future:" -ForegroundColor Yellow
Write-Host "  • Run: .\smart-start.ps1 (recommended)" -ForegroundColor Gray
Write-Host "  • Or use: cd frontend && npm run kill-port" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
