import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function fmt(b?: number): string {
  if (!b || b <= 0) return '0 B';
  if (b >= 1e12) return (b / 1e12).toFixed(1) + ' TB';
  if (b >= 1e9) return (b / 1e9).toFixed(1) + ' GB';
  if (b >= 1e6) return (b / 1e6).toFixed(1) + ' MB';
  if (b >= 1e3) return (b / 1e3).toFixed(1) + ' KB';
  return b + ' B';
}

export function extIcon(ext?: string): string {
  if (!ext) return '📄';
  const m: Record<string, string> = {
    exe: '⚙️', msi: '📦', zip: '🗜️', rar: '🗜️', '7z': '🗜️', iso: '💿',
    mp4: '🎬', mkv: '🎬', avi: '🎬', mov: '🎬', mp3: '🎵', flac: '🎵', wav: '🎵',
    jpg: '🖼️', jpeg: '🖼️', png: '🖼️', gif: '🖼️', psd: '🎨', pdf: '📕',
    doc: '📄', docx: '📄', xls: '📊', xlsx: '📊', ppt: '📽️', pptx: '📽️',
    log: '📝', txt: '📝', tmp: '🗑️', dll: '⚙️'
  };
  return m[ext.toLowerCase()] || '📄';
}

export function pctClr(p: number): string {
  return p > 90 ? 'var(--color-danger)' : p > 75 ? 'var(--color-warning)' : 'var(--color-accent)';
}

export function ago(d?: string): string {
  if (!d) return '';
  const days = Math.floor((Date.now() - new Date(d).getTime()) / 864e5);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  if (days < 30) return days + ' days ago';
  if (days < 365) return Math.floor(days / 30) + ' months ago';
  return Math.floor(days / 365) + ' years ago';
}

export function getRecommendations(
  tempInfo: any,
  recycleBin: any,
  oldDownloads: any[],
  duplicates: any[],
  largeFiles: any[]
): any[] {
  const r: any[] = [];
  if (tempInfo && tempInfo.total_size > 0)
    r.push({ id: 'temp', title: 'Temp Files & System Cache', size: tempInfo.total_size, files: tempInfo.total_files, risk: 'safe', reason: 'Temporary files, crash dumps, logs. Regenerate as needed.', action: 'cleanTemp' });
  if (recycleBin && recycleBin.size > 0)
    r.push({ id: 'recycle', title: 'Recycle Bin', size: recycleBin.size, files: recycleBin.count, risk: 'safe', reason: 'Previously deleted files still occupying space.', action: 'emptyBin' });
  if (oldDownloads && oldDownloads.length > 0) {
    const t = oldDownloads.reduce((a, f) => a + f.size, 0);
    r.push({ id: 'downloads', title: 'Old Downloads (60+ days)', size: t, files: oldDownloads.length, risk: 'review', reason: 'Installers, archives, and files older than 60 days.', action: 'delDownloads', items: oldDownloads.slice(0, 20) });
  }
  if (duplicates && duplicates.length > 0) {
    const t = duplicates.reduce((a, d) => a + d.wasted_space, 0);
    r.push({ id: 'dups', title: 'Potential Duplicates', size: t, files: duplicates.reduce((a, d) => a + d.count, 0), risk: 'review', reason: duplicates.length + ' sets of same-size files found.' });
  }
  if (largeFiles && largeFiles.length > 0) {
    const t = largeFiles.reduce((a, f) => a + f.size, 0);
    r.push({ id: 'large', title: 'Large Files (50MB+)', size: t, files: largeFiles.length, risk: 'caution', reason: 'Large files in user directory. Review individually.', items: largeFiles.slice(0, 20) });
  }
  return r.sort((a, b) => { const o = { safe: 0, review: 1, caution: 2 } as any; return o[a.risk] - o[b.risk] || b.size - a.size; });
}
