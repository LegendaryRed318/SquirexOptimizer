Development run helper

Use the provided PowerShell helpers to start all services for development.

Start everything (opens three PowerShell windows):

```powershell
.\	ools\dev-all.ps1
```

If you need to free a port (example: 1420):

```powershell
.\tools\kill-port.ps1 -Port 1420
```

To run services individually:

Backend:

```powershell
cd backend
npm run dev
```

Frontend:

```powershell
cd frontend
npm run dev
```

Tauri (requires Rust + cargo + Tauri prerequisites):

```powershell
cd src-tauri
cargo tauri dev
```

Notes:
- These scripts assume PowerShell (pwsh) on Windows.
- If using WSL, run the appropriate commands from the WSL shell.
