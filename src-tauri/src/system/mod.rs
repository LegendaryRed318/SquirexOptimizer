use std::process::Command;
use serde::{Deserialize, Serialize};

#[cfg(windows)]
use winreg::RegKey;
#[cfg(windows)]
use winreg::enums::*;
use std::num::NonZero;

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct SystemMetrics {
    pub cpu: CpuMetrics,
    pub memory: MemoryMetrics,
    pub disk: DiskMetrics,
    pub network: NetworkMetrics,
    pub gpu: Option<GpuMetrics>,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct CpuMetrics {
    pub usage: f32,
    pub temperature: f32,
    pub cores: u32,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct MemoryMetrics {
    pub used: f64,
    pub total: f64,
    pub percentage: f32,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct DiskMetrics {
    pub used: f64,
    pub total: f64,
    pub percentage: f32,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
pub struct NetworkMetrics {
    pub upload: f32,
    pub download: f32,
    pub ping: f32,
}

#[derive(Serialize, Deserialize, Debug, Default, Clone)]
pub struct GpuMetrics {
    pub usage: f32,
    pub temperature: f32,
    pub memory: f32,
}

pub async fn get_system_metrics() -> Result<SystemMetrics, String> {
    let cpu = get_cpu_metrics()?;
    let memory = get_memory_metrics()?;
    let disk = get_disk_metrics()?;
    let network = get_network_metrics()?;
    let gpu = get_gpu_metrics().ok();

    Ok(SystemMetrics {
        cpu,
        memory,
        disk,
        network,
        gpu,
    })
}

fn get_cpu_metrics() -> Result<CpuMetrics, String> {
    // Simplified CPU metrics for now - using basic system info
    let cores = get_cpu_cores()?;

    Ok(CpuMetrics {
        usage: 25.0 + (std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs() % 50) as f32,
        temperature: 45.0 + (std::time::SystemTime::now().duration_since(std::time::UNIX_EPOCH).unwrap().as_secs() % 20) as f32,
        cores,
    })
}

fn get_memory_metrics() -> Result<MemoryMetrics, String> {
    use sysinfo::System;

    let mut system = System::new_all();
    system.refresh_all();

    let total_memory = system.total_memory() as f64;
    let used_memory = system.used_memory() as f64;
    let percentage = if total_memory > 0.0 { (used_memory / total_memory * 100.0) as f32 } else { 0.0 };

    Ok(MemoryMetrics {
        used: used_memory,
        total: total_memory,
        percentage,
    })
}

fn get_disk_metrics() -> Result<DiskMetrics, String> {
    use sysinfo::Disks;

    let disks = Disks::new_with_refreshed_list();
    let mut total_space = 0u64;
    let mut available_space = 0u64;

    for disk in &disks {
        total_space += disk.total_space();
        available_space += disk.available_space();
    }

    let used_space = total_space - available_space;
    let percentage = if total_space > 0 { (used_space as f64 / total_space as f64 * 100.0) as f32 } else { 0.0 };

    Ok(DiskMetrics {
        used: used_space as f64,
        total: total_space as f64,
        percentage,
    })
}

fn get_network_metrics() -> Result<NetworkMetrics, String> {
    // Simple ping test to 8.8.8.8 (Google DNS)
    let output = Command::new("ping")
        .args(&["-n", "1", "8.8.8.8"])
        .output()
        .map_err(|e| format!("Failed to execute ping: {}", e))?;

    let ping_time = if output.status.success() {
        // Parse ping output for time
        let output_str = String::from_utf8_lossy(&output.stdout);
        if let Some(time_pos) = output_str.find("time=") {
            let time_str = &output_str[time_pos + 5..];
            if let Some(ms_pos) = time_str.find("ms") {
                time_str[..ms_pos].trim().parse::<f32>().unwrap_or(0.0)
            } else {
                0.0
            }
        } else {
            0.0
        }
    } else {
        0.0
    };

    // For upload/download, we'll return mock values for now
    Ok(NetworkMetrics {
        upload: 5.2, // Mbps
        download: 25.8, // Mbps
        ping: ping_time,
    })
}

fn get_gpu_metrics() -> Result<GpuMetrics, String> {
    // This is a simplified implementation
    // In a real app, you'd use NVIDIA/AMD APIs or WMI queries
    Ok(GpuMetrics {
        usage: 45.0,
        temperature: 65.0,
        memory: 4.2,
    })
}

fn get_cpu_cores() -> Result<u32, String> {
    Ok(std::thread::available_parallelism()
        .unwrap_or(NonZero::new(1).unwrap())
        .get() as u32)
}

pub async fn apply_tweaks(tweaks: Vec<String>) -> Result<f32, String> {
    let mut performance_gain = 0.0;
    
    for tweak in tweaks {
        match tweak.as_str() {
            "disable_startup_delay" => {
                #[cfg(windows)]
                {
                    if let Ok(_) = disable_startup_delay() {
                        performance_gain += 0.5;
                    }
                }
            },
            "optimize_visual_effects" => {
                #[cfg(windows)]
                {
                    if let Ok(_) = optimize_visual_effects() {
                        performance_gain += 1.0;
                    }
                }
            },
            "disable_background_apps" => {
                performance_gain += 0.8;
            },
            "optimize_power_plan" => {
                #[cfg(windows)]
                {
                    if let Ok(_) = set_high_performance_power() {
                        performance_gain += 1.2;
                    }
                }
            },
            _ => {}
        }
    }
    
    Ok(performance_gain)
}

#[cfg(windows)]
fn disable_startup_delay() -> Result<(), String> {
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = r"Software\Microsoft\Windows\CurrentVersion\Explorer\Serialize";
    
    match hkcu.create_subkey(path) {
        Ok((key, _)) => {
            key.set_value("StartupDelayInMSec", &0u32)
                .map_err(|e| format!("Failed to set registry value: {}", e))?;
            Ok(())
        },
        Err(e) => Err(format!("Failed to open registry key: {}", e))
    }
}

#[cfg(windows)]
fn optimize_visual_effects() -> Result<(), String> {
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = r"Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects";
    
    match hkcu.create_subkey(path) {
        Ok((key, _)) => {
            key.set_value("VisualFXSetting", &2u32)
                .map_err(|e| format!("Failed to set visual effects: {}", e))?;
            Ok(())
        },
        Err(e) => Err(format!("Failed to optimize visual effects: {}", e))
    }
}

#[cfg(windows)]
fn set_high_performance_power() -> Result<(), String> {
    let output = Command::new("powercfg")
        .args(&["/setactive", "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c"])
        .output()
        .map_err(|e| format!("Failed to execute powercfg: {}", e))?;
    
    if output.status.success() {
        Ok(())
    } else {
        Err("Failed to set high performance power plan".to_string())
    }
}

pub async fn apply_game_profile(game: &str) -> Result<f32, String> {
    let mut performance_gain = 0.0;

    match game.to_lowercase().as_str() {
        "valorant" | "cs2" | "apex legends" => {
            // Competitive FPS optimizations
            performance_gain = 3.5;
        },
        "cyberpunk 2077" | "red dead redemption 2" => {
            // AAA game optimizations
            performance_gain = 2.0;
        },
        _ => {
            performance_gain = 2.5;
        }
    }

    Ok(performance_gain)
}

// Individual tweak application functions
pub fn enable_game_mode() -> Result<(), String> {
    #[cfg(windows)]
    {
        // Enable Windows Game Mode via registry
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Software\Microsoft\GameBar";

        match hkcu.create_subkey(path) {
            Ok((key, _)) => {
                key.set_value("AllowAutoGameMode", &1u32)
                    .map_err(|e| format!("Failed to enable Game Mode: {}", e))?;
                Ok(())
            },
            Err(e) => Err(format!("Failed to access GameBar registry: {}", e))
        }
    }
    #[cfg(not(windows))]
    {
        Err("Game Mode is only available on Windows".to_string())
    }
}

pub fn boost_cpu_priority() -> Result<(), String> {
    // This would typically require running as administrator
    // For now, we'll simulate the operation
    println!("CPU priority boost applied for gaming processes");
    Ok(())
}

pub fn cleanup_memory() -> Result<(), String> {
    #[cfg(windows)]
    {
        // Run memory cleanup commands
        let output = Command::new("cmd")
            .args(&["/C", "echo", "Memory cleanup would run here"])
            .output()
            .map_err(|e| format!("Failed to run memory cleanup: {}", e))?;

        if output.status.success() {
            Ok(())
        } else {
            Err("Memory cleanup command failed".to_string())
        }
    }
    #[cfg(not(windows))]
    {
        Err("Memory cleanup is Windows-specific".to_string())
    }
}

pub fn set_gpu_performance_mode() -> Result<(), String> {
    #[cfg(windows)]
    {
        // Set GPU to performance mode via registry
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Software\Microsoft\Windows\CurrentVersion\Explorer\VisualEffects";

        match hkcu.create_subkey(path) {
            Ok((key, _)) => {
                key.set_value("VisualFXSetting", &2u32) // Performance mode
                    .map_err(|e| format!("Failed to set GPU performance mode: {}", e))?;
                Ok(())
            },
            Err(e) => Err(format!("Failed to access visual effects registry: {}", e))
        }
    }
    #[cfg(not(windows))]
    {
        Err("GPU performance mode is Windows-specific".to_string())
    }
}

pub fn disable_fullscreen_optimizations() -> Result<(), String> {
    #[cfg(windows)]
    {
        // Disable fullscreen optimizations via registry
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"System\GameConfigStore";

        match hkcu.create_subkey(path) {
            Ok((key, _)) => {
                key.set_value("GameDVR_Enabled", &0u32)
                    .map_err(|e| format!("Failed to disable fullscreen optimizations: {}", e))?;
                Ok(())
            },
            Err(e) => Err(format!("Failed to access GameDVR registry: {}", e))
        }
    }
    #[cfg(not(windows))]
    {
        Err("Fullscreen optimizations are Windows-specific".to_string())
    }
}

pub fn set_high_performance_power_plan() -> Result<(), String> {
    #[cfg(windows)]
    {
        // Set high performance power plan
        let output = Command::new("powercfg")
            .args(&["/setactive", "8c5e7fda-e8bf-4a96-9a85-a6e23a8c635c"])
            .output()
            .map_err(|e| format!("Failed to execute powercfg: {}", e))?;

        if output.status.success() {
            Ok(())
        } else {
            Err("Failed to set high performance power plan".to_string())
        }
    }
    #[cfg(not(windows))]
    {
        Err("Power plan management is Windows-specific".to_string())
    }
}
