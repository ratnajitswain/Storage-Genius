import { cn } from '../../lib/utils';
import { ReactNode } from 'react';

interface BadgeProps {
  children: ReactNode;
  variant?: 'danger' | 'warning' | 'success' | 'risk-s' | 'risk-r' | 'risk-c';
  className?: string;
}

export function Badge({ children, variant, className }: BadgeProps) {
  const base = "ml-auto text-[10px] py-[2px] px-[7px] rounded-[10px] font-semibold font-mono";
  const riskBase = "py-[3px] px-[10px] rounded-[20px] text-[10px] font-semibold tracking-[0.3px] inline-block";
  
  const variants = {
    'danger': "bg-[var(--color-danger-soft)] text-[var(--color-danger)]",
    'warning': "bg-[var(--color-warning-soft)] text-[var(--color-warning)]",
    'success': "bg-[var(--color-success-soft)] text-[var(--color-success)]",
    'risk-s': `${riskBase} text-[var(--color-success)] bg-[var(--color-success-soft)] border border-[rgba(52,211,153,0.15)]`,
    'risk-r': `${riskBase} text-[var(--color-warning)] bg-[var(--color-warning-soft)] border border-[rgba(251,191,36,0.15)]`,
    'risk-c': `${riskBase} text-[var(--color-danger)] bg-[var(--color-danger-soft)] border border-[rgba(248,113,113,0.15)]`,
  };

  const isRisk = variant?.startsWith('risk-');
  
  return (
    <span className={cn(isRisk ? '' : base, variant ? variants[variant] : '', className)}>
      {children}
    </span>
  );
}
