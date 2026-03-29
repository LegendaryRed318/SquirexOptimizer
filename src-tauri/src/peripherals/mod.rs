// Peripheral tuning stubs

pub fn disable_mouse_acceleration() -> Result<(), String> {
    #[cfg(windows)]
    {
        use winreg::RegKey;
        use winreg::enums::*;

        // Disable mouse acceleration via registry
        let hkcu = RegKey::predef(HKEY_CURRENT_USER);
        let path = r"Control Panel\Mouse";

        match hkcu.create_subkey(path) {
            Ok((key, _)) => {
                // Set mouse acceleration to 0 (disabled)
                key.set_value("MouseSpeed", &0u32)
                    .map_err(|e| format!("Failed to disable mouse acceleration: {}", e))?;
                key.set_value("MouseThreshold1", &0u32)
                    .map_err(|e| format!("Failed to set mouse threshold: {}", e))?;
                key.set_value("MouseThreshold2", &0u32)
                    .map_err(|e| format!("Failed to set mouse threshold: {}", e))?;
                Ok(())
            },
            Err(e) => Err(format!("Failed to access mouse registry: {}", e))
        }
    }
    #[cfg(not(windows))]
    {
        Err("Mouse acceleration control is Windows-specific".to_string())
    }
}
