use serde::{Deserialize, Serialize};
use std::time::{Duration, Instant};
use sysinfo::System;
use chrono::Utc;
use dirs;

#[derive(Debug, Serialize, Deserialize)]
pub struct BenchmarkResult {
    pub cpu_score: f32,
    pub memory_score: f32,
    pub disk_score: f32,
    pub overall_score: f32,
    pub duration_ms: u128,
    pub timestamp: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct BenchmarkProgress {
    pub current_test: String,
    pub progress: f32,
    pub message: String,
}

pub async fn run_cpu_benchmark() -> Result<f32, String> {
    let start = Instant::now();
    
    // CPU-intensive calculation
    let mut result = 0u64;
    for i in 0..10_000_000 {
        result = result.wrapping_add(i * i);
    }
    
    let duration = start.elapsed().as_millis();
    
    // Score based on time (lower is better, so invert)
    let score = (10000.0 / duration as f32) * 100.0;
    
    Ok(score.min(100.0))
}

pub async fn run_memory_benchmark() -> Result<f32, String> {
    let start = Instant::now();
    
    // Memory allocation and access test
    let mut data: Vec<Vec<u8>> = Vec::new();
    for _ in 0..1000 {
        let mut vec = Vec::with_capacity(10000);
        for j in 0..10000 {
            vec.push((j % 256) as u8);
        }
        data.push(vec);
    }
    
    // Access patterns
    let mut sum = 0u64;
    for vec in &data {
        for &byte in vec {
            sum = sum.wrapping_add(byte as u64);
        }
    }
    
    let duration = start.elapsed().as_millis();
    
    // Score based on time
    let score = (5000.0 / duration as f32) * 100.0;
    
    Ok(score.min(100.0))
}

pub async fn run_disk_benchmark() -> Result<f32, String> {
    let start = Instant::now();
    
    // Create temp file and write/read
    let temp_dir = std::env::temp_dir();
    let test_file = temp_dir.join("squire_benchmark_test.dat");
    
    // Write test
    let data = vec![0u8; 10_000_000]; // 10MB
    std::fs::write(&test_file, &data)
        .map_err(|e| format!("Write test failed: {}", e))?;
    
    // Read test
    let _read_data = std::fs::read(&test_file)
        .map_err(|e| format!("Read test failed: {}", e))?;
    
    // Cleanup
    let _ = std::fs::remove_file(&test_file);
    
    let duration = start.elapsed().as_millis();
    
    // Score based on time
    let score = (2000.0 / duration as f32) * 100.0;
    
    Ok(score.min(100.0))
}

pub async fn run_full_benchmark() -> Result<BenchmarkResult, String> {
    let start = Instant::now();
    
    // Run all benchmarks
    let cpu_score = run_cpu_benchmark().await?;
    let memory_score = run_memory_benchmark().await?;
    let disk_score = run_disk_benchmark().await?;
    
    // Calculate overall score (weighted average)
    let overall_score = (cpu_score * 0.4 + memory_score * 0.3 + disk_score * 0.3);
    
    let duration_ms = start.elapsed().as_millis();
    
    Ok(BenchmarkResult {
        cpu_score,
        memory_score,
        disk_score,
        overall_score,
        duration_ms,
        timestamp: Utc::now().to_rfc3339(),
    })
}

pub fn get_system_rating(score: f32) -> &'static str {
    match score {
        s if s >= 90.0 => "Excellent",
        s if s >= 75.0 => "Very Good",
        s if s >= 60.0 => "Good",
        s if s >= 45.0 => "Fair",
        s if s >= 30.0 => "Poor",
        _ => "Very Poor",
    }
}

pub fn save_benchmark_result(result: &BenchmarkResult) -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let benchmarks_dir = config_dir.join("squire-optimizer").join("benchmarks");
    std::fs::create_dir_all(&benchmarks_dir)
        .map_err(|e| format!("Failed to create benchmarks directory: {}", e))?;
    
    let filename = format!("benchmark_{}.json", Utc::now().timestamp());
    let benchmark_file = benchmarks_dir.join(filename);
    
    let result_json = serde_json::to_string_pretty(result)
        .map_err(|e| format!("Failed to serialize result: {}", e))?;
    
    std::fs::write(benchmark_file, result_json)
        .map_err(|e| format!("Failed to write result: {}", e))?;
    
    Ok(())
}

pub fn load_benchmark_history() -> Result<Vec<BenchmarkResult>, String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let benchmarks_dir = config_dir.join("squire-optimizer").join("benchmarks");
    
    if !benchmarks_dir.exists() {
        return Ok(Vec::new());
    }
    
    let mut results = Vec::new();
    
    for entry in std::fs::read_dir(benchmarks_dir)
        .map_err(|e| format!("Failed to read benchmarks directory: {}", e))? 
    {
        let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        
        if path.extension().and_then(|s| s.to_str()) == Some("json") {
            let content = std::fs::read_to_string(&path)
                .map_err(|e| format!("Failed to read benchmark file: {}", e))?;
            
            let result: BenchmarkResult = serde_json::from_str(&content)
                .map_err(|e| format!("Failed to parse benchmark: {}", e))?;
            
            results.push(result);
        }
    }
    
    // Sort by timestamp (newest first)
    results.sort_by(|a, b| b.timestamp.cmp(&a.timestamp));
    
    Ok(results)
}
