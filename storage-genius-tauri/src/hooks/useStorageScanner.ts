import { useState, useEffect, useCallback } from 'react';
import { tauriInvoke } from '../lib/tauri';
import { getRecommendations } from '../lib/utils';
import type { 
  SystemInfo, Drive, Category, LargeFile, OldDownload, 
  TempInfo, RecycleBin, Duplicate, InstalledApp, ViewState, Recommendation 
} from '../types';

export function useStorageScanner() {
  const [drives, setDrives] = useState<Drive[]>([]);
  const [selectedDrive, setSelectedDrive] = useState<Drive | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [largeFiles, setLargeFiles] = useState<LargeFile[]>([]);
  const [oldDownloads, setOldDownloads] = useState<OldDownload[]>([]);
  const [tempInfo, setTempInfo] = useState<TempInfo | null>(null);
  const [recycleBin, setRecycleBin] = useState<RecycleBin | null>(null);
  const [duplicates, setDuplicates] = useState<Duplicate[]>([]);
  const [installedApps, setInstalledApps] = useState<InstalledApp[]>([]);
  const [systemInfo, setSystemInfo] = useState<SystemInfo | null>(null);
  
  const [view, setView] = useState<ViewState>('overview');
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [expanded, setExpanded] = useState<string | null>(null);
  const [totalFreed, setTotalFreed] = useState<number>(0);

  const [isScanning, setIsScanning] = useState(true);
  const [scanProgress, setScanProgress] = useState(0);
  const [scanStatus, setScanStatus] = useState('Initializing...');

  const updateProgress = (p: number, text?: string) => {
    setScanProgress(p);
    if (text) setScanStatus(text);
  };

  const scan = useCallback(async () => {
    setIsScanning(true);
    try {
      updateProgress(5, 'Getting system info...');
      const sysInfo = await tauriInvoke<SystemInfo>('get_system_info');
      setSystemInfo(sysInfo);

      updateProgress(10, 'Enumerating drives...');
      const drvs = await tauriInvoke<Drive[]>('get_drives');
      setDrives(drvs);
      if (drvs.length > 0) setSelectedDrive(drvs[0]);
      
      const driveLetter = drvs.length > 0 ? drvs[0].letter : 'C:';

      updateProgress(20, 'Scanning categories...');
      setCategories(await tauriInvoke<Category[]>('scan_categories', { driveLetter }));

      updateProgress(35, 'Finding large files...');
      setLargeFiles(await tauriInvoke<LargeFile[]>('find_large_files', { dirPath: sysInfo.home_dir, minSizeMb: 50 }));

      updateProgress(50, 'Checking old downloads...');
      setOldDownloads(await tauriInvoke<OldDownload[]>('find_old_downloads', { daysOld: 60 }));

      updateProgress(60, 'Analyzing temp files...');
      setTempInfo(await tauriInvoke<TempInfo>('get_temp_info'));

      updateProgress(70, 'Checking Recycle Bin...');
      setRecycleBin(await tauriInvoke<RecycleBin>('get_recycle_bin_size'));

      updateProgress(80, 'Scanning for duplicates...');
      setDuplicates(await tauriInvoke<Duplicate[]>('find_duplicates', { dirPath: sysInfo.home_dir }));

      updateProgress(90, 'Getting installed apps...');
      setInstalledApps(await tauriInvoke<InstalledApp[]>('get_installed_apps'));

      updateProgress(100, 'Done!');
    } catch (e) {
      console.error(e);
      updateProgress(100, 'Scan completed with errors');
    }
    
    setTimeout(() => setIsScanning(false), 400);
  }, []);

  const refresh = async () => {
    try {
      setTempInfo(await tauriInvoke<TempInfo>('get_temp_info'));
      setRecycleBin(await tauriInvoke<RecycleBin>('get_recycle_bin_size'));
      const drvs = await tauriInvoke<Drive[]>('get_drives');
      setDrives(drvs);
      if (selectedDrive) {
        const updatedDrive = drvs.find(d => d.letter === selectedDrive.letter) || drvs[0];
        setSelectedDrive(updatedDrive);
      }
    } catch (e) {
      console.error(e);
    }
  };

  const executeClean = async () => {
    const recs = getRecommendations(tempInfo, recycleBin, oldDownloads, duplicates, largeFiles);
    const sel = Array.from(selected);
    let freed = 0;
    
    for (const id of sel) {
      const r = recs.find(x => x.id === id); 
      if (!r) continue;
      
      try {
        if (r.action === 'cleanTemp') {
          const res = await tauriInvoke<{ freed_space: number }>('clean_temp_files');
          freed += res.freed_space;
        }
        else if (r.action === 'emptyBin') {
          await tauriInvoke('empty_recycle_bin');
          freed += r.size;
        }
        else if (r.action === 'delDownloads' && r.items) {
          const items = r.items.map(f => ({ path: f.path, size: f.size, move_to_trash: true }));
          const res = await tauriInvoke<{ freed_space: number }>('delete_items', { items });
          freed += res.freed_space;
        }
      } catch (e) {
        console.error(e);
      }
    }
    setTotalFreed(prev => prev + freed);
    setSelected(new Set());
    await refresh();
  };

  const quickCleanTemp = async () => {
    try {
      const r = await tauriInvoke<{ freed_space: number }>('clean_temp_files');
      setTotalFreed(prev => prev + r.freed_space);
      await refresh();
    } catch (e) { console.error(e); }
  };

  const quickEmptyBin = async () => {
    try {
      const prev = recycleBin?.size || 0;
      await tauriInvoke('empty_recycle_bin');
      setTotalFreed(prevTotal => prevTotal + prev);
      await refresh();
    } catch (e) { console.error(e); }
  };

  const refreshApps = async () => {
    try {
      setInstalledApps(await tauriInvoke<InstalledApp[]>('get_installed_apps'));
    } catch (e) { console.error(e); }
  };

  const uninstallApp = async (app: InstalledApp) => {
    const cmd = app.quiet_uninstall_string || app.uninstall_string;
    if (!cmd) {
      window.alert(`No uninstaller is registered for "${app.name}". Try removing it from Windows Settings.`);
      return false;
    }
    const ok = window.confirm(
      `Launch the uninstaller for "${app.name}"?\n\nWindows may prompt for confirmation. Storage Genius will refresh once it finishes.`
    );
    if (!ok) return false;
    try {
      await tauriInvoke('uninstall_app', { uninstallString: cmd, quiet: !!app.quiet_uninstall_string });
      // Optimistic removal — user re-scans / refresh updates the list authoritatively.
      setInstalledApps(prev => prev.filter(a => a.name !== app.name));
      // Refresh in the background after the user has had time to interact.
      setTimeout(() => { refreshApps().catch(() => {}); }, 8000);
      return true;
    } catch (e) {
      console.error(e);
      window.alert(`Failed to launch uninstaller: ${e}`);
      return false;
    }
  };

  const cleanAppCache = async (app: InstalledApp) => {
    if (!app.cache_paths.length || app.cache_size === 0) return false;
    const ok = window.confirm(
      `Clear ${(app.cache_size / 1e6).toFixed(1)} MB of cache for "${app.name}"?\n\n` +
      `${app.cache_paths.length} folder(s) will be emptied. The app will rebuild its cache on next launch.`
    );
    if (!ok) return false;
    try {
      const res = await tauriInvoke<{ freed_space: number }>('clean_app_cache', { paths: app.cache_paths });
      setTotalFreed(prev => prev + res.freed_space);
      setInstalledApps(prev => prev.map(a =>
        a.name === app.name ? { ...a, cache_size: 0, cache_paths: [] } : a
      ));
      return true;
    } catch (e) {
      console.error(e);
      return false;
    }
  };

  const deleteOne = async (path: string, size: number) => {
    if (!window.confirm('Move to Recycle Bin?')) return;
    try {
      await tauriInvoke('delete_items', { items: [{ path, size, move_to_trash: true }] });
      setTotalFreed(prev => prev + size);
      setLargeFiles(prev => prev.filter(f => f.path !== path));
      await refresh();
    } catch (e) { console.error(e); }
  };

  const toggleSelect = (id: string) => {
    setSelected(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const selectSafe = () => {
    const recs = getRecommendations(tempInfo, recycleBin, oldDownloads, duplicates, largeFiles);
    setSelected(prev => {
      const next = new Set(prev);
      recs.filter(r => r.risk === 'safe').forEach(r => next.add(r.id));
      return next;
    });
  };

  const changeView = (v: ViewState) => {
    setView(v);
    setExpanded(null);
  };

  useEffect(() => {
    scan();
  }, [scan]);

  return {
    drives, selectedDrive, setSelectedDrive, categories, largeFiles, oldDownloads,
    tempInfo, recycleBin, duplicates, installedApps, systemInfo,
    view, setView: changeView, selected, expanded, setExpanded, totalFreed,
    isScanning, scanProgress, scanStatus,
    executeClean, quickCleanTemp, quickEmptyBin, deleteOne, toggleSelect, selectSafe,
    uninstallApp, cleanAppCache, refreshApps
  };
}
