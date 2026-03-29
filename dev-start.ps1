#!/usr/bin/env pwsh

# Function to check if a port is in use
function Test-PortInUse {
    param($Port)
    $connection = Test-NetConnection -ComputerName localhost -Port $Port -WarningAction SilentlyContinue -ErrorAction SilentlyContinue
    return $connection.TcpTestSucceeded
}

# Function to find an available port starting from a base port
function Find-AvailablePort {
    param($BasePort)
    $port = $BasePort
    while (Test-PortInUse -Port $port) {
        $port++
    }
    return $port
}

# Kill processes on ports if they're in use
$ports = @(3000, 3001, 8000)
foreach ($port in $ports) {
    if (Test-PortInUse -Port $port) {
        Write-Host "Killing process on port $port..."
        $processId = Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess
        if ($processId) {
            Stop-Process -Id $processId -Force
        }
    }
}

# Set up environment
$env:VITE_BACKEND_URL = "http://localhost:3001"
$env:PORT = "3000"
$env:BACKEND_PORT = "3001"

# Start backend server
Write-Host "Starting backend server..."
Start-Process -FilePath "pwsh" -ArgumentList "-Command", "cd ./backend; npm install; node server.js" -WindowStyle Normal

# Start frontend development server
Write-Host "Starting frontend development server..."
Start-Process -FilePath "pwsh" -ArgumentList "-Command", "cd ./frontend; npm install; npm run dev" -WindowStyle Normal

# Start Tauri development
Write-Host "Starting Tauri development..."
Start-Process -FilePath "pwsh" -ArgumentList "-Command", "cd ./src-tauri; cargo build --debug" -WindowStyle Normal

Write-Host "Development environment started!"
Write-Host "Frontend: http://localhost:3000"
Write-Host "Backend: http://localhost:3001"
Write-Host ""
Write-Host "Press Ctrl+C to stop all processes"

# Keep the script running
try {
    while ($true) {
        Start-Sleep -Seconds 1
    }
} finally {
    # Cleanup on script exit
    Get-Process | Where-Object { $_.Name -match 'node|cargo|npm' } | Stop-Process -Force
}