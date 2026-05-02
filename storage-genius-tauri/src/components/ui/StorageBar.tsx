import { fmt } from '../../lib/utils';

interface StorageBarProps {
  categories: { size: number; name: string }[];
  totalSpace: number;
  className?: string;
}

export function StorageBar({ categories, totalSpace, className }: StorageBarProps) {
  const cc = ['var(--color-blue)', 'var(--color-purple)', 'var(--color-accent)', 'var(--color-pink)', 'var(--color-warning)', 'var(--color-danger)', 'var(--color-cyan)'];

  return (
    <div className={`flex h-[10px] rounded-[5px] overflow-hidden gap-[2px] ${className || ''}`}>
      {categories.map((c, i) => (
        <div 
          key={i}
          className="min-w-[3px] rounded-[2px] opacity-85 transition-[width] duration-800"
          style={{ 
            width: `${Math.max((c.size / totalSpace) * 100, 0.5)}%`, 
            backgroundColor: cc[i % cc.length] 
          }} 
          title={`${c.name}: ${fmt(c.size)}`}
        />
      ))}
      <div className="flex-1 bg-[rgba(52,211,153,0.15)] rounded-[2px]" />
    </div>
  );
}
