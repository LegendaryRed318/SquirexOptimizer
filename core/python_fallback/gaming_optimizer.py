"""
Gaming Optimizer - Python fallback utilities

This module provides programmatic wrappers around the batch commands extracted from the project's script.
Each method executes Windows commands using subprocess and returns the stdout/stderr. Use with caution; many
operations require administrative privileges and can modify system behavior.

Example usage of snapshot functionality:

    # Create a system state snapshot manager
    snapshot_manager = SystemStateSnapshot()
    
    # Create a snapshot of specific registry keys and services
    snapshot_manager.create_snapshot(
        name="before_optimization",
        registry_keys=[
            "HKEY_LOCAL_MACHINE\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters",
            "HKEY_LOCAL_MACHINE\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile"
        ],
        services=[
            "SuperFetch",
            "SysMain",
            "WindowsSearch"
        ]
    )
    
    # List all available snapshots
    snapshots = snapshot_manager.list_snapshots()
    
    # Restore a snapshot if needed
    snapshot_manager.restore_snapshot("before_optimization")

Place this file in `core/python_fallback/gaming_optimizer.py` and run as a script for simple testing.
"""

import subprocess
import shlex
import os
import json
from typing import List, Optional, Dict, Any
from pathlib import Path
import datetime


def run_command(command: str, shell: bool = True) -> str:
    """Run a command and return the output or error string."""
    try:
        result = subprocess.run(command, shell=shell, capture_output=True, text=True, check=True)
        return result.stdout.strip()
    except subprocess.CalledProcessError as e:
        return f"ERROR: {e.stderr.strip()}"
    except Exception as e:
        return f"ERROR: {str(e)}"


# --- Snapshot manager & helpers -------------------------------------------------
SNAPSHOT_DIR = Path(__file__).resolve().parent
SNAPSHOT_FILE = SNAPSHOT_DIR / "snapshots.json"


class SnapshotManager:
    def __init__(self, path: Path = SNAPSHOT_FILE):
        self.path = Path(path)
        if not self.path.exists():
            self._write({})

    def _read(self) -> Dict[str, Any]:
        try:
            return json.loads(self.path.read_text())
        except Exception:
            return {}

    def _write(self, data: Dict[str, Any]):
        self.path.write_text(json.dumps(data, indent=2))

    def save_snapshot(self, name: str, payload: Dict[str, Any]):
        data = self._read()
        ts = datetime.datetime.utcnow().isoformat() + "Z"
        data[name] = {"meta": {"created_at": ts}, "payload": payload}
        self._write(data)

    def load_snapshot(self, name: str) -> Optional[Dict[str, Any]]:
        data = self._read()
        return data.get(name)

    def list_snapshots(self) -> List[str]:
        return list(self._read().keys())

    def delete_snapshot(self, name: str):
        data = self._read()
        if name in data:
            del data[name]
            self._write(data)


# Registry helpers
def query_registry_value(root_path: str, value_name: str) -> Optional[Dict[str, Any]]:
    """Query a registry value using reg.exe and return a dict or None if not found."""
    cmd = f"reg query \"{root_path}\" /v \"{value_name}\""
    out = run_command(cmd)
    if out.startswith("ERROR:"):
        return None
    # Parse lines like: "    ValueName    REG_DWORD    0x1"
    parts = out.strip().splitlines()
    for line in parts:
        if value_name in line:
            toks = [t for t in line.split(" ") if t]
            # last token is value, middle is type
            if len(toks) >= 3:
                val_type = toks[-2]
                val = toks[-1]
                return {"name": value_name, "type": val_type, "value": val}
    return None


def set_registry_value(root_path: str, value_name: str, reg_type: str, value: str) -> str:
    # Use reg add (expects numeric for REG_DWORD etc). We pass value as-is.
    cmd = f"reg add \"{root_path}\" /v \"{value_name}\" /t {reg_type} /d {value} /f"
    return run_command(cmd)


def delete_registry_value(root_path: str, value_name: str) -> str:
    cmd = f"reg delete \"{root_path}\" /v \"{value_name}\" /f"
    return run_command(cmd)


def export_registry_key(root_path: str, file_path: str) -> str:
    """Export a registry key and its values to a .reg file."""
    cmd = f"reg export \"{root_path}\" \"{file_path}\" /y"
    return run_command(cmd)


def import_registry_file(file_path: str) -> str:
    """Import a .reg file into the registry."""
    cmd = f"reg import \"{file_path}\""
    return run_command(cmd)


