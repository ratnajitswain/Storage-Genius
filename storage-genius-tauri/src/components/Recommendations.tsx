import { ViewState } from '../types';
import { fmt, extIcon, ago, getRecommendations } from '../lib/utils';
import { Button } from './ui/Button';
import { Badge } from './ui/Badge';

interface RecommendationsProps {
  tempInfo: any;
  recycleBin: any;
  oldDownloads: any[];
  duplicates: any[];
  largeFiles: any[];
  selected: Set<string>;
  expanded: string | null;
  toggleSelect: (id: string) => void;
  toggleExpand: (id: string) => void;
  selectSafe: () => void;
  executeClean: () => void;
  openFile: (path: string) => void;
}

export function Recommendations({
  tempInfo, recycleBin, oldDownloads, duplicates, largeFiles,
  selected, expanded, toggleSelect, toggleExpand, selectSafe, executeClean, openFile
}: RecommendationsProps) {
  const R = getRecommendations(tempInfo, recycleBin, oldDownloads, duplicates, largeFiles);
  const selSz = Array.from(selected).reduce((a, id) => {
    const r = R.find(x => x.id === id);
    return a + (r ? r.size : 0);
  }, 0);

  const safeGroup = R.filter(r => r.risk === 'safe');
  const reviewGroup = R.filter(r => r.risk === 'review');
  const cautionGroup = R.filter(r => r.risk === 'caution');

  return (
    <>
      <div className="mb-[26px] animate-fade-up">
        <h1 className="text-[24px] font-bold tracking-[-0.5px]">Smart Cleanup</h1>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-[3px]">Recommendations sorted by safety and impact</p>
      </div>

      <div className="flex justify-between items-center mb-[20px] flex-wrap gap-[10px] animate-fade-up delay-50">
        <div />
        <div className="flex gap-[8px] items-center">
          <Button variant="secondary" onClick={selectSafe}>Select All Safe</Button>
          {selected.size > 0 && (
            <Button variant="primary" onClick={executeClean}>Clean {fmt(selSz)} →</Button>
          )}
        </div>
      </div>

      <div className="grid gap-[16px] grid-cols-3 mb-[20px] animate-fade-up delay-100">
        {[
          { l: 'Safe to Delete', rs: safeGroup, c: 'var(--color-success)' },
          { l: 'Review Needed', rs: reviewGroup, c: 'var(--color-warning)' },
          { l: 'Use Caution', rs: cautionGroup, c: 'var(--color-danger)' }
        ].map((g, i) => (
          <div key={i} className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)]">
            <div className="flex items-center gap-[8px] mb-[10px]">
              <div className="w-[8px] h-[8px] rounded-full" style={{ backgroundColor: g.c }} />
              <span className="text-[12px] text-[var(--color-text-muted)]">{g.l}</span>
            </div>
            <div className="text-[22px] font-bold font-mono tracking-[-1px]">
              {fmt(g.rs.reduce((a, r) => a + r.size, 0))}
            </div>
            <div className="text-[11px] text-[var(--color-text-dim)] mt-[4px]">{g.rs.length} items</div>
          </div>
        ))}
      </div>

      <div className="animate-fade-up delay-150">
        {R.map(r => {
          const sel = selected.has(r.id);
          const exp = expanded === r.id;
          const bc = r.risk === 'safe' ? 'risk-s' : r.risk === 'review' ? 'risk-r' : 'risk-c';
          const bl = r.risk === 'safe' ? 'Safe to Delete' : r.risk === 'review' ? 'Review First' : 'Use Caution';
          
          return (
            <div key={r.id} className={`bg-[var(--color-surface)] rounded-[var(--radius-xl)] border overflow-hidden mb-[10px] transition-all duration-200 ${sel ? 'bg-[var(--color-accent-soft)] border-[rgba(129,140,248,0.2)]' : 'border-[var(--color-border)]'}`}>
              <div className="flex items-center gap-[14px] p-[16px_20px] cursor-pointer" onClick={() => toggleExpand(r.id)}>
                <div 
                  className={`w-[20px] h-[20px] rounded-[6px] border-2 flex items-center justify-center cursor-pointer transition-all duration-150 shrink-0 text-[11px] text-white font-bold
                    ${sel ? 'bg-[var(--color-accent)] border-[var(--color-accent)]' : 'border-[var(--color-text-dim)] bg-transparent'}`}
                  onClick={(e) => { e.stopPropagation(); toggleSelect(r.id); }}
                >
                  {sel ? '✓' : ''}
                </div>
                
                <div className="flex-1 min-w-0">
                  <div className="text-[14px] font-semibold flex items-center gap-[8px] flex-wrap">
                    {r.title} <Badge variant={bc}>{bl}</Badge>
                  </div>
                  <div className="text-[12px] text-[var(--color-text-muted)] mt-[3px]">{r.reason}</div>
                </div>
                
                <div className="text-right shrink-0">
                  <div className="text-[18px] font-bold font-mono tracking-[-0.5px]">{fmt(r.size)}</div>
                  <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{(r.files || 0).toLocaleString()} files</div>
                </div>
                
                <span className={`text-[13px] text-[var(--color-text-dim)] transition-transform duration-200 ${exp ? 'rotate-180' : ''}`}>▾</span>
              </div>
              
              {exp && r.items && (
                <div className="px-[20px] pb-[16px] border-t border-[var(--color-border)] pt-[14px]">
                  <div className="text-[11px] text-[var(--color-text-dim)] uppercase tracking-[1px] mb-[10px]">File Preview</div>
                  {r.items.slice(0, 8).map((f: any, i: number) => (
                    <div key={i} className="flex items-center gap-[14px] py-[10px] border-b border-[var(--color-border)] last:border-0">
                      <div className="w-[36px] h-[36px] rounded-[8px] bg-[var(--color-card)] border border-[var(--color-border)] grid place-items-center text-[14px] shrink-0">
                        {extIcon(f.ext)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis">{f.name}</div>
                        <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{ago(f.modified)}</div>
                      </div>
                      <span className="text-[13px] font-bold font-mono shrink-0">{fmt(f.size)}</span>
                      <Button variant="action" onClick={() => openFile(f.path)}>📂</Button>
                    </div>
                  ))}
                  {r.items.length > 8 && (
                    <div className="text-[12px] text-[var(--color-text-dim)] py-[8px]">...and {r.items.length - 8} more</div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </>
  );
}
