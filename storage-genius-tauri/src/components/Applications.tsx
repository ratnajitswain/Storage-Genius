import { useMemo, useState } from 'react';
import { InstalledApp, APP_UNUSED_DAYS } from '../types';
import { fmt, ago } from '../lib/utils';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

type Filter = 'all' | 'unused' | 'cache';
type Sort = 'size' | 'cache' | 'unused';

interface ApplicationsProps {
  apps: InstalledApp[];
  uninstallApp: (app: InstalledApp) => Promise<boolean>;
  cleanAppCache: (app: InstalledApp) => Promise<boolean>;
  refreshApps: () => Promise<void>;
}

export function Applications({ apps, uninstallApp, cleanAppCache, refreshApps }: ApplicationsProps) {
  const [filter, setFilter] = useState<Filter>('all');
  const [sort, setSort] = useState<Sort>('size');
  const [busy, setBusy] = useState<string | null>(null);

  const stats = useMemo(() => {
    const unused = apps.filter(a => a.days_since_used != null && a.days_since_used >= APP_UNUSED_DAYS);
    const withCache = apps.filter(a => a.cache_size > 0);
    return {
      unusedCount: unused.length,
      unusedSize: unused.reduce((a, x) => a + x.size, 0),
      cacheCount: withCache.length,
      cacheSize: withCache.reduce((a, x) => a + x.cache_size, 0),
    };
  }, [apps]);

  const list = useMemo(() => {
    let l = apps.slice();
    if (filter === 'unused') l = l.filter(a => a.days_since_used != null && a.days_since_used >= APP_UNUSED_DAYS);
    if (filter === 'cache') l = l.filter(a => a.cache_size > 0);

    if (sort === 'size') l.sort((a, b) => b.size - a.size);
    if (sort === 'cache') l.sort((a, b) => b.cache_size - a.cache_size);
    if (sort === 'unused') l.sort((a, b) => (b.days_since_used ?? -1) - (a.days_since_used ?? -1));
    return l;
  }, [apps, filter, sort]);

  const handleUninstall = async (app: InstalledApp) => {
    setBusy(app.name);
    try { await uninstallApp(app); } finally { setBusy(null); }
  };

  const handleClean = async (app: InstalledApp) => {
    setBusy(app.name);
    try { await cleanAppCache(app); } finally { setBusy(null); }
  };

  const filterChip = (id: Filter, label: string, count: number) => (
    <button
      onClick={() => setFilter(id)}
      className={
        'px-[12px] py-[6px] rounded-[8px] border text-[12px] font-medium transition-colors ' +
        (filter === id
          ? 'bg-[var(--color-accent-soft)] border-[var(--color-accent)] text-[var(--color-accent)]'
          : 'bg-[var(--color-card)] border-[var(--color-border)] text-[var(--color-text-muted)] hover:border-[var(--color-border-active)]')
      }
    >
      {label} <span className="opacity-60 ml-[4px]">{count}</span>
    </button>
  );

  return (
    <>
      <div className="mb-[20px] animate-fade-up flex items-start justify-between gap-[16px]">
        <div>
          <h1 className="text-[24px] font-bold tracking-[-0.5px]">Installed Applications</h1>
          <p className="text-[13px] text-[var(--color-text-muted)] mt-[3px]">
            {apps.length} apps · {stats.unusedCount} unused 90+ days · {fmt(stats.cacheSize)} cache reclaimable
          </p>
        </div>
        <Button variant="ghost" onClick={() => refreshApps()}>↻ Refresh</Button>
      </div>

      <div className="grid grid-cols-2 gap-[12px] mb-[18px] animate-fade-up delay-50">
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[16px] bg-gradient-to-br from-[rgba(251,191,36,0.08)] to-transparent">
          <div className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-warning)] font-bold mb-[6px]">⏳ Unused 90+ days</div>
          <div className="text-[20px] font-bold font-mono">{stats.unusedCount} apps</div>
          <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{fmt(stats.unusedSize)} could be reclaimed</div>
        </div>
        <div className="rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[16px] bg-gradient-to-br from-[rgba(99,102,241,0.08)] to-transparent">
          <div className="text-[10px] uppercase tracking-[1.3px] text-[var(--color-accent)] font-bold mb-[6px]">🧹 Cache to clear</div>
          <div className="text-[20px] font-bold font-mono">{fmt(stats.cacheSize)}</div>
          <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{stats.cacheCount} apps with reclaimable cache</div>
        </div>
      </div>

      <div className="flex items-center gap-[8px] mb-[14px] animate-fade-up delay-100 flex-wrap">
        {filterChip('all', 'All', apps.length)}
        {filterChip('unused', 'Unused 90+', stats.unusedCount)}
        {filterChip('cache', 'Has cache', stats.cacheCount)}
        <div className="flex-1" />
        <span className="text-[11px] text-[var(--color-text-dim)] mr-[2px]">Sort by</span>
        {(['size', 'cache', 'unused'] as Sort[]).map(s => (
          <button
            key={s}
            onClick={() => setSort(s)}
            className={
              'px-[10px] py-[5px] rounded-[6px] text-[11px] font-medium border transition-colors ' +
              (sort === s
                ? 'bg-[var(--color-surface-hover)] border-[var(--color-border-active)] text-[var(--color-text-main)]'
                : 'bg-transparent border-[var(--color-border)] text-[var(--color-text-muted)] hover:text-[var(--color-text-main)]')
            }
          >
            {s === 'size' ? 'Size' : s === 'cache' ? 'Cache' : 'Last used'}
          </button>
        ))}
      </div>

      <div className="animate-fade-up delay-150">
        {list.length > 0 ? (
          list.slice(0, 100).map((a, i) => {
            const unused = a.days_since_used != null && a.days_since_used >= APP_UNUSED_DAYS;
            const lastUsed = a.last_used ? ago(a.last_used) : 'Unknown';
            const isBusy = busy === a.name;
            const canUninstall = !!(a.uninstall_string || a.quiet_uninstall_string);
            const canClean = a.cache_size > 0;

            return (
              <div
                key={i}
                className="flex items-center gap-[14px] p-[12px_16px] rounded-[10px] bg-[var(--color-card)] border border-[var(--color-border)] mb-[8px] transition-[border-color] duration-150 hover:border-[var(--color-border-active)]"
              >
                <div className="w-[36px] h-[36px] rounded-[8px] bg-[var(--color-card)] border border-[var(--color-border)] grid place-items-center text-[14px] shrink-0">
                  📦
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-[8px] flex-wrap">
                    <div className="text-[13px] font-medium truncate">{a.name}</div>
                    {unused && <Badge variant="warning">UNUSED {a.days_since_used}d</Badge>}
                    {a.cache_size > 0 && (
                      <span className="text-[10px] py-[2px] px-[7px] rounded-[10px] font-semibold font-mono bg-[var(--color-accent-soft)] text-[var(--color-accent)]">
                        {fmt(a.cache_size)} cache
                      </span>
                    )}
                  </div>
                  <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px] truncate">
                    {a.publisher || 'Unknown publisher'}
                    {a.install_date ? ` · installed ${a.install_date}` : ''}
                    {` · last used ${lastUsed}`}
                  </div>
                </div>
                <span className="text-[13px] font-bold font-mono shrink-0 min-w-[64px] text-right">{fmt(a.size)}</span>
                <div className="flex items-center gap-[6px] shrink-0">
                  <Button
                    variant="action"
                    onClick={() => handleClean(a)}
                    disabled={!canClean || isBusy}
                    title={canClean ? `Clear ${fmt(a.cache_size)} of cache` : 'No cache detected'}
                    style={{ opacity: canClean && !isBusy ? 1 : 0.4, cursor: canClean && !isBusy ? 'pointer' : 'not-allowed' }}
                  >
                    🧹 Clean
                  </Button>
                  <Button
                    variant="action"
                    onClick={() => handleUninstall(a)}
                    disabled={!canUninstall || isBusy}
                    title={canUninstall ? 'Run the registered uninstaller' : 'No uninstaller registered'}
                    style={{ opacity: canUninstall && !isBusy ? 1 : 0.4, cursor: canUninstall && !isBusy ? 'pointer' : 'not-allowed' }}
                  >
                    🗑 Uninstall
                  </Button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-[60px] px-[20px] text-[var(--color-text-muted)]">
            <div className="text-[48px] mb-[16px] opacity-50">📦</div>
            <p>No apps match this filter</p>
          </div>
        )}
      </div>
    </>
  );
}
