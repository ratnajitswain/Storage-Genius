# StorageGenius — Tauri Edition

A blazing-fast, modern Windows storage manager built with **Tauri 2 + Rust** backend and vanilla HTML/JS frontend. ~3MB installer vs 150MB+ for Electron.

## Features

- **Real-time Drive Scanning** — Enumerates all NTFS drives via PowerShell/WMI
- **Category Breakdown** — System, Apps, Media, Downloads, Cache, Temp, AppData
- **Smart Cleanup Engine** — AI-prioritized recommendations: Safe / Review / Caution
- **Large File Finder** — All files >50MB with one-click open or delete
- **Duplicate Detection** — Same-size file matching across user directory
- **Temp File Cleaner** — One-click cleanup of Windows & user temp folders
- **Recycle Bin Manager** — View size and empty in one click
- **Installed Apps List** — All apps from Windows Registry, sorted by size
- **Trash-safe Deletion** — Files go to Recycle Bin by default, never permanent
- **Frameless Custom UI** — Dark theme, custom titlebar, smooth animations
- **~3MB binary** — Tauri + Rust = tiny footprint

## Prerequisites

### 1. Rust
```bash
# Install Rust via rustup
curl --proto '=https' --tlsv1.2 -sSf https://sh.rustup.rs | sh
# Or on Windows, download from https://rustup.rs
```

### 2. Node.js (v18+)
Download from [nodejs.org](https://nodejs.org/)

### 3. Tauri System Dependencies (Windows)
- **Microsoft Visual Studio C++ Build Tools** — Install from [visualstudio.microsoft.com](https://visualstudio.microsoft.com/visual-cpp-build-tools/)
  - Select "Desktop development with C++"
- **WebView2** — Pre-installed on Windows 10 (1803+) and Windows 11

## Quick Start

```bash
# 1. Clone or extract the project
cd storage-genius-tauri

# 2. Install JS dependencies
npm install

# 3. Run in dev mode (hot-reload)
npm run dev

# 4. Build production installer
npm run build
```

The installer (.msi and .exe) will appear in `src-tauri/target/release/bundle/`.

## Project Structure

```
storage-genius-tauri/
├── package.json              # JS dependencies & Tauri CLI
├── src/
│   └── index.html            # Complete frontend (HTML + CSS + JS)
├── src-tauri/
│   ├── Cargo.toml            # Rust dependencies
│   ├── tauri.conf.json       # Tauri app config
│   ├── capabilities/
│   │   └── main.json         # Security permissions
│   ├── build.rs              # Build script
│   └── src/
│       ├── main.rs           # Entry point
│       ├── lib.rs            # Plugin registration
│       └── commands.rs       # All Rust commands (filesystem, cleanup, etc.)
└── README.md
```

## Architecture

### Rust Backend (`commands.rs`)
All heavy lifting happens in Rust for maximum performance:
- **`walkdir`** — Fast recursive directory traversal
- **`sysinfo`** — System information (memory, CPU, hostname)
- **`trash`** — Safe file deletion via Windows Recycle Bin
- **`winreg`** — Windows Registry access for installed apps
- **`chrono`** — Date/time handling
- **PowerShell** — Drive enumeration, Recycle Bin size, app listing

### Frontend (`index.html`)
Pure vanilla JS — no React, no build step, no bundler:
- Calls Rust via `window.__TAURI__.core.invoke()`
- Custom state management with reactive re-rendering
- Full dark theme with CSS variables
- Smooth animations and transitions

### Security
- **Context isolation** — Frontend cannot access Node.js or filesystem directly
- **Capability-based permissions** — Only declared permissions are granted
- **CSP headers** — Strict content security policy
- **Trash-first deletion** — All deletions go to Recycle Bin unless explicitly overridden

## Rust Commands Reference

| Command | Description |
|---|---|
| `get_drives` | List all fixed drives with size/free/used |
| `get_system_info` | Hostname, OS, RAM, CPUs |
| `scan_categories` | Size breakdown by category (7 categories) |
| `find_large_files` | Find files over N MB in a directory |
| `find_old_downloads` | Downloads older than N days |
| `get_temp_info` | Temp folder sizes |
| `get_recycle_bin_size` | Recycle Bin count and size |
| `find_duplicates` | Same-size file detection |
| `get_installed_apps` | Apps from Windows Registry |
| `clean_temp_files` | Delete old temp files |
| `empty_recycle_bin` | Clear Recycle Bin |
| `delete_items` | Delete/trash specific files |
| `open_in_explorer` | Open file location in Explorer |

## Customization

- **Scan depth**: Change `max_depth` values in `commands.rs`
- **Large file threshold**: Adjust `min_size_mb` parameter (default: 50MB)
- **Old downloads age**: Change `days_old` parameter (default: 60 days)
- **Colors/theme**: Edit CSS variables in `index.html`
- **App icon**: Replace files in `src-tauri/icons/`

## Why Tauri over Electron?

| | Tauri | Electron |
|---|---|---|
| Binary size | ~3 MB | ~150 MB |
| RAM usage | ~30 MB | ~150+ MB |
| Backend | Rust (native speed) | Node.js |
| Security | Capability-based | Full Node access |
| Startup time | <1s | 2-5s |

## License

MIT
