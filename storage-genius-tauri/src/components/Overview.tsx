import { Drive, SystemInfo, Category, LargeFile, ViewState, InstalledApp, APP_UNUSED_DAYS } from '../types';
import { fmt, extIcon, getRecommendations } from '../lib/utils';
import { Gauge } from './ui/Gauge';
import { StorageBar } from './ui/StorageBar';
import { Button } from './ui/Button';

interface OverviewProps {
  systemInfo: SystemInfo | null;
  drive: Drive | null;
  categories: Category[];
  largeFiles: LargeFile[];
  tempInfo: any;
  recycleBin: any;
  oldDownloads: any[];
  duplicates: any[];
  installedApps: InstalledApp[];
  setView: (v: ViewState) => void;
  quickCleanTemp: () => void;
  quickEmptyBin: () => void;
  openFile: (path: string) => void;
}

export function Overview({
  systemInfo, drive, categories, largeFiles, tempInfo, recycleBin, oldDownloads, duplicates, installedApps, setView, quickCleanTemp, quickEmptyBin, openFile
}: OverviewProps) {
  if (!drive) return null;

  const p = drive.total > 0 ? (drive.used / drive.total * 100) : 0;
  const recs = getRecommendations(tempInfo, recycleBin, oldDownloads, duplicates, largeFiles);
  const cc = ['var(--color-blue)', 'var(--color-purple)', 'var(--color-accent)', 'var(--color-pink)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-cyan)'];
  const totalItems = categories.reduce((a, c) => a + c.items, 0);

  const unusedApps = installedApps.filter(a => a.days_since_used != null && a.days_since_used >= APP_UNUSED_DAYS);
  const unusedSize = unusedApps.reduce((a, x) => a + x.size, 0);
  const appCacheSize = installedApps.reduce((a, x) => a + x.cache_size, 0);
  const totalRec = recs.reduce((a, r) => a + r.size, 0) + appCacheSize;
  const topUnused = unusedApps.slice().sort((a, b) => b.size - a.size).slice(0, 3);

  return (
    <>
      <div className="mb-[26px] animate-fade-up">
        <h1 className="text-[24px] font-bold tracking-[-0.5px]">Storage Overview</h1>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-[3px]">
          {systemInfo ? systemInfo.hostname : 'PC'} — {drive.letter} Drive
        </p>
      </div>

      <div className="grid gap-[16px] grid-cols-3 mb-[20px] animate-fade-up delay-50">
        <div className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[28px] flex flex-col items-center justify-center transition-[border-color] duration-200 hover:border-[var(--color-border-active)]">
          <Gauge percentage={p} label="Used" />
          <div className="mt-[14px] text-center">
            <div className="text-[13px] text-[var(--color-text-muted)]">{fmt(drive.used)} of {fmt(drive.total)}</div>
            <div className={`text-[12px] mt-[4px] font-semibold ${p > 90 ? 'text-[var(--color-danger)]' : 'text-[var(--color-success)]'}`}>
              {fmt(drive.free)} free
            </div>
          </div>
        </div>

        <div className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)]">
          <div className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-text-dim)] mb-[12px] font-bold">Storage Breakdown</div>
          <StorageBar categories={categories} totalSpace={drive.total} className="mb-[16px]" />
          {categories.map((c, i) => (
            <div key={i} className="flex items-center gap-[8px] py-[3px]">
              <div className="w-[8px] h-[8px] rounded-[3px] shrink-0" style={{ backgroundColor: cc[i % cc.length] }} />
              <span className="flex-1 text-[12px] text-[var(--color-text-muted)]">{c.name}</span>
              <span className="text-[12px] font-mono font-medium">{fmt(c.size)}</span>
            </div>
          ))}
        </div>

        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] bg-gradient-to-br from-[rgba(248,113,113,0.07)] to-[rgba(251,191,36,0.04)] transition-[border-color] duration-200 hover:border-[var(--color-border-active)]">
          <div className="text-[10px] text-[var(--color-danger)] font-bold uppercase tracking-[1.5px] mb-[10px]">⚠ Reclaimable</div>
          <div className="text-[26px] font-bold font-mono tracking-[-1px]">{fmt(totalRec)}</div>
          <div className="text-[11px] text-[var(--color-text-dim)] mt-[4px]">{recs.length} recommendations</div>
          
          <Button variant="danger" className="mt-[18px] w-full" onClick={() => setView('recommendations')}>
            Smart Clean →
          </Button>
          
          <div className="mt-[18px] pt-[14px] border-t border-[var(--color-border)]">
            <div className="text-[11px] text-[var(--color-text-dim)] mb-[8px]">Quick Actions</div>
            <Button variant="ghost" className="w-full mb-[6px] justify-center" onClick={quickCleanTemp}>🗑️ Clean Temp</Button>
            <Button variant="ghost" className="w-full justify-center" onClick={quickEmptyBin}>♻️ Empty Bin</Button>
          </div>
        </div>
      </div>

      <div className="grid gap-[16px] grid-cols-5 mb-[20px] animate-fade-up delay-100">
        {[
          { l: 'Files Scanned', v: totalItems.toLocaleString(), i: '📊', c: 'var(--color-accent)', sub: '' },
          { l: 'Temp Files', v: fmt(tempInfo?.total_size || 0), i: '🗑️', c: 'var(--color-warning)', sub: '' },
          { l: 'Recycle Bin', v: fmt(recycleBin?.size || 0), i: '♻️', c: 'var(--color-danger)', sub: '' },
          { l: 'Duplicate Sets', v: duplicates.length.toString(), i: '⊘', c: 'var(--color-purple)', sub: '' },
          { l: `Unused ${APP_UNUSED_DAYS}d+`, v: `${unusedApps.length}`, i: '⏳', c: 'var(--color-warning)', sub: fmt(unusedSize), onClick: () => setView('apps') }
        ].map((x: any, i) => (
          <div
            key={i}
            onClick={x.onClick}
            className={'bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)]' + (x.onClick ? ' cursor-pointer' : '')}
          >
            <div className="flex justify-between items-start">
              <span className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-text-dim)] font-bold">{x.l}</span>
              <span className="text-[16px] opacity-60">{x.i}</span>
            </div>
            <div className="text-[22px] font-bold font-mono tracking-[-1px] mt-[10px]" style={{ color: x.c }}>{x.v}</div>
            {x.sub && <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{x.sub} reclaimable</div>}
          </div>
        ))}
      </div>

      {(unusedApps.length > 0 || appCacheSize > 0) && (
        <div className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)] animate-fade-up delay-100 mb-[20px]">
          <div className="flex justify-between items-center mb-[14px]">
            <div>
              <span className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-text-dim)] font-bold">Application Insights</span>
              <div className="text-[14px] font-semibold mt-[4px]">
                {unusedApps.length} apps unused for {APP_UNUSED_DAYS}+ days · {fmt(appCacheSize)} cache reclaimable
              </div>
            </div>
            <Button variant="ghost" className="text-[11px] px-[12px] py-[5px]" onClick={() => setView('apps')}>Manage Apps →</Button>
          </div>
          {topUnused.length > 0 ? (
            topUnused.map((a, i) => (
              <div key={i} className="flex items-center gap-[14px] py-[10px] border-b border-[var(--color-border)] last:border-0">
                <div className="w-[36px] h-[36px] rounded-[8px] bg-[var(--color-card)] border border-[var(--color-border)] grid place-items-center text-[14px] shrink-0">📦</div>
                <div className="flex-1 min-w-0">
                  <div className="text-[13px] truncate">{a.name}</div>
                  <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px] truncate">
                    {a.publisher || 'Unknown'} · idle {a.days_since_used}d
                    {a.cache_size > 0 ? ` · ${fmt(a.cache_size)} cache` : ''}
                  </div>
                </div>
                <span className="text-[13px] font-bold font-mono shrink-0">{fmt(a.size)}</span>
              </div>
            ))
          ) : (
            <div className="text-[12px] text-[var(--color-text-dim)] py-[6px]">
              No apps idle past {APP_UNUSED_DAYS} days — but you can still clear {fmt(appCacheSize)} of cache.
            </div>
          )}
        </div>
      )}

      <div className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)] animate-fade-up delay-150">
        <div className="flex justify-between items-center mb-[14px]">
          <span className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-text-dim)] font-bold">Largest Files</span>
          <Button variant="ghost" className="text-[11px] px-[12px] py-[5px]" onClick={() => setView('large-files')}>View All →</Button>
        </div>
        {largeFiles.length > 0 ? (
          largeFiles.slice(0, 5).map((f, i) => (
            <div key={i} className="flex items-center gap-[14px] py-[10px] border-b border-[var(--color-border)] last:border-0">
              <div className="w-[36px] h-[36px] rounded-[8px] bg-[var(--color-card)] border border-[var(--color-border)] grid place-items-center text-[14px] shrink-0">
                {extIcon(f.ext)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis">{f.name}</div>
                <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">.{f.ext || '?'}</div>
              </div>
              <span className="text-[13px] font-bold font-mono shrink-0">{fmt(f.size)}</span>
              <Button variant="action" onClick={() => openFile(f.path)}>Open</Button>
            </div>
          ))
        ) : (
          <div className="text-center py-[60px] px-[20px] text-[var(--color-text-muted)]">
            <div className="text-[48px] mb-[16px] opacity-50">📂</div>
            <p>No large files found</p>
          </div>
        )}
      </div>
    </>
  );
}
