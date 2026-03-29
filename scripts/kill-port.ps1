param(
    [Parameter(Mandatory=$true)]
    [int]$Port
)

Write-Host "Killing processes listening on port $Port..." -ForegroundColor Yellow
try {
    $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    foreach ($c in $connections) {
        $proc = Get-Process -Id $c.OwningProcess -ErrorAction SilentlyContinue
        if ($proc) {
            Write-Host "Stopping $($proc.ProcessName) (PID $($proc.Id))" -ForegroundColor Yellow
            Stop-Process -Id $proc.Id -Force -ErrorAction SilentlyContinue
        }
    }
    Write-Host "Done." -ForegroundColor Green
} catch {
    Write-Host "No processes found or insufficient permissions." -ForegroundColor Red
}