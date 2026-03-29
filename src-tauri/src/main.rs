#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod commands;
mod gpu_detection;
mod ai_assistant;
mod optimization;

fn main() {
    tauri::Builder::default()
        .invoke_handler(tauri::generate_handler![
            // System monitoring
            commands::get_system_metrics,
            commands::get_cpu_usage,
            commands::get_memory_usage,
            commands::get_disk_usage,
            commands::get_network_usage,
            // AI Assistant
            ai_assistant::ask_ai_assistant,
            ai_assistant::get_ai_recommendations,
            ai_assistant::scan_system_for_optimizations,
            // Optimization
            optimization::perform_auto_optimization,
            optimization::get_optimization_status,
            // GPU Tuner commands (original)
            gpu_detection::detect_gpu,
            gpu_detection::get_gpu_tweaks,
            gpu_detection::apply_gpu_tweaks,
            gpu_detection::optimize_for_game,
            gpu_detection::reset_gpu_settings,
            // Real GPU Hardware Integration
            gpu_detection::detect_real_gpu,
            gpu_detection::apply_real_gpu_tweak,
            gpu_detection::detect_installed_games,
            gpu_detection::optimize_detected_game,
        ])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
