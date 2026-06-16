use std::fs;
use std::path::PathBuf;

#[derive(Debug, Clone, serde::Serialize, serde::Deserialize)]
pub enum DeleteMode {
    Trash,
    Permanent,
}

pub fn delete_path(path: &str, mode: DeleteMode) -> Result<(), String> {
    let path_buf = PathBuf::from(path);
    if !path_buf.exists() {
        return Err("路径不存在".to_string());
    }

    match mode {
        DeleteMode::Trash => trash::delete(&path_buf)
            .map_err(|e| format!("删除到回收站失败: {}", e)),
        DeleteMode::Permanent => {
            if path_buf.is_dir() {
                fs::remove_dir_all(&path_buf)
                    .map_err(|e| format!("删除目录失败: {}", e))
            } else {
                fs::remove_file(&path_buf)
                    .map_err(|e| format!("删除文件失败: {}", e))
            }
        }
    }
}
