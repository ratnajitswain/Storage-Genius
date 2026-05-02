import { Drive, ViewState } from '../types';
import { fmt, pctClr } from '../lib/utils';
import { ProgressBar } from './ui/ProgressBar';

interface SidebarProps {
  view: ViewState;
  setView: (view: ViewState) => void;
  drives: Drive[];
  selectedDrive: Drive | null;
  setSelectedDrive: (drive: Drive) => void;
  totalFreed: number;
  recsCount: number;
  largeFilesCount: number;
}

export function Sidebar({ view, setView, drives, selectedDrive, setSelectedDrive, totalFreed, recsCount, largeFilesCount }: SidebarProps) {
  const navItems = [
    { id: 'overview' as ViewState, ico: '◉', lbl: 'Overview' },
    { id: 'recommendations' as ViewState, ico: '✦', lbl: 'Smart Clean', badge: recsCount, bc: 'bg-[var(--color-danger-soft)] text-[var(--color-danger)]' },
    { id: 'categories' as ViewState, ico: '◈', lbl: 'Categories' },
    { id: 'large-files' as ViewState, ico: '▣', lbl: 'Large Files', badge: largeFilesCount, bc: 'bg-[var(--color-warning-soft)] text-[var(--color-warning)]' },
    { id: 'apps' as ViewState, ico: '📦', lbl: 'Applications' }
  ];

  return (
    <nav className="w-[230px] bg-[var(--color-surface)] border-r border-[var(--color-border)] p-[16px_10px] flex flex-col shrink-0 overflow-y-auto">
      <div className="text-[9.5px] uppercase tracking-[1.8px] text-[var(--color-text-dim)] p-[14px_14px_6px] font-bold">
        Navigate
      </div>
      
      {navItems.map(n => (
        <div 
          key={n.id}
          className={`flex items-center gap-[10px] p-[10px_14px] rounded-[10px] cursor-pointer text-[13px] font-medium transition-all duration-150 border mb-[2px] 
            ${view === n.id 
              ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[rgba(129,140,248,0.12)]' 
              : 'text-[var(--color-text-muted)] border-transparent hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]'}`}
          onClick={() => setView(n.id)}
        >
          <span className="text-[16px] w-[22px] text-center">{n.ico}</span>
          <span>{n.lbl}</span>
          {n.badge ? (
            <span className={`ml-auto text-[10px] py-[2px] px-[7px] rounded-[10px] font-semibold font-mono ${n.bc}`}>
              {n.badge}
            </span>
          ) : null}
        </div>
      ))}

      <div className="text-[9.5px] uppercase tracking-[1.8px] text-[var(--color-text-dim)] p-[14px_14px_6px] font-bold mt-[18px]">
        Drives
      </div>

      {drives.map(dr => {
        const dp = dr.total > 0 ? (dr.used / dr.total * 100) : 0;
        return (
          <div 
            key={dr.letter}
            className={`flex flex-col items-stretch gap-[6px] p-[10px_14px] rounded-[10px] cursor-pointer text-[13px] font-medium transition-all duration-150 border mb-[2px]
              ${selectedDrive?.letter === dr.letter
                ? 'bg-[var(--color-accent-soft)] text-[var(--color-accent)] border-[rgba(129,140,248,0.12)]'
                : 'text-[var(--color-text-muted)] border-transparent hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]'}`}
            onClick={() => setSelectedDrive(dr)}
          >
            <div className="flex justify-between items-center">
              <span className="text-[13px] font-medium">{dr.letter} {dr.name ? `(${dr.name})` : ''}</span>
              <span className="text-[11px] text-[var(--color-text-dim)] font-mono">{dp.toFixed(0)}%</span>
            </div>
            <ProgressBar percentage={dp} />
          </div>
        );
      })}

      <div className="mt-auto p-[16px] bg-[var(--color-card)] rounded-[var(--radius-xl)] border border-[var(--color-border)]">
        {totalFreed > 0 && (
          <div className="p-[6px_14px] rounded-[8px] bg-[var(--color-success-soft)] text-[var(--color-success)] text-[12px] font-semibold border border-[rgba(52,211,153,0.15)] mb-[10px]">
            ✓ {fmt(totalFreed)} freed
          </div>
        )}
        {selectedDrive && (
          <>
            <div className="text-[11px] text-[var(--color-text-dim)] mb-[6px]">
              {selectedDrive.letter} {selectedDrive.fs_type}
            </div>
            <ProgressBar 
              percentage={selectedDrive.total > 0 ? (selectedDrive.used / selectedDrive.total * 100) : 0} 
              className="mb-[6px]" 
            />
            <div className="flex justify-between text-[11px] font-mono text-[var(--color-text-muted)]">
              <span>{fmt(selectedDrive.used)} used</span>
              <span>{fmt(selectedDrive.free)} free</span>
            </div>
          </>
        )}
      </div>
    </nav>
  );
}
