# SQUIRE X OPTIMIZER OS - Smart Service Manager
# This script intelligently manages ports and prevents conflicts

Write-Host "🚀 SQUIRE X OPTIMIZER OS - Smart Service Manager" -ForegroundColor Cyan
Write-Host "=================================================" -ForegroundColor Cyan
Write-Host ""

$rootDir = $PSScriptRoot

# Port configuration
$ports = @{
    backend = 3001
    frontend = 1420
    tauri = 1420  # Tauri uses frontend port
}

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

# Function to find next available port
function Find-AvailablePort {
    param([int]$StartPort)
    $port = $StartPort
    while (Test-PortInUse $port) {
        $port++
        if ($port -gt $StartPort + 100) {
            throw "No available ports found in range $($StartPort)-$($StartPort + 100)"
        }
    }
    return $port
}

# Function to kill process using specific port
function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        foreach ($connection in $connections) {
            $process = Get-Process -Id $connection.OwningProcess -ErrorAction SilentlyContinue
            if ($process) {
                Write-Host "  🔄 Stopping process $($process.Name) (PID: $($process.Id)) using port $Port" -ForegroundColor Yellow
                Stop-Process -Id $process.Id -Force -ErrorAction SilentlyContinue
            }
        }
    }
    catch {
        Write-Host "  ℹ️ No process found on port $Port" -ForegroundColor Gray
    }
}

Write-Host "🔍 Checking port availability..." -ForegroundColor Yellow

# Check and resolve port conflicts
foreach ($service in $ports.Keys) {
    $port = $ports[$service]
    if (Test-PortInUse $port) {
        Write-Host "  ⚠️ Port $port for $service is in use" -ForegroundColor Red
        Stop-ProcessOnPort $port
        Start-Sleep -Seconds 1
    }
}

# Verify ports are now available
Write-Host ""
Write-Host "✅ Port status after cleanup:" -ForegroundColor Green
foreach ($service in $ports.Keys) {
    $port = $ports[$service]
    $inUse = Test-PortInUse $port
    $status = if ($inUse) { "❌ In Use" } else { "✅ Available" }
    Write-Host "  $($service.PadRight(10)) : $port $status" -ForegroundColor $(if ($inUse) { "Red" } else { "Green" })
}

Write-Host ""
Write-Host "🚀 Starting services..." -ForegroundColor Cyan

# Start Backend
Write-Host "  📡 Starting Backend API Server on port $($ports.backend)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\backend'; npm run dev"
Start-Sleep -Seconds 3

# Start Frontend
Write-Host "  🎨 Starting Frontend Dev Server on port $($ports.frontend)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\frontend'; npm run dev"
Start-Sleep -Seconds 4

# Start Tauri
Write-Host "  ⚡ Starting Tauri Application..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd '$rootDir\src-tauri'; cargo tauri dev"

Write-Host ""
Write-Host "✅ All services starting!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Service URLs:" -ForegroundColor Cyan
Write-Host "  Backend API   : http://localhost:$($ports.backend)" -ForegroundColor Gray
Write-Host "  Frontend     : http://localhost:$($ports.frontend)" -ForegroundColor Gray
Write-Host "  Tauri App    : Desktop application" -ForegroundColor Gray
Write-Host ""
Write-Host "🔧 Troubleshooting:" -ForegroundColor Yellow
Write-Host "  • If ports are still in use, run this script again" -ForegroundColor Gray
Write-Host "  • Check Windows Firewall if services don't start" -ForegroundColor Gray
Write-Host "  • Ensure all dependencies are installed: npm install" -ForegroundColor Gray
Write-Host ""
Write-Host "Press any key to exit this window..." -ForegroundColor Yellow
$null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
