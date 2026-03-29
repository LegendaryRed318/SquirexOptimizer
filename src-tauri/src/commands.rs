use serde::{Deserialize, Serialize};
use sysinfo::{
    CpuExt, DiskExt, NetworkExt, NetworksExt, System, SystemExt,
};

// ── Structs ──────────────────────────────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct SystemMetrics {
    pub cpu_usage: f32,
    pub memory_usage: u64,
    pub total_memory: u64,
    pub disk_usage: Vec<DiskUsage>,
    pub network_received: u64,
    pub network_transmitted: u64,
    pub system_name: String,
    pub os_version: String,
    pub kernel_version: String,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct DiskUsage {
    pub name: String,
    pub total_space: u64,
    pub available_space: u64,
    pub used_space: u64,
    pub usage_percent: f32,
}

// ── Helpers ───────────────────────────────────────────────────────────────────

fn collect_disk_usage(sys: &System) -> Vec<DiskUsage> {
    sys.disks()
        .iter()
        .map(|disk| {
            let total = disk.total_space();
            let available = disk.available_space();
            let used = total.saturating_sub(available);
            let usage_percent = if total > 0 {
                (used as f64 / total as f64 * 100.0) as f32
            } else {
                0.0
            };
            DiskUsage {
                name: disk.name().to_string_lossy().into_owned(),
                total_space: total,
                available_space: available,
                used_space: used,
                usage_percent,
            }
        })
        .collect()
}

fn collect_network_totals(sys: &System) -> (u64, u64) {
    sys.networks()
        .iter()
        .fold((0u64, 0u64), |(rx, tx), (_name, net): (&String, &sysinfo::NetworkData)| {
            (rx + net.received(), tx + net.transmitted())
        })
}

// ── Tauri Commands ────────────────────────────────────────────────────────────

/// Full system snapshot — CPU, RAM, disk, network, OS info.
#[tauri::command]
pub fn get_system_metrics() -> Result<SystemMetrics, String> {
    let mut sys = System::new_all();
    sys.refresh_all();

    let cpu_usage = sys.global_cpu_info().cpu_usage();
    let memory_usage = sys.used_memory();
    let total_memory = sys.total_memory();
    let disk_usage = collect_disk_usage(&sys);
    let (network_received, network_transmitted) = collect_network_totals(&sys);

    Ok(SystemMetrics {
        cpu_usage,
        memory_usage,
        total_memory,
        disk_usage,
        network_received,
        network_transmitted,
        system_name: sys.name().unwrap_or_else(|| "Unknown".to_string()),
        os_version: sys.os_version().unwrap_or_else(|| "Unknown".to_string()),
        kernel_version: sys.kernel_version().unwrap_or_else(|| "Unknown".to_string()),
    })
}

/// Lightweight CPU usage poll.
#[tauri::command]
pub fn get_cpu_usage() -> Result<f32, String> {
    let mut sys = System::new_all();
    sys.refresh_cpu();
    Ok(sys.global_cpu_info().cpu_usage())
}

/// Returns (used_memory_bytes, total_memory_bytes).
#[tauri::command]
pub fn get_memory_usage() -> Result<(u64, u64), String> {
    let mut sys = System::new_all();
    sys.refresh_memory();
    Ok((sys.used_memory(), sys.total_memory()))
}

/// Per-disk usage stats.
#[tauri::command]
pub fn get_disk_usage() -> Result<Vec<DiskUsage>, String> {
    let mut sys = System::new_all();
    sys.refresh_disks_list();
    Ok(collect_disk_usage(&sys))
}

/// Returns (total_received_bytes, total_transmitted_bytes) across all interfaces.
#[tauri::command]
pub fn get_network_usage() -> Result<(u64, u64), String> {
    let mut sys = System::new_all();
    sys.refresh_networks();
    Ok(collect_network_totals(&sys))
}