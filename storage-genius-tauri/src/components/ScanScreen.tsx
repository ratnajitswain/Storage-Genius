interface ScanScreenProps {
  progress: number;
  status: string;
}

export function ScanScreen({ progress, status }: ScanScreenProps) {
  const r = 42;
  const circ = 2 * Math.PI * r;
  const off = circ - (progress / 100) * circ;

  return (
    <div className="flex items-center justify-center flex-col h-full">
      <div className="relative w-[100px] h-[100px] mb-[32px]">
        <svg width="100" height="100" className="animate-spin-slow">
          <circle cx="50" cy="50" r={r} fill="none" stroke="rgba(255,255,255,.05)" strokeWidth="3" />
          <circle 
            cx="50" cy="50" r={r} fill="none" stroke="var(--color-accent)" strokeWidth="3"
            strokeDasharray={circ} strokeDashoffset={off} strokeLinecap="round" 
            className="transition-[stroke-dashoffset] duration-300 ease-out" 
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center font-mono text-[18px] font-semibold">
          {Math.round(progress)}%
        </div>
      </div>
      <h2 className="text-[18px] font-semibold mb-[8px]">Scanning Your Storage</h2>
      <p className="text-[var(--color-text-muted)] text-[13px]">{status}</p>
    </div>
  );
}
