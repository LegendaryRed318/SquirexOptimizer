use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use oauth2::{
    AuthUrl, ClientId, ClientSecret, CsrfToken, PkceCodeChallenge, RedirectUrl,
    Scope, TokenUrl, AuthorizationCode, TokenResponse, basic::BasicClient,
    reqwest::async_http_client,
};

#[derive(Debug, Serialize, Deserialize)]
pub struct OAuthConfig {
    pub client_id: String,
    pub client_secret: String,
    pub auth_url: String,
    pub token_url: String,
    pub redirect_url: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct UserProfile {
    pub id: String,
    pub email: String,
    pub name: String,
    pub avatar_url: Option<String>,
    pub provider: String,
}

#[derive(Debug, Serialize, Deserialize)]
pub struct AuthToken {
    pub access_token: String,
    pub refresh_token: Option<String>,
    pub expires_in: Option<u64>,
    pub token_type: String,
}

// OAuth provider configurations
pub fn get_google_config() -> OAuthConfig {
    OAuthConfig {
        client_id: std::env::var("GOOGLE_CLIENT_ID").unwrap_or_else(|_| {
            // Fallback: try to read from hardcoded value for testing
            "590283653762-cssnsihto3akbgk2052slanp0h8oks75.apps.googleusercontent.com".to_string()
        }),
        client_secret: std::env::var("GOOGLE_CLIENT_SECRET").unwrap_or_else(|_| {
            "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".to_string()
        }),
        auth_url: "https://accounts.google.com/o/oauth2/v2/auth".to_string(),
        token_url: "https://oauth2.googleapis.com/token".to_string(),
        redirect_url: "http://localhost:1420/auth/callback".to_string(),
    }
}

pub fn get_discord_config() -> OAuthConfig {
    OAuthConfig {
        client_id: std::env::var("DISCORD_CLIENT_ID").unwrap_or_else(|_| {
            "1427030130106306613".to_string()
        }),
        client_secret: std::env::var("DISCORD_CLIENT_SECRET").unwrap_or_else(|_| {
            "eaApqBqZvDZY79r2BdeU6z0OFcNxcAri".to_string()
        }),
        auth_url: "https://discord.com/api/oauth2/authorize".to_string(),
        token_url: "https://discord.com/api/oauth2/token".to_string(),
        redirect_url: "http://localhost:1420/auth/callback".to_string(),
    }
}

pub async fn start_oauth_flow(provider: &str) -> Result<(String, String), String> {
    let config = match provider {
        "google" => get_google_config(),
        "discord" => get_discord_config(),
        _ => return Err("Unsupported provider".to_string()),
    };

    if config.client_id.is_empty() {
        return Err("OAuth not configured. Set environment variables.".to_string());
    }

    let client = BasicClient::new(
        ClientId::new(config.client_id),
        Some(ClientSecret::new(config.client_secret)),
        AuthUrl::new(config.auth_url).map_err(|e| e.to_string())?,
        Some(TokenUrl::new(config.token_url).map_err(|e| e.to_string())?),
    )
    .set_redirect_uri(RedirectUrl::new(config.redirect_url).map_err(|e| e.to_string())?);

    let (pkce_challenge, _pkce_verifier) = PkceCodeChallenge::new_random_sha256();
    
    let (auth_url, csrf_token) = if provider == "discord" {
        // Discord uses different scopes and may need different parameters
        client
            .authorize_url(CsrfToken::new_random)
            .add_scope(Scope::new("identify".to_string()))
            .add_scope(Scope::new("email".to_string()))
            .set_pkce_challenge(pkce_challenge)
            .url()
    } else {
        // Google uses standard scopes
        client
            .authorize_url(CsrfToken::new_random)
            .add_scope(Scope::new("email".to_string()))
            .add_scope(Scope::new("profile".to_string()))
            .set_pkce_challenge(pkce_challenge)
            .url()
    };

    Ok((auth_url.to_string(), csrf_token.secret().to_string()))
}

pub async fn exchange_code_for_token(
    provider: &str,
    code: &str,
) -> Result<AuthToken, String> {
    let config = match provider {
        "google" => get_google_config(),
        "discord" => get_discord_config(),
        _ => return Err("Unsupported provider".to_string()),
    };

    let client = BasicClient::new(
        ClientId::new(config.client_id),
        Some(ClientSecret::new(config.client_secret)),
        AuthUrl::new(config.auth_url).map_err(|e| e.to_string())?,
        Some(TokenUrl::new(config.token_url).map_err(|e| e.to_string())?),
    )
    .set_redirect_uri(RedirectUrl::new(config.redirect_url).map_err(|e| e.to_string())?);

    let token_result = client
        .exchange_code(AuthorizationCode::new(code.to_string()))
        .request_async(async_http_client)
        .await
        .map_err(|e| format!("Token exchange failed: {}", e))?;

    Ok(AuthToken {
        access_token: token_result.access_token().secret().to_string(),
        refresh_token: token_result.refresh_token().map(|t| t.secret().to_string()),
        expires_in: token_result.expires_in().map(|d| d.as_secs()),
        token_type: "Bearer".to_string(),
    })
}

pub async fn get_user_profile(
    provider: &str,
    access_token: &str,
) -> Result<UserProfile, String> {
    let client = reqwest::Client::new();
    
    let (url, provider_name) = match provider {
        "google" => ("https://www.googleapis.com/oauth2/v2/userinfo", "google"),
        "discord" => ("https://discord.com/api/users/@me", "discord"),
        _ => return Err("Unsupported provider".to_string()),
    };

    let response = client
        .get(url)
        .bearer_auth(access_token)
        .send()
        .await
        .map_err(|e| format!("Failed to fetch user profile: {}", e))?;

    if !response.status().is_success() {
        return Err(format!("Failed to get user profile: {}", response.status()));
    }

    let user_data: HashMap<String, serde_json::Value> = response
        .json()
        .await
        .map_err(|e| format!("Failed to parse user data: {}", e))?;

    let profile = match provider {
        "google" => UserProfile {
            id: user_data.get("id")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            email: user_data.get("email")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            name: user_data.get("name")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            avatar_url: user_data.get("picture")
                .and_then(|v| v.as_str())
                .map(|s| s.to_string()),
            provider: provider_name.to_string(),
        },
        "discord" => UserProfile {
            id: user_data.get("id")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            email: user_data.get("email")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            name: user_data.get("username")
                .and_then(|v| v.as_str())
                .unwrap_or("")
                .to_string(),
            avatar_url: user_data.get("avatar")
                .and_then(|v| v.as_str())
                .map(|avatar| format!(
                    "https://cdn.discordapp.com/avatars/{}/{}.png",
                    user_data.get("id").and_then(|v| v.as_str()).unwrap_or(""),
                    avatar
                )),
            provider: provider_name.to_string(),
        },
        _ => return Err("Unsupported provider".to_string()),
    };

    Ok(profile)
}

// Store token securely
pub fn store_token(token: &AuthToken) -> Result<(), String> {
    let token_json = serde_json::to_string(token)
        .map_err(|e| format!("Failed to serialize token: {}", e))?;
    
    // Store in secure location (keyring or encrypted file)
    // For now, using a simple file - should use keyring in production
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let app_dir = config_dir.join("squire-optimizer");
    std::fs::create_dir_all(&app_dir)
        .map_err(|e| format!("Failed to create config directory: {}", e))?;
    
    let token_file = app_dir.join("token.json");
    std::fs::write(token_file, token_json)
        .map_err(|e| format!("Failed to write token: {}", e))?;
    
    Ok(())
}

pub fn load_token() -> Result<AuthToken, String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let token_file = config_dir.join("squire-optimizer").join("token.json");
    
    let token_json = std::fs::read_to_string(token_file)
        .map_err(|e| format!("Failed to read token: {}", e))?;
    
    serde_json::from_str(&token_json)
        .map_err(|e| format!("Failed to parse token: {}", e))
}

pub fn clear_token() -> Result<(), String> {
    let config_dir = dirs::config_dir()
        .ok_or("Failed to get config directory")?;
    
    let token_file = config_dir.join("squire-optimizer").join("token.json");
    
    if token_file.exists() {
        std::fs::remove_file(token_file)
            .map_err(|e| format!("Failed to delete token: {}", e))?;
    }
    
    Ok(())
}
