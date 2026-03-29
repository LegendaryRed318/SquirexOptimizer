# Categorized Gaming Optimizations

This document categorizes the extracted optimization commands from the provided batch script into functional groups. Each category includes a brief description of its purpose and the associated commands.

## System Restore and Recovery

Commands related to creating and managing system restore points, ensuring that users can revert changes if necessary.

```batch
powershell -NoProfile Enable-ComputerRestore -Drive 'C:\' >nul 2>&1
reg delete "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore" /v "RPSessionInterval" /f  >nul 2>&1
reg delete "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\SystemRestore" /v "DisableConfig" /f >nul 2>&1
reg add "HKLM\Software\Microsoft\Windows NT\CurrentVersion\SystemRestore" /v "SystemRestorePointCreationFrequency" /t REG_DWORD /d 0 /f >nul 2>&1
powershell "Checkpoint-Computer -Description 'EXM Free utility'"
powershell "Checkpoint-Computer -Description 'EXM Network utility'"
```

## Network Optimizations (Ping/Latency)

Commands aimed at reducing network latency and improving overall network performance, crucial for online gaming.

```batch
netsh int ip set global taskoffload=enabled >nul 2>&1
reg add "HKLM\SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile" /v "NetworkThrottlingIndex" /t REG_DWORD /d 0xffffffff /f
reg add "HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters" /v "MaxUserPort" /t REG_DWORD /d 65534 /f
reg add "HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters" /v "TcpTimedWaitDelay" /t REG_DWORD /d 30 /f
reg add "HKLM\SYSTEM\CurrentControlSet\Services\Tcpip\Parameters" /v "DefaultTTL" /t REG_DWORD /d 64 /f
netsh int tcp set supplemental internet congestionprovider=ctcp
netsh interface ipv4 set subinterface "Wi-Fi" mtu=1500 store=persistent
netsh interface ipv6 set subinterface "Wi-Fi" mtu=1500 store=persistent
netsh interface ipv4 set subinterface "Ethernet" mtu=1500 store=persistent
netsh interface ipv6 set subinterface "Ethernet" mtu=1500 store=persistent
PowerShell.exe Set-NetOffloadGlobalSetting -ReceiveSegmentCoalescing disabled
reg add "HKLM\SYSTEM\ControlSet001\services\TCPIP6\Parameters" /v "DisabledComponents" /t REG_DWORD /d 255 /f
reg add "HKLM\System\ControlSet001\services\NlaSvc\Parameters\Internet" /v "EnableActiveProbing" /t REG_DWORD /d 0 /f
```

> Note: Network tweaks are hardware- and network-specific. Always provide a revert option and test changes before applying them broadly.

## UI/System Tweaks

Commands that modify user interface elements or system settings for a lighter, more responsive experience.

```batch
reg add "HKCU\Control Panel\Desktop" /v "JPEGImportQuality" /t REG_DWORD /d "256" /f
reg add "HKCU\SOFTWARE\Microsoft\Windows\CurrentVersion\Explorer\Advanced" /v "HideFileExt" /t REG_DWORD /d 0 /f
reg add "HKCR\lnkfile" /v "NeverShowExt" /f
reg add "HKCR\IE.AssocFile.URL" /v "NeverShowExt" /f
# ... many Ext\Settings and Ext\Stats entries (see full script)
```

## App/Service Management

Commands for managing installed applications and Windows services, often involving removal of bloatware or disabling unnecessary services.

```batch
PowerShell -command "& {Get-AppxPackage *microsoft.windowscommunicationsapps* | Remove-AppxPackage}"
powershell:Start-Process -FilePath winget -ArgumentList "install --force  --accept-source-agreements --accept-package-agreements --silent Microsoft.Edge " -NoNewWindow
sc config MapsBroker start= disabled
sc config PrintNotify start= disabled
sc config Spooler start= disabled
```

## Power Management and Performance

Commands that adjust power settings to prioritize performance, which can significantly impact FPS in games.

```batch
reg add "HKLM\SYSTEM\CurrentControlSet\Control\Power\EnergyEstimation\Storage\SD\IdleState\1" /v "IdleExitEnergyMicroJoules" /f 
reg delete "HKLM\SYSTEM\CurrentControlSet\Control\Power\EnergyEstimation\Storage\SD\IdleState\1" /v "IdleExitLatencyMs" /f 
reg add "HKCU\Software\Microsoft\GameBar" /v "GameDVR_Enabled" /t REG_DWORD /d 0 /f
sc config xbgm start= Disabled >nul 2>&1
```

## Telemetry and Privacy

Commands to disable or modify telemetry and data collection settings, which can free up system resources.

```batch
reg add "HKLM\SOFTWARE\Policies\Microsoft\Windows\CloudContent" /v "DisableThirdPartySuggestions" /t REG_DWORD /d 1 /f 
reg add "HKLM\SOFTWARE\Policies\Microsoft\Windows\CloudContent" /v "DisableWindowsConsumerFeatures" /t REG_DWORD /d 1 /f 
reg add "HKLM\SOFTWARE\Policies\Microsoft\Windows\DeliveryOptimization" /v "DODownloadMode" /t REG_DWORD /d 0 /f
# ... additional telemetry-related registry changes
```

## Disk and File System Optimizations

```batch
fsutil behavior set memoryusage 1 >nul 2>&1
fsutil behavior set mftzone 1 >nul 2>&1
```

---

For the full, exhaustive list and context, see the project's `categorized_optimizations_full.md` (or the original batch script). Use the Python module in `core/python_fallback/gaming_optimizer.py` to programmatically apply these tweaks with revert capabilities. Apply with caution — many commands require administrative privileges and can affect system stability.
