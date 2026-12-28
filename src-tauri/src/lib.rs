use chrono::Local;
use serde::Serialize;
use std::fs;
use std::path::PathBuf;
use tauri::{AppHandle, Manager};

const DATA_FILENAME: &str = "lifeos-data.json";
const BACKUP_DIR_NAME: &str = "backups";
const MAX_DAILY_BACKUPS: usize = 30;

#[derive(Debug, Serialize)]
pub struct BackupEntry {
    pub name: String,
    pub size_bytes: u64,
    pub date_label: String,
}

#[derive(Debug, Serialize)]
pub struct DataInfo {
    pub data_path: String,
    pub backup_dir: String,
    pub exists: bool,
    pub size_bytes: u64,
    pub backups: Vec<BackupEntry>,
}

fn resolve_data_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = app
        .path()
        .app_data_dir()
        .map_err(|e| format!("Failed to resolve AppData directory: {e}"))?;
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create AppData directory: {e}"))?;
    Ok(dir)
}

fn resolve_data_file(app: &AppHandle) -> Result<PathBuf, String> {
    Ok(resolve_data_dir(app)?.join(DATA_FILENAME))
}

fn resolve_backup_dir(app: &AppHandle) -> Result<PathBuf, String> {
    let dir = resolve_data_dir(app)?.join(BACKUP_DIR_NAME);
    fs::create_dir_all(&dir).map_err(|e| format!("Failed to create backup directory: {e}"))?;
    Ok(dir)
}

fn prune_old_backups(backup_dir: &PathBuf) {
    let Ok(entries) = fs::read_dir(backup_dir) else {
        return;
    };
    let mut files: Vec<PathBuf> = entries
        .filter_map(|e| e.ok())
        .map(|e| e.path())
        .filter(|p| {
            p.is_file()
                && p.file_name()
                    .and_then(|n| n.to_str())
                    .map(|n| n.starts_with("lifeos-backup-") && n.ends_with(".json"))
                    .unwrap_or(false)
        })
        .collect();

    files.sort();
    if files.len() > MAX_DAILY_BACKUPS {
        let remove_count = files.len() - MAX_DAILY_BACKUPS;
        for path in files.into_iter().take(remove_count) {
            let _ = fs::remove_file(path);
        }
    }
}

#[tauri::command]
fn load_data(app: AppHandle) -> Result<Option<String>, String> {
    let path = resolve_data_file(&app)?;
    if !path.exists() {
        return Ok(None);
    }
    let content =
        fs::read_to_string(&path).map_err(|e| format!("Failed to read {DATA_FILENAME}: {e}"))?;
    Ok(Some(content))
}

#[tauri::command]
fn save_data(app: AppHandle, content: String) -> Result<String, String> {
    // Validate JSON before writing so we never corrupt the saved file
    serde_json::from_str::<serde_json::Value>(&content)
        .map_err(|e| format!("Refusing to save invalid JSON: {e}"))?;

    let data_dir = resolve_data_dir(&app)?;
    let data_path = data_dir.join(DATA_FILENAME);
    let tmp_path = data_dir.join("lifeos-data.json.tmp");

    fs::write(&tmp_path, content.as_bytes())
        .map_err(|e| format!("Failed to write temp data file: {e}"))?;

    // On Windows fs::rename fails if destination exists in some cases; remove old safely after backup
    if data_path.exists() {
        // Ensure a daily rolling backup exists before overwriting
        let backup_dir = resolve_backup_dir(&app)?;
        let today = Local::now().format("%Y-%m-%d").to_string();
        let backup_path = backup_dir.join(format!("lifeos-backup-{today}.json"));
        if !backup_path.exists() {
            let _ = fs::copy(&data_path, &backup_path);
            prune_old_backups(&backup_dir);
        }
        let _ = fs::remove_file(&data_path);
    }

    fs::rename(&tmp_path, &data_path).map_err(|e| {
        let _ = fs::remove_file(&tmp_path);
        format!("Failed to finalize {DATA_FILENAME}: {e}")
    })?;

    Ok(data_path.to_string_lossy().into_owned())
}

