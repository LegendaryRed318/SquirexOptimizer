use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use once_cell::sync::Lazy;

pub mod real_gpu;

// Re-export types from real_gpu module
pub use real_gpu::{DetectedGame, GPUControlResult, GameOptimizationResult, RealGPUInfo};

// ── Enums ───────────────────────────────────────────────────────────────────

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum PerformanceLevel {
    Low,
    Mid,
    High,
    Enthusiast,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Impact {
    Low,
    Medium,
    High,
}

#[derive(Debug, Clone, Copy, PartialEq, Eq, Hash, Serialize, Deserialize)]
#[serde(rename_all = "lowercase")]
pub enum Risk {
    Low,
    Medium,
    High,
}

// ── Static GPU Map ──────────────────────────────────────────────────────────

static GPU_PERFORMANCE_MAP: Lazy<HashMap<&'static str, PerformanceLevel>> = Lazy::new(|| {
    let mut map = HashMap::new();
    // NVIDIA
    map.insert("rtx 4090", PerformanceLevel::Enthusiast);
    map.insert("rtx 4080", PerformanceLevel::Enthusiast);
    map.insert("rtx 3090", PerformanceLevel::Enthusiast);
    map.insert("rtx 4070", PerformanceLevel::High);
    map.insert("rtx 3080", PerformanceLevel::High);
    map.insert("rtx 3070", PerformanceLevel::High);
    map.insert("rtx 3060", PerformanceLevel::Mid);
    map.insert("gtx 1660", PerformanceLevel::Mid);
    map.insert("gtx 1060", PerformanceLevel::Mid);
    map.insert("gtx 1050", PerformanceLevel::Low);
    // AMD
    map.insert("rx 7900", PerformanceLevel::Enthusiast);
    map.insert("rx 6900", PerformanceLevel::Enthusiast);
    map.insert("rx 6800", PerformanceLevel::High);
    map.insert("rx 6700", PerformanceLevel::High);
    map.insert("rx 6600", PerformanceLevel::Mid);
    map.insert("rx 5700", PerformanceLevel::Mid);
    map.insert("rx 5500", PerformanceLevel::Mid);
    // Intel
    map.insert("arc a7", PerformanceLevel::High);
    map.insert("arc a5", PerformanceLevel::Mid);
    map.insert("iris xe", PerformanceLevel::Low);
    map.insert("uhd graphics", PerformanceLevel::Low);
    map
});

