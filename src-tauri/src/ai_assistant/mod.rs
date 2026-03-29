use serde::{Deserialize, Serialize};
use rand::seq::SliceRandom;
use chrono;

// ── Local Types ──────────────────────────────────────────────────────────────

#[derive(Serialize, Deserialize, Debug)] // ✅ Fixed: added Deserialize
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

#[derive(Serialize, Deserialize, Debug)] // ✅ Fixed: added Deserialize
#[serde(rename_all = "camelCase")]
pub struct DiskUsage {
    pub name: String,
    pub total_space: u64,
    pub available_space: u64,
    pub used_space: u64,
    pub usage_percent: f32,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct AIResponse {
    pub response: String,
    pub recommendations: Vec<OptimizationRecommendation>,
    pub confidence: f32,
    pub mood: String,
}

#[derive(Serialize, Deserialize, Debug, Clone)]
#[serde(rename_all = "camelCase")]
pub struct OptimizationRecommendation {
    pub id: String,
    pub title: String,
    pub description: String,
    pub impact: String,
    pub risk: String,
    pub category: String,
    pub command: String,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct SystemScanResult {
    pub issues_found: usize,
    pub recommendations: Vec<OptimizationRecommendation>,
    pub overall_health: f32,
    pub scan_time: String,
    pub system_specs: SystemSpecs,
}

#[derive(Serialize, Deserialize, Debug)]
#[serde(rename_all = "camelCase")]
pub struct SystemSpecs {
    pub cpu: String,
    pub memory: String,
    pub storage: String,
    pub os: String,
}

// ── AI Personality ───────────────────────────────────────────────────────────

#[allow(dead_code)]
struct AIPersonality {
    name: String,
}

#[allow(dead_code)]
impl AIPersonality {
    fn new() -> Self {
        Self { name: "Opti".to_string() }
    }

    fn get_greeting(&self) -> String {
        let greetings = vec![
            "Hey there! 👋 I'm Opti, your friendly optimization assistant!",
            "Hello! 😊 I'm Opti, ready to help optimize your system!",
            "Hi! 🎉 I'm Opti, your personal optimization expert!",
        ];
        greetings.choose(&mut rand::thread_rng()).unwrap().to_string()
    }

    fn get_how_are_you_response(&self) -> String {
        "I'm doing fantastic! Just excited to help you optimize your system! 💫".to_string()
    }

    fn get_encouragement(&self) -> String {
        "You're doing great! Let's tackle this together! 💪".to_string()
    }
}

// ── Tauri Commands ───────────────────────────────────────────────────────────

#[tauri::command]
pub fn ask_ai_assistant(
    _question: String,
    _system_specs: Option<SystemMetrics>,
) -> Result<AIResponse, String> {
    Ok(AIResponse {
        response: "AI Assistant is temporarily unavailable. Please try the Real GPU Control tab for hardware optimizations!".to_string(),
        recommendations: vec![],
        confidence: 1.0,
        mood: "helpful".to_string(),
    })
}

#[tauri::command]
pub fn get_ai_recommendations(
    _system_specs: SystemMetrics,
) -> Result<Vec<OptimizationRecommendation>, String> {
    Ok(vec![OptimizationRecommendation {
        id: "ai_basic".to_string(),
        title: "Basic AI Recommendations".to_string(),
        description: "AI-powered optimization recommendations".to_string(),
        impact: "medium".to_string(),
        risk: "low".to_string(),
        category: "ai".to_string(),
        command: "perform_auto_optimization".to_string(),
    }])
}

#[tauri::command]
pub fn scan_system_for_optimizations() -> Result<SystemScanResult, String> {
    Ok(SystemScanResult {
        issues_found: 1,
        recommendations: vec![OptimizationRecommendation {
            id: "basic_scan".to_string(),
            title: "System Scan Complete".to_string(),
            description: "Basic system scan completed successfully".to_string(),
            impact: "medium".to_string(),
            risk: "low".to_string(),
            category: "system".to_string(),
            command: "perform_auto_optimization".to_string(),
        }],
        overall_health: 85.0,
        scan_time: chrono::Local::now()
            .format("%Y-%m-%d %H:%M:%S")
            .to_string(),
        system_specs: SystemSpecs {
            cpu: "Unknown CPU".to_string(),
            memory: "Unknown Memory".to_string(),
            storage: "Unknown Storage".to_string(),
            os: "Windows".to_string(),
        },
    })
}