import { invoke } from '@tauri-apps/api/core';
import { getCurrentWindow } from '@tauri-apps/api/window';

export const appWindow = getCurrentWindow();

export const minimizeWindow = () => appWindow.minimize();
export const maximizeWindow = () => appWindow.toggleMaximize();
export const closeWindow = () => appWindow.close();

// Fallbacks for dev environment
const isTauri = !!(window as any).__TAURI_INTERNALS__;

export const tauriInvoke = async <T>(cmd: string, args?: Record<string, unknown>): Promise<T> => {
  if (!isTauri) {
    console.warn(`Tauri is not available. Mocking command: ${cmd}`);
    return getMockData(cmd) as unknown as Promise<T>;
  }
  return invoke<T>(cmd, args);
};

// Mock data for browser development
function getMockData(cmd: string) {
  switch(cmd) {
    case 'get_system_info': return { hostname: 'DEV-PC', os_type: 'Windows', home_dir: 'C:\\Users\\Dev' };
    case 'get_drives': return [{ letter: 'C:', name: 'Windows', fs_type: 'NTFS', total: 500e9, used: 250e9, free: 250e9 }];
    case 'scan_categories': return [
      { name: 'Documents', icon: '📄', size: 10e9, items: 1200, paths: ['C:\\Docs'] },
      { name: 'Videos', icon: '🎬', size: 50e9, items: 100, paths: ['C:\\Videos'] }
    ];
    case 'find_large_files': return [{ name: 'big_video.mp4', path: 'C:\\Videos\\big_video.mp4', size: 5e9, ext: 'mp4', modified: new Date().toISOString() }];
    case 'find_old_downloads': return [];
    case 'get_temp_info': return { total_size: 2e9, total_files: 500 };
    case 'get_recycle_bin_size': return { size: 1e9, count: 50 };
    case 'find_duplicates': return [];
    case 'get_installed_apps': return [{ name: 'VS Code', publisher: 'Microsoft', install_date: '2024-01-01', size: 500e6 }];
    default: return null;
  }
}