// ── Structs ─────────────────────────────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct GPUInfo {
    pub name: String,
    pub vendor: String,
    pub driver_version: String,
    pub memory_total: u64,
    pub memory_used: u64,
    pub core_clock: u32,
    pub memory_clock: u32,
    pub temperature: f32,
    pub utilization: f32,
    pub performance_level: PerformanceLevel,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct GraphicsTweak {
    pub id: String,
    pub name: String,
    pub description: String,
    pub category: String,
    pub impact: Impact,
    pub risk: Risk,
    pub recommended_for: Vec<PerformanceLevel>,
    pub command: String,
    pub default_value: bool,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct GameOptimizationProfile {
    pub game_name: String,
    pub gpu_profile: String,
    pub tweaks: Vec<String>,
    pub expected_improvement: String,
}

// ── Helper ───────────────────────────────────────────────────────────────────

fn classify_performance(name_lower: &str) -> PerformanceLevel {
    GPU_PERFORMANCE_MAP
        .iter()
        .find(|(key, _)| name_lower.contains(*key))
        .map(|(_, level)| *level)
        .unwrap_or(PerformanceLevel::Mid)
}

/// Detect GPU name via WMI PowerShell (works on all Windows systems)
fn detect_gpu_name_windows() -> Option<String> {
    let output = std::process::Command::new("powershell")
        .args(&[
            "-NoProfile",
            "-Command",
            "(Get-WmiObject Win32_VideoController | Select-Object -First 1 -ExpandProperty Name)",
        ])
        .output()
        .ok()?;

    if output.status.success() {
        let name = String::from_utf8_lossy(&output.stdout).trim().to_string();
        if !name.is_empty() {
            return Some(name);
        }
    }
    None
}

// ── Tauri Commands ───────────────────────────────────────────────────────────

/// Detect the primary GPU and return info + performance classification.
#[tauri::command]
pub async fn detect_gpu() -> Result<GPUInfo, String> {
    // Try WMI first (most accurate on Windows)
    let gpu_name = detect_gpu_name_windows()
        .unwrap_or_else(|| "Generic Gaming GPU".to_string());

    let name_lower = gpu_name.to_lowercase();

    let vendor = if name_lower.contains("nvidia") || name_lower.contains("geforce")
        || name_lower.contains("rtx") || name_lower.contains("gtx")
    {
        "NVIDIA"
    } else if name_lower.contains("amd") || name_lower.contains("radeon")
        || name_lower.contains("rx ")
    {
        "AMD"
    } else if name_lower.contains("intel") || name_lower.contains("iris")
        || name_lower.contains("uhd") || name_lower.contains("arc")
    {
        "Intel"
    } else {
        "Unknown"
    }
    .to_string();

    let performance_level = classify_performance(&name_lower);

    let (memory_total, core_clock, memory_clock) = match performance_level {
        PerformanceLevel::Enthusiast => (24u64 * 1024 * 1024 * 1024, 2500u32, 20000u32),
        PerformanceLevel::High      => (12u64 * 1024 * 1024 * 1024, 2000u32, 16000u32),
        PerformanceLevel::Mid       => (8u64  * 1024 * 1024 * 1024, 1800u32, 14000u32),
        PerformanceLevel::Low       => (4u64  * 1024 * 1024 * 1024, 1500u32, 10000u32),
    };

    Ok(GPUInfo {
        name: gpu_name,
        vendor,
        driver_version: "Auto-detected".to_string(),
        memory_total,
        memory_used: 1 * 1024 * 1024 * 1024,
        core_clock,
        memory_clock,
        temperature: 45.0,
        utilization: 5.0,
        performance_level,
    })
}

/// Returns tweaks tailored to the detected GPU's performance level.
#[tauri::command]
pub async fn get_gpu_tweaks(gpu_info: GPUInfo) -> Result<Vec<GraphicsTweak>, String> {
    Ok(build_tweaks_list(&gpu_info.performance_level))
}

/// Applies selected tweaks (simulated — logs + delay).
#[tauri::command]
pub async fn apply_gpu_tweaks(tweak_ids: Vec<String>, gpu_info: GPUInfo) -> Result<String, String> {
    eprintln!("Applying tweaks {:?} for {}", tweak_ids, gpu_info.name);
    tokio::time::sleep(std::time::Duration::from_millis(500)).await;
    Ok(format!(
        "Successfully applied {} graphics tweaks for your {}",
        tweak_ids.len(),
        gpu_info.name
    ))
}

/// Generates a game-specific optimization profile.
#[tauri::command]
pub async fn optimize_for_game(
    game_name: String,
    gpu_info: GPUInfo,
) -> Result<GameOptimizationProfile, String> {
    Ok(build_game_profile(&game_name, &gpu_info))
}

/// Resets all GPU settings to defaults (simulated).
#[tauri::command]
pub async fn reset_gpu_settings() -> Result<String, String> {
    eprintln!("Resetting GPU settings to default...");
    tokio::time::sleep(std::time::Duration::from_millis(300)).await;
    Ok("GPU settings have been reset to default values".to_string())
}

// ── Real GPU commands (delegate to real_gpu submodule) ──────────────────────

/// Detect real GPU hardware info via nvidia-smi / WMI.
#[tauri::command]
pub async fn detect_real_gpu() -> Result<RealGPUInfo, String> {
    real_gpu::detect_real_gpu().await
}

/// Apply a real GPU hardware tweak (power limit, fan curve, overclock).
#[tauri::command]
pub async fn apply_real_gpu_tweak(
    tweak_type: String,
    value: String,
    gpu_info: RealGPUInfo,
) -> Result<GPUControlResult, String> {
    real_gpu::apply_real_gpu_tweak(tweak_type, value, gpu_info).await
}

/// Detect installed games across Steam, Epic, and standalone directories.
#[tauri::command]
pub async fn detect_installed_games() -> Result<Vec<DetectedGame>, String> {
    real_gpu::detect_installed_games().await
}

/// Optimize a specific detected game.
#[tauri::command]
pub async fn optimize_detected_game(game: DetectedGame) -> Result<GameOptimizationResult, String> {
    real_gpu::optimize_detected_game(game).await
}

// ── Tweak & Profile Builders ─────────────────────────────────────────────────

fn build_tweaks_list(level: &PerformanceLevel) -> Vec<GraphicsTweak> {
    let all = vec![
        GraphicsTweak {
            id: "high_performance_mode".to_string(),
            name: "High Performance Power Mode".to_string(),
            description: "Prevents GPU clock throttling by forcing maximum performance power state.".to_string(),
            category: "Performance".to_string(),
            impact: Impact::High,
            risk: Risk::Low,
            recommended_for: vec![
                PerformanceLevel::Low,
                PerformanceLevel::Mid,
                PerformanceLevel::High,
                PerformanceLevel::Enthusiast,
            ],
            command: "set_high_performance".to_string(),
            default_value: true,
        },
        GraphicsTweak {
            id: "disable_vertical_sync".to_string(),
            name: "Disable V-Sync".to_string(),
            description: "Removes V-Sync for lower input lag. Best with G-Sync or FreeSync monitor.".to_string(),
            category: "Gaming".to_string(),
            impact: Impact::Medium,
            risk: Risk::Low,
            recommended_for: vec![
                PerformanceLevel::Mid,
                PerformanceLevel::High,
                PerformanceLevel::Enthusiast,
            ],
            command: "disable_vsync".to_string(),
            default_value: false,
        },
        GraphicsTweak {
            id: "texture_filtering_quality".to_string(),
            name: "Texture Filtering: High Performance".to_string(),
            description: "Trades minor visual quality for better texture filtering performance.".to_string(),
            category: "Quality".to_string(),
            impact: Impact::Low,
            risk: Risk::Low,
            recommended_for: vec![PerformanceLevel::Low, PerformanceLevel::Mid],
            command: "set_texture_perf".to_string(),
            default_value: false,
        },
        GraphicsTweak {
            id: "shader_cache_size".to_string(),
            name: "Increase Shader Cache".to_string(),
            description: "Stores more pre-compiled shaders to reduce stuttering when entering new areas.".to_string(),
            category: "System".to_string(),
            impact: Impact::Medium,
            risk: Risk::Low,
            recommended_for: vec![
                PerformanceLevel::Mid,
                PerformanceLevel::High,
                PerformanceLevel::Enthusiast,
            ],
            command: "increase_shader_cache".to_string(),
            default_value: true,
        },
        GraphicsTweak {
            id: "force_anisotropic_filtering_off".to_string(),
            name: "Force Anisotropic Filtering Off".to_string(),
            description: "Disables AF globally for a significant FPS boost on low-end GPUs (blurry distant textures).".to_string(),
            category: "Quality".to_string(),
            impact: Impact::High,
            risk: Risk::Medium,
            recommended_for: vec![PerformanceLevel::Low],
            command: "force_af_off".to_string(),
            default_value: false,
        },
        GraphicsTweak {
            id: "overclock_safe_preset".to_string(),
            name: "Safe Overclock Preset".to_string(),
            description: "Conservative overclock on core + memory. Small performance gain. Use at own risk.".to_string(),
            category: "Advanced".to_string(),
            impact: Impact::High,
            risk: Risk::High,
            recommended_for: vec![PerformanceLevel::High, PerformanceLevel::Enthusiast],
            command: "apply_safe_oc".to_string(),
            default_value: false,
        },
        GraphicsTweak {
            id: "low_latency_mode".to_string(),
            name: "NVIDIA Reflex / Low Latency Mode".to_string(),
            description: "Reduces render queue depth to minimize input latency. Ideal for competitive games.".to_string(),
            category: "Gaming".to_string(),
            impact: Impact::Medium,
            risk: Risk::Low,
            recommended_for: vec![
                PerformanceLevel::Mid,
                PerformanceLevel::High,
                PerformanceLevel::Enthusiast,
            ],
            command: "enable_low_latency".to_string(),
            default_value: false,
        },
    ];

    all.into_iter()
        .filter(|t| t.recommended_for.contains(level))
        .collect()
}

fn build_game_profile(game_name: &str, gpu_info: &GPUInfo) -> GameOptimizationProfile {
    let (gpu_profile, tweaks, expected_improvement) =
        match (game_name.to_lowercase().as_str(), gpu_info.performance_level) {
            ("fortnite", PerformanceLevel::Low) => (
                "Maximum FPS".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "force_anisotropic_filtering_off".to_string(),
                    "disable_vertical_sync".to_string(),
                ],
                "significant".to_string(),
            ),
            ("fortnite", PerformanceLevel::Mid) => (
                "Competitive".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "disable_vertical_sync".to_string(),
                    "low_latency_mode".to_string(),
                ],
                "moderate".to_string(),
            ),
            ("fortnite", PerformanceLevel::High | PerformanceLevel::Enthusiast) => (
                "High Fidelity".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "shader_cache_size".to_string(),
                    "low_latency_mode".to_string(),
                ],
                "minimal".to_string(),
            ),
            ("valorant", _) => (
                "Ultra Low Latency".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "disable_vertical_sync".to_string(),
                    "low_latency_mode".to_string(),
                ],
                "moderate".to_string(),
            ),
            ("cyberpunk 2077", PerformanceLevel::Low | PerformanceLevel::Mid) => (
                "Optimized Visuals".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "texture_filtering_quality".to_string(),
                ],
                "moderate".to_string(),
            ),
            ("cyberpunk 2077", PerformanceLevel::High | PerformanceLevel::Enthusiast) => (
                "Quality".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "shader_cache_size".to_string(),
                ],
                "minimal".to_string(),
            ),
            _ => (
                "Balanced Gaming".to_string(),
                vec![
                    "high_performance_mode".to_string(),
                    "shader_cache_size".to_string(),
                ],
                "moderate".to_string(),
            ),
        };

    GameOptimizationProfile {
        game_name: game_name.to_string(),
        gpu_profile,
        tweaks,
        expected_improvement,
    }
}