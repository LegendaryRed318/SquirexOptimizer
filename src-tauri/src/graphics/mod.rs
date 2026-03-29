use std::process::Command;

pub async fn detect_gpu_vendor() -> Result<String, String> {
    #[cfg(windows)]
    {
        // Try to get GPU info using wmic
        let output = Command::new("wmic")
            .args(&["path", "win32_VideoController", "get", "name"])
            .output();
        
        if let Ok(output) = output {
            let gpu_info = String::from_utf8_lossy(&output.stdout);
            let lines: Vec<&str> = gpu_info.lines().collect();
            
            if lines.len() > 1 {
                let gpu_name = lines[1].trim();
                if !gpu_name.is_empty() {
                    return Ok(gpu_name.to_string());
                }
            }
        }
    }
    
    Ok("Unknown GPU".to_string())
}

pub async fn apply_gpu_settings(settings: Vec<String>) -> Result<(), String> {
    for setting in settings {
        match setting.as_str() {
            "hardware_acceleration" => {
                #[cfg(windows)]
                enable_hardware_acceleration()?;
            },
            "high_performance_mode" => {
                #[cfg(windows)]
                set_gpu_performance_mode()?;
            },
            _ => {}
        }
    }
    Ok(())
}

#[cfg(windows)]
fn enable_hardware_acceleration() -> Result<(), String> {
    use winreg::RegKey;
    use winreg::enums::*;
    
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = r"Software\Microsoft\Avalon.Graphics";
    
    match hkcu.create_subkey(path) {
        Ok((key, _)) => {
            key.set_value("DisableHWAcceleration", &0u32)
                .map_err(|e| format!("Failed to enable hardware acceleration: {}", e))?;
            Ok(())
        },
        Err(e) => Err(format!("Failed to access registry: {}", e))
    }
}

#[cfg(windows)]
fn set_gpu_performance_mode() -> Result<(), String> {
    use winreg::RegKey;
    use winreg::enums::*;
    
    let hkcu = RegKey::predef(HKEY_CURRENT_USER);
    let path = r"Software\Microsoft\DirectX\UserGpuPreferences";
    
    match hkcu.create_subkey(path) {
        Ok(_) => Ok(()),
        Err(e) => Err(format!("Failed to set GPU performance mode: {}", e))
    }
}