def query_service_state(service_name: str) -> Optional[Dict[str, Any]]:
    """Query the current state and startup type of a Windows service."""
    cmd = f"sc qc \"{service_name}\""
    out = run_command(cmd)
    if out.startswith("ERROR:"):
        return None
    
    state = {}
    for line in out.splitlines():
        if "START_TYPE" in line:
            state["start_type"] = line.split(":")[-1].strip()
        elif "STATE" in line:
            state["state"] = line.split(":")[-1].strip()
    
    return state if state else None


class SystemStateSnapshot:
    """Manages system state snapshots including registry keys and service states."""
    def __init__(self, snapshot_dir: Path = SNAPSHOT_DIR):
        self.snapshot_dir = Path(snapshot_dir)
        self.snapshot_dir.mkdir(exist_ok=True)
        self.manager = SnapshotManager()

    def _get_snapshot_path(self, name: str) -> Path:
        """Get the directory path for a specific snapshot."""
        return self.snapshot_dir / f"snapshot_{name}"

    def create_snapshot(self, name: str, registry_keys: List[str], services: List[str]) -> Dict[str, Any]:
        """Create a snapshot of specified registry keys and service states."""
        snapshot_path = self._get_snapshot_path(name)
        snapshot_path.mkdir(exist_ok=True)
        
        # Backup registry keys
        registry_backups = {}
        for key in registry_keys:
            reg_file = snapshot_path / f"{key.replace('\\', '_')}.reg"
            result = export_registry_key(key, str(reg_file))
            registry_backups[key] = str(reg_file)
        
        # Backup service states
        service_states = {}
        for service in services:
            state = query_service_state(service)
            if state:
                service_states[service] = state
        
        # Save snapshot metadata
        snapshot_data = {
            "registry_backups": registry_backups,
            "service_states": service_states,
            "timestamp": datetime.datetime.utcnow().isoformat() + "Z"
        }
        
        self.manager.save_snapshot(name, snapshot_data)
        return snapshot_data

    def restore_snapshot(self, name: str) -> Dict[str, Any]:
        """Restore system state from a snapshot."""
        snapshot = self.manager.load_snapshot(name)
        if not snapshot:
            return {"error": f"Snapshot '{name}' not found"}

        results = {"registry": {}, "services": {}}
        
        # Restore registry keys
        for key, reg_file in snapshot["payload"]["registry_backups"].items():
            if Path(reg_file).exists():
                results["registry"][key] = import_registry_file(reg_file)
        
        # Restore service states
        for service, state in snapshot["payload"]["service_states"].items():
            if state.get("start_type"):
                cmd = f"sc config {service} start= {state['start_type']}"
                results["services"][f"{service}_config"] = run_command(cmd)
            
            if state.get("state") == "RUNNING":
                cmd = f"sc start {service}"
                results["services"][f"{service}_start"] = run_command(cmd)
            elif state.get("state") == "STOPPED":
                cmd = f"sc stop {service}"
                results["services"][f"{service}_stop"] = run_command(cmd)
        
        return results

    def list_snapshots(self) -> List[Dict[str, Any]]:
        """List all available snapshots with their metadata."""
        snapshots = self.manager.list_snapshots()
        return [
            {
                "name": name,
                **self.manager.load_snapshot(name)
            }
            for name in snapshots
        ]

    def delete_snapshot(self, name: str):
        """Delete a snapshot and its associated files."""
        snapshot_path = self._get_snapshot_path(name)
        if snapshot_path.exists():
            for file in snapshot_path.glob("*.reg"):
                file.unlink()
            snapshot_path.rmdir()
        self.manager.delete_snapshot(name)


