# dev-all.ps1
# Starts backend, frontend, and Tauri in separate PowerShell windows with port conflict handling.

$rootDir = Split-Path -Parent $MyInvocation.MyCommand.Path

function Test-PortInUse {
    param([int]$Port)
    try {
        $connection = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        return $connection -and $connection.Count -gt 0
    } catch { return $false }
}

function Stop-ProcessOnPort {
    param([int]$Port)
    try {
        $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
        foreach ($connection in $connections) {
            $proc = Get-Process -Id $connection.OwningProcess -ErrorAction SilentlyContinue
            if ($proc) {
                Write-Host "Stopping process $($proc.ProcessName) (PID $($proc.Id)) on port $Port" -ForegroundColor Yellow
                Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
            }
        }
    } catch { }
}

Write-Host "Checking ports and freeing if necessary..."
$portsToCheck = @(3001, 1420)
foreach ($p in $portsToCheck) {
    if (Test-PortInUse $p) {
        Write-Host "Port $p in use. Attempting to free..." -ForegroundColor Yellow
        Stop-ProcessOnPort $p
        Start-Sleep -Seconds 1
    }
}

# Start Backend
Write-Host "Starting backend (port 3001)" -ForegroundColor Cyan
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$rootDir\..\backend'; npm run dev"
Start-Sleep -Seconds 1

# Start Frontend
Write-Host "Starting frontend (port 1420)" -ForegroundColor Cyan
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$rootDir\..\frontend'; npm run dev"
Start-Sleep -Seconds 2

# Start Tauri
Write-Host "Starting Tauri (cargo tauri dev)" -ForegroundColor Cyan
Start-Process pwsh -ArgumentList "-NoExit", "-Command", "cd '$rootDir\..\src-tauri'; cargo tauri dev"

Write-Host "All start commands issued. Check the separate windows for logs." -ForegroundColor Green
