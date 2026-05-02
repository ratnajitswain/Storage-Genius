import { LargeFile } from '../types';
import { fmt, extIcon, ago } from '../lib/utils';
import { Button } from './ui/Button';

interface LargeFilesProps {
  files: LargeFile[];
  openFile: (path: string) => void;
  deleteOne: (path: string, size: number) => void;
}

export function LargeFiles({ files, openFile, deleteOne }: LargeFilesProps) {
  return (
    <>
      <div className="mb-[26px] animate-fade-up">
        <h1 className="text-[24px] font-bold tracking-[-0.5px]">Large Files</h1>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-[3px]">{files.length} files over 50 MB</p>
      </div>

      <div className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)] animate-fade-up delay-50">
        {files.length > 0 ? (
          files.map((f, i) => (
            <div key={i} className="flex items-center gap-[14px] py-[10px] border-b border-[var(--color-border)] last:border-0">
              <div className="w-[36px] h-[36px] rounded-[8px] bg-[var(--color-card)] border border-[var(--color-border)] grid place-items-center text-[14px] shrink-0">
                {extIcon(f.ext)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[13px] whitespace-nowrap overflow-hidden text-ellipsis" title={f.path}>{f.name}</div>
                <div className="text-[11px] text-[var(--color-text-dim)] mt-[2px]">{f.path.replace(f.name, '')} · {ago(f.modified)}</div>
              </div>
              <span className="text-[13px] font-bold font-mono shrink-0">{fmt(f.size)}</span>
              <Button variant="action" onClick={() => openFile(f.path)}>Open</Button>
              <Button variant="action" className="hover:bg-[var(--color-danger-soft)] hover:text-[var(--color-danger)] hover:border-[rgba(248,113,113,0.2)]" onClick={() => deleteOne(f.path, f.size)}>Delete</Button>
            </div>
          ))
        ) : (
          <div className="text-center py-[60px] px-[20px] text-[var(--color-text-muted)]">
            <div className="text-[48px] mb-[16px] opacity-50">✨</div>
            <p>No large files found</p>
          </div>
        )}
      </div>
    </>
  );
}