def main():
    """CLI interface for gaming optimizer with snapshot management."""
    import argparse
    
    parser = argparse.ArgumentParser(description="Gaming Optimizer with System State Snapshot Management")
    subparsers = parser.add_subparsers(dest="command", help="Commands")
    
    # Snapshot commands
    snapshot_parser = subparsers.add_parser("snapshot", help="Manage system state snapshots")
    snapshot_subparsers = snapshot_parser.add_subparsers(dest="snapshot_command", help="Snapshot commands")
    
    # Create snapshot
    create_parser = snapshot_subparsers.add_parser("create", help="Create a new snapshot")
    create_parser.add_argument("name", help="Name of the snapshot")
    create_parser.add_argument("--registry", "-r", nargs="+", help="Registry keys to backup", default=[])
    create_parser.add_argument("--services", "-s", nargs="+", help="Services to backup", default=[])
    
    # List snapshots
    snapshot_subparsers.add_parser("list", help="List all snapshots")
    
    # Restore snapshot
    restore_parser = snapshot_subparsers.add_parser("restore", help="Restore a snapshot")
    restore_parser.add_argument("name", help="Name of the snapshot to restore")
    
    # Delete snapshot
    delete_parser = snapshot_subparsers.add_parser("delete", help="Delete a snapshot")
    delete_parser.add_argument("name", help="Name of the snapshot to delete")
    
    args = parser.parse_args()
    
    if not args.command:
        parser.print_help()
        return
    
    snapshot_manager = SystemStateSnapshot()
    
    if args.command == "snapshot":
        if args.snapshot_command == "create":
            result = snapshot_manager.create_snapshot(args.name, args.registry, args.services)
            print(f"Created snapshot '{args.name}':")
            print(json.dumps(result, indent=2))
        
        elif args.snapshot_command == "list":
            snapshots = snapshot_manager.list_snapshots()
            print("Available snapshots:")
            print(json.dumps(snapshots, indent=2))
        
        elif args.snapshot_command == "restore":
            print(f"Restoring snapshot '{args.name}'...")
            result = snapshot_manager.restore_snapshot(args.name)
            print(json.dumps(result, indent=2))
        
        elif args.snapshot_command == "delete":
            snapshot_manager.delete_snapshot(args.name)
            print(f"Deleted snapshot '{args.name}'")
        
        else:
            snapshot_parser.print_help()


if __name__ == "__main__":
    main()


# Service helpers
def query_service(service_name: str) -> Dict[str, Any]:
    """Return a dict with start_type and state for the service."""
    info = {"service": service_name, "start_type": None, "state": None}
    qc = run_command(f"sc qc {service_name}")
    if not qc.startswith("ERROR:"):
        for line in qc.splitlines():
            if "START_TYPE" in line:
                info["start_type"] = line.split(":", 1)[1].strip()
    q = run_command(f"sc query {service_name}")
    if not q.startswith("ERROR:"):
        for line in q.splitlines():
            if "STATE" in line:
                info["state"] = line.split(":", 1)[1].strip()
    return info


def set_service_start_type(service_name: str, start_type_token: str) -> str:
    # start_type_token expected like 'AUTO_START' or 'DISABLED' or 'DEMAND_START' etc as used by sc qc
    # Convert to sc config values: auto, demand, disabled
    mapping = {"AUTO_START": "auto", "DEMAND_START": "demand", "DISABLED": "disabled"}
    target = mapping.get(start_type_token.upper(), start_type_token)
    return run_command(f"sc config {service_name} start= {target}")


def start_service(service_name: str) -> str:
    return run_command(f"sc start {service_name}")


def stop_service(service_name: str) -> str:
    return run_command(f"sc stop {service_name}")

# High-level snapshot functions
def snapshot_registry_keys(keys: List[Dict[str, str]], snapshot_name: str) -> Dict[str, Any]:
    """keys: list of {root: 'HKLM\\...', name: 'ValueName'}"""
    sm = SnapshotManager()
    payload = {"registry": {}, "services": {}}
    for k in keys:
        root = k.get("root")
        name = k.get("name")
        val = query_registry_value(root, name)
        payload["registry"][f"{root}|{name}"] = val
    sm.save_snapshot(snapshot_name, payload)
    return payload


def restore_registry_snapshot(snapshot_name: str) -> Dict[str, Any]:
    sm = SnapshotManager()
    snap = sm.load_snapshot(snapshot_name)
    if not snap:
        return {"error": "snapshot not found"}
    results = {"restored": []}
    for key, val in (snap.get("payload", {}).get("registry", {}) or {}).items():
        root, name = key.split("|", 1)
        if val is None:
            # previously missing -> delete (no-op)
            results[ key ] = delete_registry_value(root, name)
        else:
            # val contains type like REG_DWORD and hex value; attempt to write raw
            r = set_registry_value(root, name, val.get("type", "REG_SZ"), val.get("value", ""))
            results[key] = r
    return results


def snapshot_services(service_names: List[str], snapshot_name: str) -> Dict[str, Any]:
    sm = SnapshotManager()
    payload = {"registry": {}, "services": {}}
    for s in service_names:
        payload["services"][s] = query_service(s)
    sm.save_snapshot(snapshot_name, payload)
    return payload


