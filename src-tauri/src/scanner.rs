use serde::{Deserialize, Serialize};
use std::path::Path;
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::Arc;
use walkdir::WalkDir;

#[derive(Debug, Serialize, Deserialize, Clone)]
pub enum GarbageType {
    NodeModules,
    JavaBuild,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct GarbageItem {
    pub path: String,
    pub parent_name: String,
    pub garbage_type: GarbageType,
    pub size: u64,
    pub size_formatted: String,
}

#[derive(Debug, Serialize, Deserialize, Clone)]
pub struct ScanProgress {
    pub current: u64,
    pub total: u64,
    pub found: usize,
    pub size: u64,
    pub size_formatted: String,
}

fn dir_size(path: &Path) -> u64 {
    WalkDir::new(path)
        .into_iter()
        .filter_map(|e| e.ok())
        .filter(|e| e.file_type().is_file())
        .map(|e| e.metadata().map(|m| m.len()).unwrap_or(0))
        .sum()
}

fn format_size(bytes: u64) -> String {
    const KB: u64 = 1024;
    const MB: u64 = KB * 1024;
    const GB: u64 = MB * 1024;

    if bytes >= GB {
        format!("{:.2} GB", bytes as f64 / GB as f64)
    } else if bytes >= MB {
        format!("{:.2} MB", bytes as f64 / MB as f64)
    } else if bytes >= KB {
        format!("{:.2} KB", bytes as f64 / KB as f64)
    } else {
        format!("{} B", bytes)
    }
}

pub fn count_entries(dir: &Path) -> u64 {
    WalkDir::new(dir).into_iter().filter_map(|e| e.ok()).count() as u64
}

pub fn scan_directory(
    dir: &Path,
    cancel_flag: Arc<AtomicBool>,
    on_progress: impl Fn(ScanProgress),
) -> Vec<GarbageItem> {
    let total = count_entries(dir);
    let mut items = Vec::new();
    let mut scanned: u64 = 0;

    for entry in WalkDir::new(dir).into_iter().filter_map(|e| e.ok()) {
        if cancel_flag.load(Ordering::Relaxed) {
            break;
        }
        scanned += 1;
        if scanned % 100 == 0 {
            let current_size: u64 = items.iter().map(|i: &GarbageItem| i.size).sum();
            on_progress(ScanProgress {
                current: scanned,
                total,
                found: items.len(),
                size: current_size,
                size_formatted: format_size(current_size),
            });
        }

        let path = entry.path();
        if path.is_dir() {
            if let Some(dir_name) = path.file_name().and_then(|n| n.to_str()) {
                if dir_name == "node_modules" {
                    let path_str = path.to_string_lossy();
                    if path_str.matches("node_modules").count() > 1 {
                        continue;
                    }
                }
                match dir_name {
                    "node_modules" => {
                        if let Some(parent) = path.parent() {
                            if parent.join("package.json").exists() {
                                let size = dir_size(path);
                                if size == 0 {
                                    continue;
                                }
                                items.push(GarbageItem {
                                    path: path.to_string_lossy().to_string(),
                                    parent_name: parent
                                        .file_name()
                                        .and_then(|n| n.to_str())
                                        .unwrap_or("Unknown")
                                        .to_string(),
                                    garbage_type: GarbageType::NodeModules,
                                    size,
                                    size_formatted: format_size(size),
                                });
                            }
                        }
                    }
                    "build" | "target" => {
                        if has_jar_files(path) {
                            let size = dir_size(path);
                            if size == 0 {
                                continue;
                            }
                            let parent = path.parent().unwrap_or(path);
                            items.push(GarbageItem {
                                path: path.to_string_lossy().to_string(),
                                parent_name: parent
                                    .file_name()
                                    .and_then(|n| n.to_str())
                                    .unwrap_or("Unknown")
                                    .to_string(),
                                garbage_type: GarbageType::JavaBuild,
                                size,
                                size_formatted: format_size(size),
                            });
                        }
                    }
                    _ => {}
                }
            }
        }
    }

    // 最终进度
    let final_size: u64 = items.iter().map(|i: &GarbageItem| i.size).sum();
    on_progress(ScanProgress {
        current: total,
        total,
        found: items.len(),
        size: final_size,
        size_formatted: format_size(final_size),
    });

    items.sort_by(|a, b| b.size.cmp(&a.size));
    items
}

fn has_jar_files(dir: &Path) -> bool {
    WalkDir::new(dir)
        .into_iter()
        .filter_map(|e| e.ok())
        .any(|e| e.path().extension().and_then(|ext| ext.to_str()) == Some("jar"))
}
