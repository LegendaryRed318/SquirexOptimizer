use serde::{Deserialize, Serialize};
use reqwest::Client;
use std::collections::HashMap;
use chrono::Utc;
use dirs;
use serde_json;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct CloudProfile {
    pub id: String,
    pub name: String,
    pub user_id: String,
    pub profile_type: String, // "system", "network", "game"
    pub settings: HashMap<String, serde_json::Value>,
    pub created_at: String,
    pub updated_at: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct SyncStatus {
    pub last_sync: Option<String>,
    pub pending_changes: usize,
    pub synced: bool,
}

const API_BASE_URL: &str = "http://localhost:3001"; // Local development API

pub async fn upload_profile(
    access_token: &str,
    profile: &CloudProfile,
) -> Result<String, String> {
    let client = Client::new();
    
    let response = client
        .post(format!("{}/profiles", API_BASE_URL))
        .bearer_auth(access_token)
        .json(profile)
        .send()
        .await
        .map_err(|e| format!("Failed to upload profile: {}", e))?;
    
    if !response.status().is_success() {
        return Err(format!("Upload failed: {}", response.status()));
    }
    
    let result: HashMap<String, serde_json::Value> = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse response: {}", e))?;
    
    Ok(result.get("id")
        .and_then(|v| v.as_str())
        .unwrap_or("")
        .to_string())
}

pub async fn download_profile(
    access_token: &str,
    profile_id: &str,
) -> Result<CloudProfile, String> {
    let client = Client::new();
    
    let response = client
        .get(format!("{}/profiles/{}", API_BASE_URL, profile_id))
        .bearer_auth(access_token)
        .send()
        .await
        .map_err(|e| format!("Failed to download profile: {}", e))?;
    
    if !response.status().is_success() {
        return Err(format!("Download failed: {}", response.status()));
    }
    
    response
        .json()
        .await
        .map_err(|e| format!("Failed to parse profile: {}", e))
}

pub async fn list_profiles(
    access_token: &str,
) -> Result<Vec<CloudProfile>, String> {
    let client = Client::new();
    
    let response = client
        .get(format!("{}/profiles", API_BASE_URL))
        .bearer_auth(access_token)
        .send()
        .await
        .map_err(|e| format!("Failed to list profiles: {}", e))?;
    
    if !response.status().is_success() {
        return Err(format!("List failed: {}", response.status()));
    }
    
    response
        .json()
        .await
        .map_err(|e| format!("Failed to parse profiles: {}", e))
}

pub async fn delete_profile(
    access_token: &str,
    profile_id: &str,
) -> Result<(), String> {
    let client = Client::new();
    
    let response = client
        .delete(format!("{}/profiles/{}", API_BASE_URL, profile_id))
        .bearer_auth(access_token)
        .send()
        .await
        .map_err(|e| format!("Failed to delete profile: {}", e))?;
    
    if !response.status().is_success() {
        return Err(format!("Delete failed: {}", response.status()));
    }
    
    Ok(())
}

pub async fn sync_profiles(
    access_token: &str,
    local_profiles: Vec<CloudProfile>,
) -> Result<SyncStatus, String> {
    // Get remote profiles
    let remote_profiles = list_profiles(access_token).await?;
    
    let mut pending_changes = 0;
    
    // Compare and sync
    for local in &local_profiles {
        let remote_match = remote_profiles.iter()
            .find(|r| r.id == local.id);
        
        match remote_match {
            Some(remote) => {
                // Check if local is newer
                if local.updated_at > remote.updated_at {
                    upload_profile(access_token, local).await?;
                    pending_changes += 1;
                }
            },
            None => {
                // Upload new profile
                upload_profile(access_token, local).await?;
                pending_changes += 1;
            }
        }
    }
    
    Ok(SyncStatus {
        last_sync: Some(Utc::now().to_rfc3339()),
        pending_changes,
        synced: pending_changes == 0,
    })
}

// Local storage for profiles
pub fn save_profile_locally(profile: &CloudProfile) -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let profiles_dir = config_dir.join("squire-optimizer").join("profiles");
    std::fs::create_dir_all(&profiles_dir)
        .map_err(|e| format!("Failed to create profiles directory: {}", e))?;
    
    let profile_file = profiles_dir.join(format!("{}.json", profile.id));
    let profile_json = serde_json::to_string_pretty(profile)
        .map_err(|e| format!("Failed to serialize profile: {}", e))?;
    
    std::fs::write(profile_file, profile_json)
        .map_err(|e| format!("Failed to write profile: {}", e))?;
    
    Ok(())
}

pub fn load_local_profiles() -> Result<Vec<CloudProfile>, String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let profiles_dir = config_dir.join("squire-optimizer").join("profiles");
    
    if !profiles_dir.exists() {
        return Ok(Vec::new());
    }
    
    let mut profiles = Vec::new();
    
    for entry in std::fs::read_dir(profiles_dir)
        .map_err(|e| format!("Failed to read profiles directory: {}", e))? 
    {
        let entry = entry.map_err(|e| format!("Failed to read entry: {}", e))?;
        let path = entry.path();
        
        if path.extension().and_then(|s| s.to_str()) == Some("json") {
            let content = std::fs::read_to_string(&path)
                .map_err(|e| format!("Failed to read profile file: {}", e))?;
            
            let profile: CloudProfile = serde_json::from_str(&content)
                .map_err(|e| format!("Failed to parse profile: {}", e))?;
            
            profiles.push(profile);
        }
    }
    
    Ok(profiles)
}

pub fn delete_local_profile(profile_id: &str) -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let profile_file = config_dir
        .join("squire-optimizer")
        .join("profiles")
        .join(format!("{}.json", profile_id));
    
    if profile_file.exists() {
        std::fs::remove_file(profile_file)
            .map_err(|e| format!("Failed to delete profile: {}", e))?;
    }
    
    Ok(())
}
