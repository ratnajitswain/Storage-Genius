import { pctClr } from '../../lib/utils';

interface GaugeProps {
  percentage: number;
  label: string;
}

export function Gauge({ percentage, label }: GaugeProps) {
  const r = 85;
  const circ = 2 * Math.PI * r;
  const off = circ - (percentage / 100) * circ;
  const clr = pctClr(percentage);

  return (
    <div className="relative inline-block">
      <svg width="190" height="190" className="-rotate-90">
        <circle cx="95" cy="95" r={r} fill="none" stroke="var(--color-border)" strokeWidth="6" />
        <circle 
          cx="95" cy="95" r={r} fill="none" stroke={clr} strokeWidth="6"
          strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" 
          className="transition-[stroke-dashoffset] duration-1200 ease-out" 
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-[34px] font-bold font-mono tracking-[-2px]">{percentage.toFixed(1)}%</span>
        <span className="text-[10px] text-[var(--color-text-muted)] uppercase tracking-[2px]">{label}</span>
      </div>
    </div>
  );
}
