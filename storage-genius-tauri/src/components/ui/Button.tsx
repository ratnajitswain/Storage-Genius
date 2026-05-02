import { cn } from '../../lib/utils';
import { ButtonHTMLAttributes } from 'react';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost' | 'action';
  className?: string;
}

export function Button({ variant = 'primary', className, children, ...props }: ButtonProps) {
  const base = "px-5 py-[9px] rounded-[10px] border-none text-[13px] font-semibold cursor-pointer font-sans transition-all duration-150 inline-flex items-center gap-[6px] justify-center";
  const actionBase = "px-2.5 py-[5px] rounded-md border border-[var(--color-border)] bg-transparent text-[var(--color-text-muted)] cursor-pointer text-[11px] font-sans transition-all duration-150 hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]";
  
  const variants = {
    primary: "bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-purple)] text-white shadow-[0_4px_16px_var(--color-accent-glow)] hover:opacity-90 hover:-translate-y-[1px]",
    secondary: "bg-[var(--color-success-soft)] text-[var(--color-success)] border border-[rgba(52,211,153,0.2)]",
    danger: "bg-[var(--color-danger)] text-white hover:opacity-90",
    ghost: "bg-transparent text-[var(--color-text-muted)] border border-[var(--color-border)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]",
    action: actionBase,
  };

  return (
    <button 
      className={cn(variant === 'action' ? '' : base, variants[variant], className)} 
      {...props}
    >
      {children}
    </button>
  );
}
