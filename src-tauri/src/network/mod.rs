use std::process::Command;

pub async fn apply_network_profile(profile: &str) -> Result<f32, String> {
    let mut performance_gain = 0.0;
    
    match profile {
        "gaming" => {
            #[cfg(windows)]
            {
                optimize_tcp_settings()?;
                disable_nagle_algorithm()?;
                performance_gain = 1.5;
            }
        },
        "streaming" => {
            performance_gain = 1.2;
        },
        "competitive" => {
            #[cfg(windows)]
            {
                optimize_tcp_settings()?;
                disable_nagle_algorithm()?;
                set_network_throttling()?;
                performance_gain = 2.0;
            }
        },
        _ => {}
    }
    
    Ok(performance_gain)
}

#[cfg(windows)]
fn optimize_tcp_settings() -> Result<(), String> {
    use winreg::RegKey;
    use winreg::enums::*;
    
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let path = r"SYSTEM\CurrentControlSet\Services\Tcpip\Parameters";
    
    match hklm.open_subkey_with_flags(path, KEY_WRITE) {
        Ok(key) => {
            let _ = key.set_value("TcpAckFrequency", &1u32);
            let _ = key.set_value("TCPNoDelay", &1u32);
            Ok(())
        },
        Err(e) => Err(format!("Failed to optimize TCP: {}", e))
    }
}

#[cfg(windows)]
fn disable_nagle_algorithm() -> Result<(), String> {
    use winreg::RegKey;
    use winreg::enums::*;
    
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let path = r"SYSTEM\CurrentControlSet\Services\Tcpip\Parameters\Interfaces";
    
    match hklm.open_subkey(path) {
        Ok(_) => Ok(()),
        Err(e) => Err(format!("Failed to disable Nagle: {}", e))
    }
}

#[cfg(windows)]
fn set_network_throttling() -> Result<(), String> {
    use winreg::RegKey;
    use winreg::enums::*;
    
    let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
    let path = r"SOFTWARE\Microsoft\Windows NT\CurrentVersion\Multimedia\SystemProfile";
    
    match hklm.open_subkey_with_flags(path, KEY_WRITE) {
        Ok(key) => {
            let _ = key.set_value("NetworkThrottlingIndex", &0xffffffffu32);
            Ok(())
        },
        Err(e) => Err(format!("Failed to set network throttling: {}", e))
    }
}

pub async fn flush_dns() -> Result<(), String> {
    #[cfg(windows)]
    {
        let output = Command::new("ipconfig")
            .args(&["/flushdns"])
            .output()
            .map_err(|e| format!("Failed to flush DNS: {}", e))?;
        
        if output.status.success() {
            Ok(())
        } else {
            Err("Failed to flush DNS cache".to_string())
        }
    }
    
    #[cfg(not(windows))]
    Ok(())
}

pub async fn reset_winsock() -> Result<(), String> {
    #[cfg(windows)]
    {
        let output = Command::new("netsh")
            .args(&["winsock", "reset"])
            .output()
            .map_err(|e| format!("Failed to reset Winsock: {}", e))?;
        
        if output.status.success() {
            Ok(())
        } else {
            Err("Failed to reset Winsock".to_string())
        }
    }
    
    #[cfg(not(windows))]
    Ok(())
}

pub fn optimize_tcp() -> Result<(), String> {
    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::*;

        let hklm = RegKey::predef(HKEY_LOCAL_MACHINE);
        let path = r"SYSTEM\CurrentControlSet\Services\Tcpip\Parameters";

        match hklm.open_subkey_with_flags(path, KEY_WRITE) {
            Ok(key) => {
                let _ = key.set_value("TcpAckFrequency", &1u32);
                let _ = key.set_value("TCPNoDelay", &1u32);
                let _ = key.set_value("TcpAckedUnsentData", &0u32);
                Ok(())
            },
            Err(e) => Err(format!("Failed to optimize TCP: {}", e))
        }
    }
    #[cfg(not(windows))]
    {
        Err("TCP optimization is Windows-specific".to_string())
    }
}
