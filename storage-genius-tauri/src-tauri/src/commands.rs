use serde::{Deserialize, Serialize};
use std::collections::HashMap;
use std::fs;
use std::path::{Path, PathBuf};
use std::process::Command;
use std::time::{SystemTime, UNIX_EPOCH};
use walkdir::WalkDir;

// ═══════════════════════════════════════
//  DATA STRUCTURES
// ═══════════════════════════════════════

#[derive(Serialize, Deserialize, Clone)]
pub struct DriveInfo {
    pub letter: String,
    pub name: String,
    pub total: u64,
    pub free: u64,
    pub used: u64,
    pub fs_type: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct SystemInfo {
    pub hostname: String,
    pub os_version: String,
    pub total_memory: u64,
    pub used_memory: u64,
    pub cpu_count: usize,
    pub home_dir: String,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct CategoryInfo {
    pub name: String,
    pub icon: String,
    pub size: u64,
    pub items: u64,
    pub paths: Vec<String>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct FileEntry {
    pub path: String,
    pub name: String,
    pub size: u64,
    pub modified: String,
    pub accessed: String,
    pub ext: String,
    pub is_dir: bool,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct TempInfo {
    pub total_size: u64,
    pub total_files: u64,
    pub details: Vec<TempDetail>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct TempDetail {
    pub path: String,
    pub size: u64,
    pub files: u64,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct DuplicateGroup {
    pub size: u64,
    pub count: usize,
    pub wasted_space: u64,
    pub files: Vec<FileEntry>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct AppInfo {
    pub name: String,
    pub size: u64,
    pub publisher: String,
    pub install_date: String,
    pub location: String,
    pub uninstall_string: String,
    pub quiet_uninstall_string: String,
    pub last_used: String,
    pub days_since_used: Option<i64>,
    pub cache_size: u64,
    pub cache_paths: Vec<String>,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct RecycleBinInfo {
    pub size: u64,
    pub count: u64,
}

#[derive(Serialize, Deserialize, Clone)]
pub struct CleanResult {
    pub freed_space: u64,
    pub deleted_count: u64,
    pub errors: Vec<String>,
}

#[derive(Deserialize)]
pub struct DeleteItem {
    pub path: String,
    pub size: u64,
    pub move_to_trash: bool,
}

// ═══════════════════════════════════════
//  HELPERS
// ═══════════════════════════════════════

fn dir_size(path: &Path, max_depth: usize) -> (u64, u64) {
    let mut total_size: u64 = 0;
    let mut file_count: u64 = 0;

    let walker = WalkDir::new(path)
        .max_depth(max_depth)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok());

    for entry in walker {
        if let Ok(meta) = entry.metadata() {
            if meta.is_file() {
                total_size += meta.len();
                file_count += 1;
            }
        }
    }

    (total_size, file_count)
}

fn system_time_to_iso(time: SystemTime) -> String {
    match time.duration_since(UNIX_EPOCH) {
        Ok(dur) => {
            let secs = dur.as_secs() as i64;
            let dt = chrono::DateTime::from_timestamp(secs, 0)
                .unwrap_or_default();
            dt.format("%Y-%m-%dT%H:%M:%S").to_string()
        }
        Err(_) => String::new(),
    }
}

fn run_powershell(cmd: &str) -> Result<String, String> {
    let output = Command::new("powershell")
        .args(["-NoProfile", "-NonInteractive", "-Command", cmd])
        .output()
        .map_err(|e| e.to_string())?;

    if output.status.success() {
        Ok(String::from_utf8_lossy(&output.stdout).to_string())
    } else {
        Err(String::from_utf8_lossy(&output.stderr).to_string())
    }
}

/// Words we strip when matching an app's display name against an AppData folder.
const APP_NAME_NOISE: &[&str] = &[
    "the", "a", "an", "for", "and", "of", "windows", "win", "x64", "x86",
    "32-bit", "64-bit", "32bit", "64bit", "edition", "professional", "pro",
    "enterprise", "free", "lite", "premium", "v", "version", "client",
    "desktop", "app", "application", "tools", "tool", "suite", "studio",
    "inc", "ltd", "llc", "corp", "corporation", "co",
];

fn app_match_keys(name: &str) -> Vec<String> {
    let lower = name.to_lowercase();
    let cleaned: String = lower
        .chars()
        .map(|c| if c.is_alphanumeric() { c } else { ' ' })
        .collect();

    let mut keys: Vec<String> = cleaned
        .split_whitespace()
        .filter(|w| w.len() >= 3 && !w.chars().all(|c| c.is_numeric()))
        .filter(|w| !APP_NAME_NOISE.contains(w))
        .map(|w| w.to_string())
        .collect();

    keys.sort_by_key(|k| std::cmp::Reverse(k.len()));
    keys.truncate(3);
    keys
}

/// Recent-touch probe: scans up to `max_files` entries for the latest mtime.
fn probe_latest(path: &Path, max_files: usize, latest: &mut Option<SystemTime>) {
    if !path.exists() {
        return;
    }
    let walker = WalkDir::new(path)
        .max_depth(2)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok())
        .take(max_files);

    for entry in walker {
        if let Ok(meta) = entry.metadata() {
            if let Ok(t) = meta.modified() {
                if latest.map_or(true, |l| t > l) {
                    *latest = Some(t);
                }
            }
        }
    }
}

/// Returns (matching folder paths) under both AppData\Local and AppData\Roaming.
fn appdata_matches(keys: &[String]) -> Vec<PathBuf> {
    if keys.is_empty() {
        return Vec::new();
    }
    let home = match dirs::home_dir() {
        Some(h) => h,
        None => return Vec::new(),
    };

    let mut out = Vec::new();
    for base_rel in &["AppData\\Local", "AppData\\Roaming", "AppData\\LocalLow"] {
        let base = home.join(base_rel);
        let entries = match fs::read_dir(&base) {
            Ok(e) => e,
            Err(_) => continue,
        };
        for entry in entries.filter_map(|e| e.ok()) {
            let folder = entry.file_name().to_string_lossy().to_lowercase();
            if keys.iter().any(|k| folder.contains(k.as_str())) {
                out.push(entry.path());
            }
        }
    }
    out
}

const CACHE_SUBDIRS: &[&str] = &[
    "Cache",
    "Code Cache",
    "GPUCache",
    "ShaderCache",
    "ServiceWorker",
    "Service Worker",
    "Crashpad",
    "CrashReports",
    "logs",
    "Logs",
    "tmp",
    "Temp",
    "blob_storage",
    "DawnCache",
    "DawnGraphiteCache",
    "DawnWebGPUCache",
];

const CHROMIUM_USER_DATA: &[&str] = &["User Data\\Default", "User Data"];

fn collect_cache_paths(app_roots: &[PathBuf]) -> Vec<PathBuf> {
    let mut out = Vec::new();
    for root in app_roots {
        for sub in CACHE_SUBDIRS {
            let p = root.join(sub);
            if p.exists() && p.is_dir() {
                out.push(p);
            }
        }
        for ud in CHROMIUM_USER_DATA {
            let user_data = root.join(ud);
            if !user_data.exists() {
                continue;
            }
            for sub in CACHE_SUBDIRS {
                let p = user_data.join(sub);
                if p.exists() && p.is_dir() {
                    out.push(p);
                }
            }
        }
    }
    out
}

fn parse_install_date(raw: &str) -> String {
    let trimmed = raw.trim();
    if trimmed.len() == 8 && trimmed.chars().all(|c| c.is_ascii_digit()) {
        return format!("{}-{}-{}", &trimmed[0..4], &trimmed[4..6], &trimmed[6..8]);
    }
    trimmed.to_string()
}

// ═══════════════════════════════════════
//  COMMANDS
// ═══════════════════════════════════════

#[tauri::command]
pub fn get_system_info() -> Result<SystemInfo, String> {
    let mut sys = sysinfo::System::new_all();
    sys.refresh_all();

    let home = dirs::home_dir()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string();

    Ok(SystemInfo {
        hostname: sysinfo::System::host_name().unwrap_or_default(),
        os_version: sysinfo::System::long_os_version().unwrap_or_default(),
        total_memory: sys.total_memory(),
        used_memory: sys.used_memory(),
        cpu_count: sys.cpus().len(),
        home_dir: home,
    })
}

#[tauri::command]
pub fn get_drives() -> Result<Vec<DriveInfo>, String> {
    let ps_cmd = r#"
        Get-CimInstance -ClassName Win32_LogicalDisk |
        Where-Object { $_.DriveType -eq 3 } |
        Select-Object DeviceID, VolumeName, Size, FreeSpace, FileSystem |
        ConvertTo-Json -Compress
    "#;

    let output = run_powershell(ps_cmd)?;
    let parsed: serde_json::Value = serde_json::from_str(output.trim())
        .map_err(|e| e.to_string())?;

    let disks = if parsed.is_array() {
        parsed.as_array().unwrap().clone()
    } else {
        vec![parsed]
    };

    let drives = disks
        .iter()
        .filter_map(|d| {
            let total = d["Size"].as_u64().unwrap_or(0);
            let free = d["FreeSpace"].as_u64().unwrap_or(0);
            if total == 0 {
                return None;
            }
            Some(DriveInfo {
                letter: d["DeviceID"].as_str().unwrap_or("").to_string(),
                name: d["VolumeName"].as_str().unwrap_or("").to_string(),
                total,
                free,
                used: total.saturating_sub(free),
                fs_type: d["FileSystem"].as_str().unwrap_or("").to_string(),
            })
        })
        .collect();

    Ok(drives)
}

#[tauri::command]
pub fn scan_categories(drive_letter: String) -> Result<Vec<CategoryInfo>, String> {
    let root = if drive_letter.ends_with('\\') {
        drive_letter.clone()
    } else {
        format!("{}\\", drive_letter)
    };

    let home = dirs::home_dir()
        .unwrap_or_default()
        .to_string_lossy()
        .to_string();

    let categories = vec![
        (
            "System Files",
            "⚙️",
            vec![
                format!("{}Windows", root),
                format!("{}ProgramData", root),
            ],
        ),
        (
            "Applications",
            "📦",
            vec![
                format!("{}Program Files", root),
                format!("{}Program Files (x86)", root),
            ],
        ),
        (
            "Documents",
            "📄",
            vec![
                format!("{}\\Documents", home),
                format!("{}\\Desktop", home),
            ],
        ),
        (
            "Media Files",
            "🎬",
            vec![
                format!("{}\\Pictures", home),
                format!("{}\\Videos", home),
                format!("{}\\Music", home),
            ],
        ),
        (
            "Downloads",
            "📥",
            vec![format!("{}\\Downloads", home)],
        ),
        (
            "Cache & Temp",
            "🗑️",
            vec![
                format!("{}\\AppData\\Local\\Temp", home),
                format!("{}Windows\\Temp", root),
            ],
        ),
        (
            "App Data",
            "📁",
            vec![
                format!("{}\\AppData\\Local", home),
                format!("{}\\AppData\\Roaming", home),
            ],
        ),
    ];

    let mut results = Vec::new();

    for (name, icon, paths) in categories {
        let mut total_size: u64 = 0;
        let mut total_items: u64 = 0;
        let mut valid_paths = Vec::new();

        for p in &paths {
            let path = Path::new(p);
            if path.exists() {
                let (size, count) = dir_size(path, 3);
                total_size += size;
                total_items += count;
                valid_paths.push(p.clone());
            }
        }

        results.push(CategoryInfo {
            name: name.to_string(),
            icon: icon.to_string(),
            size: total_size,
            items: total_items,
            paths: valid_paths,
        });
    }

    Ok(results)
}

#[tauri::command]
pub fn find_large_files(dir_path: String, min_size_mb: u64) -> Result<Vec<FileEntry>, String> {
    let min_size = min_size_mb * 1024 * 1024;
    let mut results = Vec::new();

    let walker = WalkDir::new(&dir_path)
        .max_depth(6)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok());

    for entry in walker {
        if results.len() >= 200 {
            break;
        }

        if let Ok(meta) = entry.metadata() {
            if meta.is_file() && meta.len() >= min_size {
                let path = entry.path();
                results.push(FileEntry {
                    path: path.to_string_lossy().to_string(),
                    name: path
                        .file_name()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string(),
                    size: meta.len(),
                    modified: meta
                        .modified()
                        .map(system_time_to_iso)
                        .unwrap_or_default(),
                    accessed: meta
                        .accessed()
                        .map(system_time_to_iso)
                        .unwrap_or_default(),
                    ext: path
                        .extension()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string()
                        .to_lowercase(),
                    is_dir: false,
                });
            }
        }
    }

    results.sort_by(|a, b| b.size.cmp(&a.size));
    results.truncate(100);
    Ok(results)
}

#[tauri::command]
pub fn find_old_downloads(days_old: u64) -> Result<Vec<FileEntry>, String> {
    let downloads = dirs::download_dir().ok_or("Cannot find Downloads folder")?;
    let cutoff = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
        - (days_old * 86400);

    let mut results = Vec::new();

    let entries = fs::read_dir(&downloads).map_err(|e| e.to_string())?;

    for entry in entries.filter_map(|e| e.ok()) {
        let path = entry.path();
        if let Ok(meta) = fs::metadata(&path) {
            let modified_secs = meta
                .modified()
                .unwrap_or(UNIX_EPOCH)
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_secs();

            if modified_secs < cutoff {
                let size = if meta.is_dir() {
                    dir_size(&path, 2).0
                } else {
                    meta.len()
                };

                results.push(FileEntry {
                    path: path.to_string_lossy().to_string(),
                    name: path
                        .file_name()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string(),
                    size,
                    modified: system_time_to_iso(
                        meta.modified().unwrap_or(UNIX_EPOCH),
                    ),
                    accessed: system_time_to_iso(
                        meta.accessed().unwrap_or(UNIX_EPOCH),
                    ),
                    ext: path
                        .extension()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string()
                        .to_lowercase(),
                    is_dir: meta.is_dir(),
                });
            }
        }
    }

    results.sort_by(|a, b| b.size.cmp(&a.size));
    Ok(results)
}

#[tauri::command]
pub fn get_temp_info() -> Result<TempInfo, String> {
    let home = dirs::home_dir().unwrap_or_default();
    let temp_paths = vec![
        home.join("AppData\\Local\\Temp"),
        PathBuf::from("C:\\Windows\\Temp"),
        std::env::temp_dir(),
    ];

    let mut total_size: u64 = 0;
    let mut total_files: u64 = 0;
    let mut details = Vec::new();

    for p in temp_paths {
        if p.exists() {
            let (size, count) = dir_size(&p, 2);
            total_size += size;
            total_files += count;
            details.push(TempDetail {
                path: p.to_string_lossy().to_string(),
                size,
                files: count,
            });
        }
    }

    Ok(TempInfo {
        total_size,
        total_files,
        details,
    })
}

#[tauri::command]
pub fn get_recycle_bin_size() -> Result<RecycleBinInfo, String> {
    let ps_cmd = r#"
        $shell = New-Object -ComObject Shell.Application
        $bin = $shell.NameSpace(0xA)
        $items = $bin.Items()
        $totalSize = 0
        $count = $items.Count
        foreach ($item in $items) {
            $totalSize += $bin.GetDetailsOf($item, 2) -replace '[^\d]', ''
        }
        @{ Count = $count; Size = $totalSize } | ConvertTo-Json
    "#;

    match run_powershell(ps_cmd) {
        Ok(output) => {
            let parsed: serde_json::Value =
                serde_json::from_str(output.trim()).unwrap_or_default();
            Ok(RecycleBinInfo {
                size: parsed["Size"].as_u64().unwrap_or(0),
                count: parsed["Count"].as_u64().unwrap_or(0),
            })
        }
        Err(_) => Ok(RecycleBinInfo { size: 0, count: 0 }),
    }
}

#[tauri::command]
pub fn find_duplicates(dir_path: String) -> Result<Vec<DuplicateGroup>, String> {
    let mut size_map: HashMap<u64, Vec<FileEntry>> = HashMap::new();

    let walker = WalkDir::new(&dir_path)
        .max_depth(5)
        .follow_links(false)
        .into_iter()
        .filter_map(|e| e.ok());

    for entry in walker {
        if let Ok(meta) = entry.metadata() {
            if meta.is_file() && meta.len() > 10240 {
                let path = entry.path();
                let file_entry = FileEntry {
                    path: path.to_string_lossy().to_string(),
                    name: path
                        .file_name()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string(),
                    size: meta.len(),
                    modified: meta
                        .modified()
                        .map(system_time_to_iso)
                        .unwrap_or_default(),
                    accessed: String::new(),
                    ext: path
                        .extension()
                        .unwrap_or_default()
                        .to_string_lossy()
                        .to_string()
                        .to_lowercase(),
                    is_dir: false,
                };

                size_map.entry(meta.len()).or_default().push(file_entry);
            }
        }
    }

    let mut duplicates: Vec<DuplicateGroup> = size_map
        .into_iter()
        .filter(|(_, files)| files.len() > 1)
        .map(|(size, files)| {
            let count = files.len();
            DuplicateGroup {
                size,
                count,
                wasted_space: size * (count as u64 - 1),
                files: files.into_iter().take(10).collect(),
            }
        })
        .collect();

    duplicates.sort_by(|a, b| b.wasted_space.cmp(&a.wasted_space));
    duplicates.truncate(50);
    Ok(duplicates)
}

#[tauri::command]
pub fn get_installed_apps() -> Result<Vec<AppInfo>, String> {
    let ps_cmd = r#"
        Get-ItemProperty HKLM:\Software\Microsoft\Windows\CurrentVersion\Uninstall\*,
                         HKLM:\Software\Wow6432Node\Microsoft\Windows\CurrentVersion\Uninstall\*,
                         HKCU:\Software\Microsoft\Windows\CurrentVersion\Uninstall\* -ErrorAction SilentlyContinue |
        Where-Object { $_.DisplayName -and $_.EstimatedSize -and -not $_.SystemComponent -and -not $_.ParentKeyName } |
        Select-Object DisplayName, EstimatedSize, InstallDate, Publisher, InstallLocation, UninstallString, QuietUninstallString |
        Sort-Object EstimatedSize -Descending |
        ConvertTo-Json -Compress
    "#;

    let output = run_powershell(ps_cmd)?;
    let parsed: serde_json::Value =
        serde_json::from_str(output.trim()).map_err(|e| e.to_string())?;

    let apps_arr = if parsed.is_array() {
        parsed.as_array().unwrap().clone()
    } else {
        vec![parsed]
    };

    let apps: Vec<AppInfo> = apps_arr
        .iter()
        .filter_map(|a| {
            let name = a["DisplayName"].as_str()?.to_string();
            let size = a["EstimatedSize"].as_u64().unwrap_or(0) * 1024;
            if size == 0 {
                return None;
            }

            let location = a["InstallLocation"].as_str().unwrap_or("").to_string();
            let keys = app_match_keys(&name);

            // Last-used probe: install location + matching AppData folders
            let mut latest: Option<SystemTime> = None;
            if !location.is_empty() {
                probe_latest(Path::new(&location), 60, &mut latest);
            }
            let app_roots = appdata_matches(&keys);
            for root in &app_roots {
                probe_latest(root, 40, &mut latest);
            }

            let (last_used_iso, days_since_used) = match latest {
                Some(t) => {
                    let secs = t
                        .duration_since(UNIX_EPOCH)
                        .map(|d| d.as_secs() as i64)
                        .unwrap_or(0);
                    let now = SystemTime::now()
                        .duration_since(UNIX_EPOCH)
                        .map(|d| d.as_secs() as i64)
                        .unwrap_or(0);
                    let days = if secs > 0 { (now - secs) / 86_400 } else { 0 };
                    (system_time_to_iso(t), Some(days))
                }
                None => (String::new(), None),
            };

            // Cache scan
            let cache_dirs = collect_cache_paths(&app_roots);
            let mut cache_total: u64 = 0;
            let mut cache_paths: Vec<String> = Vec::new();
            for cp in &cache_dirs {
                let (sz, _) = dir_size(cp, 5);
                if sz > 0 {
                    cache_total += sz;
                    cache_paths.push(cp.to_string_lossy().to_string());
                }
            }

            Some(AppInfo {
                name,
                size,
                publisher: a["Publisher"].as_str().unwrap_or("").to_string(),
                install_date: parse_install_date(a["InstallDate"].as_str().unwrap_or("")),
                location,
                uninstall_string: a["UninstallString"].as_str().unwrap_or("").to_string(),
                quiet_uninstall_string: a["QuietUninstallString"].as_str().unwrap_or("").to_string(),
                last_used: last_used_iso,
                days_since_used,
                cache_size: cache_total,
                cache_paths,
            })
        })
        .collect();

    Ok(apps)
}

#[tauri::command]
pub fn uninstall_app(uninstall_string: String, quiet: bool) -> Result<(), String> {
    let cmd_str = uninstall_string.trim();
    if cmd_str.is_empty() {
        return Err("No uninstaller registered for this application.".into());
    }

    // Use cmd.exe so we can hand it the raw registry string verbatim
    // (handles quoted paths, MsiExec.exe /X{GUID}, custom flags, etc.)
    let mut command = Command::new("cmd");
    command.args(["/C", "start", "", "/B", "cmd", "/C", cmd_str]);
    let _ = quiet; // reserved: caller may have already chosen quiet variant

    command.spawn().map_err(|e| e.to_string())?;
    Ok(())
}

#[tauri::command]
pub fn clean_app_cache(paths: Vec<String>) -> Result<CleanResult, String> {
    let mut freed: u64 = 0;
    let mut deleted: u64 = 0;
    let mut errors = Vec::new();

    for p in paths {
        let path = PathBuf::from(&p);
        if !path.exists() {
            continue;
        }
        let (size_before, _) = dir_size(&path, 8);

        // Wipe contents but keep the cache directory itself — apps recreate files,
        // not the folder, and removing the parent can break running processes.
        let entries = match fs::read_dir(&path) {
            Ok(e) => e,
            Err(e) => {
                errors.push(format!("{}: {}", p, e));
                continue;
            }
        };

        for entry in entries.filter_map(|e| e.ok()) {
            let child = entry.path();
            let meta = match fs::symlink_metadata(&child) {
                Ok(m) => m,
                Err(_) => continue,
            };
            let result = if meta.is_dir() {
                fs::remove_dir_all(&child)
            } else {
                fs::remove_file(&child)
            };
            if let Err(e) = result {
                errors.push(format!("{}: {}", child.display(), e));
            }
        }

        let (size_after, _) = dir_size(&path, 8);
        freed += size_before.saturating_sub(size_after);
        deleted += 1;
    }

    Ok(CleanResult {
        freed_space: freed,
        deleted_count: deleted,
        errors,
    })
}

#[tauri::command]
pub fn clean_temp_files() -> Result<CleanResult, String> {
    let home = dirs::home_dir().unwrap_or_default();
    let temp_dirs = vec![
        home.join("AppData\\Local\\Temp"),
        PathBuf::from("C:\\Windows\\Temp"),
    ];

    let mut freed: u64 = 0;
    let mut deleted: u64 = 0;
    let mut errors = Vec::new();

    let cutoff = SystemTime::now()
        .duration_since(UNIX_EPOCH)
        .unwrap()
        .as_secs()
        - 86400; // older than 1 day

    for temp_dir in temp_dirs {
        if !temp_dir.exists() {
            continue;
        }

        let entries = match fs::read_dir(&temp_dir) {
            Ok(e) => e,
            Err(_) => continue,
        };

        for entry in entries.filter_map(|e| e.ok()) {
            let path = entry.path();
            let meta = match fs::metadata(&path) {
                Ok(m) => m,
                Err(_) => continue,
            };

            let modified = meta
                .modified()
                .unwrap_or(UNIX_EPOCH)
                .duration_since(UNIX_EPOCH)
                .unwrap_or_default()
                .as_secs();

            if modified < cutoff {
                let size = if meta.is_dir() {
                    dir_size(&path, 0).0
                } else {
                    meta.len()
                };

                let result = if meta.is_dir() {
                    fs::remove_dir_all(&path)
                } else {
                    fs::remove_file(&path)
                };

                match result {
                    Ok(_) => {
                        freed += size;
                        deleted += 1;
                    }
                    Err(e) => {
                        errors.push(format!("{}: {}", path.display(), e));
                    }
                }
            }
        }
    }

    Ok(CleanResult {
        freed_space: freed,
        deleted_count: deleted,
        errors,
    })
}

#[tauri::command]
pub fn empty_recycle_bin() -> Result<bool, String> {
    let result = run_powershell("Clear-RecycleBin -Force -ErrorAction SilentlyContinue");
    Ok(result.is_ok())
}

#[tauri::command]
pub fn delete_items(items: Vec<DeleteItem>) -> Result<CleanResult, String> {
    let mut freed: u64 = 0;
    let mut deleted: u64 = 0;
    let mut errors = Vec::new();

    for item in items {
        let path = PathBuf::from(&item.path);

        let result = if item.move_to_trash {
            trash::delete(&path).map_err(|e| e.to_string())
        } else {
            let meta = fs::metadata(&path).map_err(|e| e.to_string())?;
            if meta.is_dir() {
                fs::remove_dir_all(&path).map_err(|e| e.to_string())
            } else {
                fs::remove_file(&path).map_err(|e| e.to_string())
            }
        };

        match result {
            Ok(_) => {
                freed += item.size;
                deleted += 1;
            }
            Err(e) => {
                errors.push(format!("{}: {}", item.path, e));
            }
        }
    }

    Ok(CleanResult {
        freed_space: freed,
        deleted_count: deleted,
        errors,
    })
}

#[tauri::command]
pub fn open_in_explorer(path: String) -> Result<(), String> {
    Command::new("explorer")
        .args(["/select,", &path])
        .spawn()
        .map_err(|e| e.to_string())?;
    Ok(())
}
