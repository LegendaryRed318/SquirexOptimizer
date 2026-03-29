use serde::{Deserialize, Serialize};
use std::fs;
use std::path::PathBuf;
use dirs;

#[derive(Serialize, Deserialize, Clone)]
pub struct AppSettings {
    pub disclaimer_accepted: bool,
    pub app_version: String,
    pub user: Option<UserData>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct UserData {
    pub id: String,
    pub email: String,
    pub username: String,
    pub avatar: String,
    pub provider: Option<String>,
}

pub struct StorageManager {
    data_dir: PathBuf,
}

impl StorageManager {
    pub fn new() -> Result<Self, String> {
        // Use config dir instead of data dir for better cross-platform support
        let data_dir = dirs::config_dir()
            .ok_or("Could not find config directory")?
            .join("squire-optimizer-os");

        println!("Creating data directory: {:?}", data_dir);
        fs::create_dir_all(&data_dir).map_err(|e| format!("Failed to create data directory: {}", e))?;

        Ok(Self { data_dir })
    }

    pub fn load_settings(&self) -> Result<AppSettings, String> {
        let settings_path = self.data_dir.join("settings.json");
        println!("Loading settings from: {:?}", settings_path);

        if !settings_path.exists() {
            println!("Settings file doesn't exist, using defaults");
            return Ok(AppSettings {
                disclaimer_accepted: false,
                app_version: "1.0.0".to_string(),
                user: None,
            });
        }

        let content = fs::read_to_string(&settings_path)
            .map_err(|e| format!("Failed to read settings: {}", e))?;

        let settings: AppSettings = serde_json::from_str(&content)
            .map_err(|e| format!("Failed to parse settings: {}", e))?;

        println!("Loaded settings: disclaimer_accepted = {}", settings.disclaimer_accepted);
        Ok(settings)
    }

    pub fn save_settings(&self, settings: &AppSettings) -> Result<(), String> {
        let settings_path = self.data_dir.join("settings.json");
        println!("Saving settings to: {:?}", settings_path);

        let content = serde_json::to_string_pretty(settings)
            .map_err(|e| format!("Failed to serialize settings: {}", e))?;

        fs::write(&settings_path, content)
            .map_err(|e| format!("Failed to write settings: {}", e))?;

        println!("Settings saved successfully");
        Ok(())
    }

    pub fn accept_disclaimer(&self, version: &str) -> Result<(), String> {
        let mut settings = self.load_settings()?;
        settings.disclaimer_accepted = true;
        settings.app_version = version.to_string();
        self.save_settings(&settings)
    }

    pub fn save_user_data(&self, user: &UserData) -> Result<(), String> {
        let mut settings = self.load_settings()?;
        settings.user = Some(user.clone());
        self.save_settings(&settings)
    }

    pub fn logout(&self) -> Result<(), String> {
        let mut settings = self.load_settings()?;
        settings.user = None;
        self.save_settings(&settings)
    }
}

#[tauri::command]
pub fn get_app_settings() -> Result<AppSettings, String> {
    let storage = StorageManager::new()?;
    storage.load_settings()
}

#[tauri::command]
pub fn accept_disclaimer(version: String) -> Result<AppSettings, String> {
    let storage = StorageManager::new()?;
    storage.accept_disclaimer(&version)?;
    storage.load_settings() // Return updated settings
}

#[tauri::command]
pub fn save_user_data(user: UserData) -> Result<AppSettings, String> {
    let storage = StorageManager::new()?;
    storage.save_user_data(&user)?;
    storage.load_settings() // Return updated settings
}

#[tauri::command]
pub fn logout_user() -> Result<AppSettings, String> {
    let storage = StorageManager::new()?;
    storage.logout()?;
    storage.load_settings() // Return updated settings
}

#[tauri::command]
pub fn exit_app() {
    println!("Exiting application...");
    std::process::exit(0);
}
