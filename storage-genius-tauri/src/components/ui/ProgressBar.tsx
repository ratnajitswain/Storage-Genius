import { pctClr } from '../../lib/utils';

interface ProgressBarProps {
  percentage: number;
  className?: string;
}

export function ProgressBar({ percentage, className }: ProgressBarProps) {
  return (
    <div className={`h-[5px] rounded-[3px] bg-[var(--color-card)] overflow-hidden ${className || ''}`}>
      <div 
        className="h-full rounded-[3px] transition-[width] duration-600 ease-out" 
        style={{ width: `${percentage}%`, backgroundColor: pctClr(percentage) }}
      />
    </div>
  );
}
