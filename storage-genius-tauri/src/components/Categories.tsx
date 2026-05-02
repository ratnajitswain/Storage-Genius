import { Category, Drive } from '../types';
import { fmt } from '../lib/utils';
import { ProgressBar } from './ui/ProgressBar';

interface CategoriesProps {
  categories: Category[];
  drive: Drive | null;
  openFile: (path: string) => void;
}

export function Categories({ categories, drive, openFile }: CategoriesProps) {
  if (!drive) return null;

  const cc = ['var(--color-blue)', 'var(--color-purple)', 'var(--color-accent)', 'var(--color-pink)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-cyan)'];
  const mx = Math.max(...categories.map(c => c.size), 1);

  return (
    <>
      <div className="mb-[26px] animate-fade-up">
        <h1 className="text-[24px] font-bold tracking-[-0.5px]">Category Breakdown</h1>
        <p className="text-[13px] text-[var(--color-text-muted)] mt-[3px]">Detailed scan of {drive.letter} drive</p>
      </div>

      <div className="grid gap-[16px] grid-cols-2 animate-fade-up delay-50">
        {categories.map((c, i) => (
          <div key={i} className="bg-[var(--color-surface)] rounded-[var(--radius-xl)] border border-[var(--color-border)] p-[22px] transition-[border-color] duration-200 hover:border-[var(--color-border-active)]">
            <div className="flex justify-between items-start mb-[16px]">
              <div className="flex items-center gap-[10px]">
                <span className="text-[28px]">{c.icon}</span>
                <div>
                  <div className="text-[15px] font-semibold">{c.name}</div>
                  <div className="text-[11px] text-[var(--color-text-dim)]">{c.items.toLocaleString()} items</div>
                </div>
              </div>
              <div className="text-right">
                <div className="text-[20px] font-bold font-mono">{fmt(c.size)}</div>
                <div className="text-[11px] text-[var(--color-text-dim)]">
                  {drive.used > 0 ? ((c.size / drive.used) * 100).toFixed(1) : 0}%
                </div>
              </div>
            </div>
            
            <div className="h-[6px] rounded-[3px] bg-[var(--color-card)] overflow-hidden mb-[10px]">
              <div 
                className="h-full rounded-[3px] transition-[width] duration-600 ease-out" 
                style={{ width: `${(c.size / mx) * 100}%`, backgroundColor: cc[i % cc.length] }}
              />
            </div>
            
            <div className="text-[11px] text-[var(--color-text-dim)] font-mono">
              {c.paths.map((p, idx) => (
                <div key={idx} className="py-[2px] cursor-pointer hover:text-[var(--color-text-main)]" onClick={() => openFile(p)}>
                  {p}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </>
  );
}