def restore_services_snapshot(snapshot_name: str) -> Dict[str, Any]:
    sm = SnapshotManager()
    snap = sm.load_snapshot(snapshot_name)
    if not snap:
        return {"error": "snapshot not found"}
    results = {}
    for s, info in (snap.get("payload", {}).get("services", {}) or {}).items():
        start = info.get("start_type")
        state = info.get("state")
        if start:
            results[f"{s}.start"] = set_service_start_type(s, start)
        # If it was running before, try to start it
        if state and "RUNNING" in state.upper():
            results[f"{s}.state"] = start_service(s)
    return results



class SystemOptimizations:
    def enable_system_restore(self, drive: str = 'C:') -> str:
        cmd = f"powershell -NoProfile Enable-ComputerRestore -Drive '{drive}'"
        return run_command(cmd)

    def create_system_restore_point(self, description: str = 'Gaming Optimization Restore Point') -> str:
        cmd = f"powershell -NoProfile Checkpoint-Computer -Description '{description}'"
        return run_command(cmd)

    def configure_restore_point_frequency(self, frequency_minutes: int = 0) -> str:
        cmd = (
            f"reg add \"HKLM\\Software\\Microsoft\\Windows NT\\CurrentVersion\\SystemRestore\" "
            f"/v \"SystemRestorePointCreationFrequency\" /t REG_DWORD /d {frequency_minutes} /f"
        )
        return run_command(cmd)

    def remove_restore_point_restrictions(self) -> str:
        cmd1 = "reg delete \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\SystemRestore\" /v \"RPSessionInterval\" /f"
        cmd2 = "reg delete \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\SystemRestore\" /v \"DisableConfig\" /f"
        r1 = run_command(cmd1)
        r2 = run_command(cmd2)
        return f"RPSessionInterval removal: {r1}\nDisableConfig removal: {r2}"


class NetworkOptimizations:
    def disable_network_throttling(self) -> str:
        cmd = (
            "reg add \"HKLM\\SOFTWARE\\Microsoft\\Windows NT\\CurrentVersion\\Multimedia\\SystemProfile\" "
            "/v \"NetworkThrottlingIndex\" /t REG_DWORD /d 0xffffffff /f"
        )
        return run_command(cmd)

    def set_max_user_ports(self, ports: int = 65534) -> str:
        cmd = f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\" /v \"MaxUserPort\" /t REG_DWORD /d {ports} /f"
        return run_command(cmd)

    def set_tcp_timed_wait_delay(self, delay_seconds: int = 30) -> str:
        cmd = f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\" /v \"TcpTimedWaitDelay\" /t REG_DWORD /d {delay_seconds} /f"
        return run_command(cmd)

    def set_default_ttl(self, ttl: int = 64) -> str:
        cmd = f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\" /v \"DefaultTTL\" /t REG_DWORD /d {ttl} /f"
        return run_command(cmd)

    def enable_task_offload(self) -> str:
        return run_command("netsh int ip set global taskoffload=enabled")

    def set_congestion_provider(self, provider: str = "ctcp") -> str:
        return run_command(f"netsh int tcp set supplemental internet congestionprovider={provider}")

    def set_mtu(self, interface_type: str, mtu: int = 1500, ipv_version: int = 4) -> str:
        return run_command(f"netsh interface ipv{ipv_version} set subinterface \"{interface_type}\" mtu={mtu} store=persistent")

    def disable_receive_segment_coalescing(self) -> str:
        return run_command("PowerShell.exe Set-NetOffloadGlobalSetting -ReceiveSegmentCoalescing disabled")

    def disable_ipv6_components(self) -> str:
        return run_command("reg add \"HKLM\\SYSTEM\\CurrentControlSet\\services\\TCPIP6\\Parameters\" /v \"DisabledComponents\" /t REG_DWORD /d 255 /f")

    def disable_nla_active_probing(self) -> str:
        return run_command("reg add \"HKLM\\System\\ControlSet001\\services\\NlaSvc\\Parameters\\Internet\" /v \"EnableActiveProbing\" /t REG_DWORD /d 0 /f")

    def set_tcp_param_for_interface(self, interface_guid: str, tcp_nodelay: int = 1, ack_freq: int = 1, del_ack_ticks: int = 0) -> List[str]:
        cmds = []
        cmds.append(run_command(
            f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{{{interface_guid}}}\" /v TCPNoDelay /t REG_DWORD /d {tcp_nodelay} /f"
        ))
        cmds.append(run_command(
            f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{{{interface_guid}}}\" /v TcpAckFrequency /t REG_DWORD /d {ack_freq} /f"
        ))
        cmds.append(run_command(
            f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Services\\Tcpip\\Parameters\\Interfaces\\{{{interface_guid}}}\" /v TcpDelAckTicks /t REG_DWORD /d {del_ack_ticks} /f"
        ))
        return cmds

    def disable_tcp_heuristics(self) -> str:
        return run_command("netsh int tcp set heuristics Disabled")

    def set_tcp_autotuning_level(self, level: str = "normal") -> str:
        return run_command(f"netsh int tcp set global autotuninglevel={level}")


