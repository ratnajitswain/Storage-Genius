export interface SystemInfo {
  hostname: string;
  os_type: string;
  home_dir: string;
}

export interface Drive {
  letter: string;
  name: string;
  fs_type: string;
  total: number;
  free: number;
  used: number;
}

export interface Category {
  name: string;
  icon: string;
  size: number;
  items: number;
  paths: string[];
}

export interface LargeFile {
  name: string;
  path: string;
  size: number;
  ext: string;
  modified: string;
}

export interface OldDownload {
  name: string;
  path: string;
  size: number;
  ext: string;
  modified: string;
}

export interface TempInfo {
  total_size: number;
  total_files: number;
}

export interface RecycleBin {
  size: number;
  count: number;
}

export interface Duplicate {
  count: number;
  wasted_space: number;
}

export interface InstalledApp {
  name: string;
  publisher: string;
  install_date: string;
  size: number;
  location: string;
  uninstall_string: string;
  quiet_uninstall_string: string;
  last_used: string;
  days_since_used: number | null;
  cache_size: number;
  cache_paths: string[];
}

export const APP_UNUSED_DAYS = 90;

export interface Recommendation {
  id: string;
  title: string;
  size: number;
  files?: number;
  risk: 'safe' | 'review' | 'caution';
  reason: string;
  action?: 'cleanTemp' | 'emptyBin' | 'delDownloads';
  items?: { name: string; path: string; size: number; ext: string; modified: string; }[];
}

export type ViewState = 'overview' | 'recommendations' | 'categories' | 'large-files' | 'apps';
