pub async fn create_system_backup() -> Result<String, String> { Ok("sys-backup-1".into()) }
pub async fn create_network_backup() -> Result<String, String> { Ok("net-backup-1".into()) }
pub async fn create_game_backup(_game: &str) -> Result<String, String> { Ok("game-backup-1".into()) }
pub async fn create_restore_point(name: &str) -> Result<String, String> { Ok(format!("rp-{}", name)) }
pub async fn create_generic_backup() -> Result<String, String> { Ok("backup-1".into()) }
pub async fn restore_backup(_id: &str) -> Result<(), String> { Ok(()) }