class UISystemTweaks:
    def disable_jpeg_quality_limit(self, quality: int = 256) -> str:
        return run_command(f"reg add \"HKCU\\Control Panel\\Desktop\" /v \"JPEGImportQuality\" /t REG_DWORD /d {quality} /f")

    def show_file_extensions(self) -> str:
        return run_command(
            "reg add \"HKCU\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\Explorer\\Advanced\" /v \"HideFileExt\" /t REG_DWORD /d 0 /f"
        )

    def set_dark_theme(self) -> str:
        return run_command("reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Themes\\Personalize\" /v AppsUseLightTheme /t REG_DWORD /d 0 /f")

    def disable_ie_extension_hiding(self) -> List[str]:
        keys = [
            "HKCR\\lnkfile", "HKCR\\IE.AssocFile.URL", "HKCR\\IE.AssocFile.WEBSITE",
            "HKCR\\InternetShortcut", "HKCR\\Microsoft.Website", "HKCR\\piffile",
            "HKCR\\SHCmdFile", "HKCR\\LibraryFolder"
        ]
        res = [run_command(f"reg add \"{k}\" /v \"NeverShowExt\" /f") for k in keys]
        return res


class AppServiceManagement:
    def uninstall_appx_package(self, package_name: str) -> str:
        return run_command(f"PowerShell -Command \"& {{Get-AppxPackage *{package_name}* | Remove-AppxPackage}}\"")

    def install_winget_package(self, package_id: str) -> str:
        args = f"install --force --accept-source-agreements --accept-package-agreements --silent {package_id}"
        return run_command(f"powershell -NoProfile -Command \"Start-Process -FilePath winget -ArgumentList '{args}' -Verb RunAs -Wait\"")

    def configure_service(self, service_name: str, start_type: str = "disabled") -> str:
        return run_command(f"sc config {service_name} start= {start_type}")

    def change_scheduled_task_state(self, task_name: str, enable: bool = False) -> str:
        action = "/Enable" if enable else "/Disable"
        return run_command(f"schtasks /Change /TN \"{task_name}\" {action}")


class PowerManagementPerformance:
    def disable_storage_energy_estimation(self) -> List[str]:
        cmds = [
            "reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\EnergyEstimation\\Storage\\SD\\IdleState\\1\" /v \"IdleExitEnergyMicroJoules\" /f",
            "reg delete \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\EnergyEstimation\\Storage\\SD\\IdleState\\1\" /v \"IdleExitLatencyMs\" /f",
            "reg delete \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\EnergyEstimation\\Storage\\SD\\IdleState\\1\" /v \"IdlePowerMw\" /f",
            "reg delete \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\Power\\EnergyEstimation\\Storage\\SD\\IdleState\\1\" /v \"IdleTimeLengthMs\" /t REG_DWORD /f",
        ]
        return [run_command(c) for c in cmds]

    def disable_game_bar_features(self) -> List[str]:
        cmds = [
            "reg add \"HKCU\\Software\\Microsoft\\GameBar\" /v \"UseNexusForGameBarEnabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKCU\\Software\\Microsoft\\GameBar\" /v \"GameDVR_Enabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR\" /v \"AppCaptureEnabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR\" /v \"AudioCaptureEnabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\GameDVR\" /v \"CursorCaptureEnabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKCU\\System\\GameConfigStore\" /v \"GameDVR_Enabled\" /t REG_DWORD /d 0 /f",
            "reg add \"HKLM\\Software\\Policies\\Microsoft\\Windows\\GameDVR\" /v \"AllowgameDVR\" /t REG_DWORD /d 0 /f"
        ]
        return [run_command(c) for c in cmds]

    def disable_xbox_services(self) -> List[str]:
        services = ["xbgm", "XblAuthManager", "XblGameSave", "XboxGipSvc", "XboxNetApiSvc"]
        return [run_command(f"sc config {s} start= Disabled") for s in services]


