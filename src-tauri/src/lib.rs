mod scanner;
mod size;
mod deleter;

use scanner::{scan_directory, GarbageItem};
use size::{calculate_dir_size, format_size};
use deleter::{delete_path, DeleteMode};
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use tauri::Emitter;

struct AppState {
    cancel_flag: Arc<AtomicBool>,
}

#[tauri::command]
async fn scan_path(
    app_handle: tauri::AppHandle,
    state: tauri::State<'_ , AppState>,
    path: String,
) -> Result<Vec<GarbageItem>, String> {
    let path_buf = PathBuf::from(&path);
    if !path_buf.exists() {
        return Err("路径不存在".to_string());
    }

    state.cancel_flag.store(false, Ordering::Relaxed);
    let flag = state.cancel_flag.clone();

    let ah = app_handle.clone();
    let result = scan_directory(&path_buf, flag, move |p| {
        let _ = ah.emit("scan-progress", p);
    });

    Ok(result)
}

#[tauri::command]
fn stop_scan(state: tauri::State<AppState>) {
    state.cancel_flag.store(true, Ordering::Relaxed);
}

#[tauri::command]
async fn get_size(path: String) -> Result<(u64, String), String> {
    let path_buf = PathBuf::from(path);
    if !path_buf.exists() {
        return Err("路径不存在".to_string());
    }
    let size = calculate_dir_size(&path_buf);
    Ok((size, format_size(size)))
}

#[tauri::command]
async fn delete_items(paths: Vec<String>, mode: String) -> Result<Vec<String>, String> {
    let delete_mode = match mode.as_str() {
        "trash" => DeleteMode::Trash,
        "permanent" => DeleteMode::Permanent,
        _ => return Err("无效的删除模式".to_string()),
    };

    let mut errors = Vec::new();
    for path in paths {
        if let Err(e) = delete_path(&path, delete_mode.clone()) {
            errors.push(format!("{}: {}", path, e));
        }
    }

    Ok(errors)
}

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_opener::init())
        .plugin(tauri_plugin_dialog::init())
        .manage(AppState {
            cancel_flag: Arc::new(AtomicBool::new(false)),
        })
        .invoke_handler(tauri::generate_handler![scan_path, stop_scan, get_size, delete_items])
        .run(tauri::generate_context!())
        .expect("error while running tauri application");
}