#[tauri::command]
fn create_manual_backup(app: AppHandle) -> Result<String, String> {
    let data_path = resolve_data_file(&app)?;
    if !data_path.exists() {
        return Err("No data file exists yet to back up.".to_string());
    }
    let backup_dir = resolve_backup_dir(&app)?;
    let stamp = Local::now().format("%Y-%m-%d_%H-%M-%S").to_string();
    let backup_path = backup_dir.join(format!("lifeos-backup-{stamp}.json"));
    fs::copy(&data_path, &backup_path)
        .map_err(|e| format!("Failed to create manual backup: {e}"))?;
    prune_old_backups(&backup_dir);
    Ok(backup_path.to_string_lossy().into_owned())
}

#[tauri::command]
fn get_data_info(app: AppHandle) -> Result<DataInfo, String> {
    let data_path = resolve_data_file(&app)?;
    let backup_dir = resolve_backup_dir(&app)?;
    let exists = data_path.exists();
    let size_bytes = if exists {
        fs::metadata(&data_path).map(|m| m.len()).unwrap_or(0)
    } else {
        0
    };

    let mut backups: Vec<BackupEntry> = Vec::new();
    if let Ok(entries) = fs::read_dir(&backup_dir) {
        for entry in entries.filter_map(|e| e.ok()) {
            let path = entry.path();
            if !path.is_file() {
                continue;
            }
            let Some(name) = path.file_name().and_then(|n| n.to_str()).map(|s| s.to_string())
            else {
                continue;
            };
            if !name.ends_with(".json") {
                continue;
            }
            let size = fs::metadata(&path).map(|m| m.len()).unwrap_or(0);
            let date_label = name
                .trim_start_matches("lifeos-backup-")
                .trim_end_matches(".json")
                .replace('_', " ");
            backups.push(BackupEntry {
                name,
                size_bytes: size,
                date_label,
            });
        }
    }
    backups.sort_by(|a, b| b.name.cmp(&a.name));

    Ok(DataInfo {
        data_path: data_path.to_string_lossy().into_owned(),
        backup_dir: backup_dir.to_string_lossy().into_owned(),
        exists,
        size_bytes,
        backups,
    })
}

#[tauri::command]
fn restore_backup(app: AppHandle, name: String) -> Result<String, String> {
    if name.contains('/') || name.contains('\\') || name.contains("..") || !name.ends_with(".json")
    {
        return Err("Invalid backup filename.".to_string());
    }
    let backup_path = resolve_backup_dir(&app)?.join(&name);
    if !backup_path.exists() {
        return Err(format!("Backup file not found: {name}"));
    }
    let content =
        fs::read_to_string(&backup_path).map_err(|e| format!("Failed to read backup: {e}"))?;
    serde_json::from_str::<serde_json::Value>(&content)
        .map_err(|e| format!("Backup contains invalid JSON: {e}"))?;
    Ok(content)
}

#[tauri::command]
fn write_export_file(path: String, content: String) -> Result<(), String> {
    serde_json::from_str::<serde_json::Value>(&content)
        .map_err(|e| format!("Invalid JSON export payload: {e}"))?;
    fs::write(&path, content.as_bytes()).map_err(|e| format!("Failed to export file: {e}"))
}

#[tauri::command]
fn read_import_file(path: String) -> Result<String, String> {
    let content = fs::read_to_string(&path).map_err(|e| format!("Failed to read import file: {e}"))?;
    serde_json::from_str::<serde_json::Value>(&content)
        .map_err(|e| format!("Imported file is not valid JSON: {e}"))?;
    Ok(content)
}

#[tauri::command]
fn send_native_notification(app: AppHandle, title: String, body: String) -> Result<(), String> {
    use tauri_plugin_notification::NotificationExt;
    app.notification()
        .builder()
        .title(&title)
        .body(&body)
        .show()
        .map_err(|e| format!("Notification error: {e}"))
}

#[tauri::command]
fn open_data_folder(app: AppHandle) -> Result<(), String> {
    let dir = resolve_data_dir(&app)?;
    #[cfg(target_os = "windows")]
    {
        std::process::Command::new("explorer")
            .arg(&dir)
            .spawn()
            .map_err(|e| format!("Failed to open folder: {e}"))?;
    }
    #[cfg(not(target_os = "windows"))]
    {
        let _ = dir;
    }
    Ok(())
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_notification::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_process::init())
        .plugin(tauri_plugin_updater::Builder::new().build())
        .invoke_handler(tauri::generate_handler![
            load_data,
            save_data,
            create_manual_backup,
            get_data_info,
            restore_backup,
            write_export_file,
            read_import_file,
            send_native_notification,
            open_data_folder,
        ])
        .run(tauri::generate_context!())
        .expect("error while running LifeOS Tauri application");
}
