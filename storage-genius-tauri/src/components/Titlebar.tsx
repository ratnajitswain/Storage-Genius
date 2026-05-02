import { minimizeWindow, maximizeWindow, closeWindow } from '../lib/tauri';

export function Titlebar() {
  return (
    <div className="h-[40px] flex items-center justify-between px-[14px] bg-[var(--color-bg)] border-b border-[var(--color-border)] select-none relative z-50">
      <div className="absolute inset-0 z-0" data-tauri-drag-region></div>
      <div className="flex items-center gap-[9px] text-[12px] font-semibold text-[var(--color-text-muted)] z-10 pointer-events-none">
        <div className="w-[20px] h-[20px] rounded-[6px] bg-gradient-to-br from-[var(--color-accent)] to-[var(--color-purple)] grid place-items-center text-[11px] text-white font-extrabold">
          ◆
        </div>
        <span>StorageGenius</span>
      </div>
      <div className="flex z-10">
        <button className="w-[40px] h-[40px] border-none bg-transparent text-[var(--color-text-dim)] text-[15px] cursor-pointer grid place-items-center transition-all duration-120 hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]" onClick={minimizeWindow}>─</button>
        <button className="w-[40px] h-[40px] border-none bg-transparent text-[var(--color-text-dim)] text-[15px] cursor-pointer grid place-items-center transition-all duration-120 hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text-main)]" onClick={maximizeWindow}>□</button>
        <button className="w-[40px] h-[40px] border-none bg-transparent text-[var(--color-text-dim)] text-[15px] cursor-pointer grid place-items-center transition-all duration-120 hover:bg-[var(--color-danger)] hover:text-white" onClick={closeWindow}>✕</button>
      </div>
    </div>
  );
}