class TelemetryPrivacy:
    def disable_cloud_content_suggestions(self) -> str:
        return run_command("reg add \"HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\CloudContent\" /v \"DisableThirdPartySuggestions\" /t REG_DWORD /d 1 /f")

    def disable_delivery_optimization(self) -> List[str]:
        cmds = [
            "reg add \"HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\DeliveryOptimization\" /v \"SystemSettingsDownloadMode\" /t REG_DWORD /d 0 /f",
            "reg add \"HKLM\\SOFTWARE\\Microsoft\\Windows\\CurrentVersion\\DeliveryOptimization\\Config\" /v \"DODownloadMode\" /t REG_DWORD /d 0 /f",
            "reg add \"HKLM\\SOFTWARE\\Policies\\Microsoft\\Windows\\DeliveryOptimization\" /v \"DODownloadMode\" /t REG_DWORD /d 0 /f",
        ]
        return [run_command(c) for c in cmds]

    def disable_tailored_experiences(self) -> str:
        return run_command("reg add \"HKEY_CURRENT_USER\\Software\\Microsoft\\Windows\\CurrentVersion\\Privacy\" /v \"TailoredExperiencesWithDiagnosticDataEnabled\" /t REG_DWORD /d 0 /f")

    def disable_autologgers(self) -> List[str]:
        autologgers = [
            "AppModel", "Audio", "AudioCapture", "AudioDiag", "AudioRender", "Bluetooth",
            "Boot", "Camera", "Cellular", "Cert", "CloudFilter", "Comms", "CommsSetup",
            "Containers", "D3D9", "DesktopActivity", "DeviceSetup", "DeviceSetup-USB",
            "DiagSvc", "DirectComposition", "DirectX", "DiskIO", "Display", "DWM",
            "Edge", "EventLog-Application", "EventLog-Security", "EventLog-System",
            "FileIO", "Flighting", "GameBar", "Graphics", "Holographic", "HolographicDevice",
            "iclsClient", "iclsProxy", "LwtNetLog", "Mellanox-Kernel",
            "Microsoft-Windows-AssignedAccess-Trace", "Microsoft-Windows-Setup",
            "NBSMBLOGGER", "PEAuthLog", "RdrLog", "ReadyBoot", "SetupPlatform",
            "SetupPlatformTel", "SocketHeciServer", "SpoolerLogger", "SQMLogger",
            "TCPIPLOGGER", "TileStore", "Tpm", "TPMProvisioningService", "UBPM",
            "WdiContextLog", "WFP-IPsec Trace", "WiFiDriverIHVSession",
            "WiFiDriverIHVSessionRepro", "WiFiSession", "WinPhoneCritical"
        ]
        cmds = [f"reg add \"HKLM\\SYSTEM\\CurrentControlSet\\Control\\WMI\\Autologger\\{a}\" /v \"Start\" /t REG_DWORD /d 0 /f" for a in autologgers]
        return [run_command(c) for c in cmds]


class DiskFileSystemOptimizations:
    def set_memory_usage(self, usage_type: int = 1) -> str:
        return run_command(f"fsutil behavior set memoryusage {usage_type}")

    def set_mft_zone_reservation(self, size: int = 1) -> str:
        return run_command(f"fsutil behavior set mftzone {size}")


# Simple CLI to call categories
if __name__ == '__main__':
    import argparse

    parser = argparse.ArgumentParser(description='Gaming Optimizer CLI (use with admin privileges)')
    parser.add_argument('--category', choices=['system','network','ui','app','power','telemetry','disk','all'], default='all')
    args = parser.parse_args()

    if args.category in ('system','all'):
        s = SystemOptimizations()
        print(s.create_system_restore_point('SquireX Gaming Optimization'))

    if args.category in ('network','all'):
        n = NetworkOptimizations()
        print(n.disable_network_throttling())

    if args.category in ('ui','all'):
        u = UISystemTweaks()
        print(u.disable_jpeg_quality_limit())

    if args.category in ('app','all'):
        a = AppServiceManagement()
        # Example: disable print spooler
        print(a.configure_service('Spooler','disabled'))

    if args.category in ('power','all'):
        p = PowerManagementPerformance()
        print(p.disable_game_bar_features())

    if args.category in ('telemetry','all'):
        t = TelemetryPrivacy()
        print(t.disable_cloud_content_suggestions())

    if args.category in ('disk','all'):
        d = DiskFileSystemOptimizations()
        print(d.set_memory_usage())
