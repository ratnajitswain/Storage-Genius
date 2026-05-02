mod commands;

#[cfg_attr(mobile, tauri::mobile_entry_point)]
pub fn run() {
    tauri::Builder::default()
        .plugin(tauri_plugin_shell::init())
        .plugin(tauri_plugin_dialog::init())
        .plugin(tauri_plugin_os::init())
        .invoke_handler(tauri::generate_handler![
            commands::get_drives,
            commands::get_system_info,
            commands::scan_categories,
            commands::find_large_files,
            commands::find_old_downloads,
            commands::get_temp_info,
            commands::get_recycle_bin_size,
            commands::find_duplicates,
            commands::get_installed_apps,
            commands::uninstall_app,
            commands::clean_app_cache,
            commands::clean_temp_files,
            commands::empty_recycle_bin,
            commands::delete_items,
            commands::open_in_explorer,
        ])
        .run(tauri::generate_context!())
        .expect("error while running StorageGenius");
}
