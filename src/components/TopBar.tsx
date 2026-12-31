import { Download, History, Save } from 'lucide-react';
import { ProjectSettings } from '../types/editor';
import { PWAInstallButton } from './PWAInstallButton';

interface TopBarProps {
  settings: ProjectSettings;
  onUpdateTitle: (title: string) => void;
  savedLabel: string;
  historyCount: number;
  leftPanelWidth: number;
  rightPanelWidth: number;
  onOpenHistory: () => void;
  onManualSave: () => void;
  onOpenExport: () => void;
}

export function TopBar({
  settings,
  onUpdateTitle,
  savedLabel,
  historyCount,
  leftPanelWidth,
  rightPanelWidth,
  onOpenHistory,
  onManualSave,
  onOpenExport,
}: TopBarProps) {
  const centerOffset = (leftPanelWidth - rightPanelWidth) / 2;

  return (
    <header className="relative h-[52px] shrink-0 bg-[#12151C] border-b border-[#222733] px-3.5 flex items-center justify-between gap-4 select-none z-20">
      {/* Zone 1: Logo + two-tone wordmark + Install App button */}
      <div className="flex items-center gap-2.5 min-w-0 shrink-0">
        <div className="flex items-center gap-2 shrink-0">
          <img
            src="/logo-mafazaklip.png"
            alt="Logo MafazaKlip"
            className="w-8 h-8 object-contain shrink-0 drop-shadow-[0_1px_6px_rgba(20,184,166,0.35)]"
          />
          <span className="text-[18px] font-extrabold tracking-tight whitespace-nowrap shrink-0">
            <span className="text-slate-100">Mafaza</span>
            <span className="text-teal-400">Klip</span>
          </span>
        </div>
        <PWAInstallButton />
      </div>

      {/* Zone 2: Editable project title centered with PreviewMonitor below */}
      <div
        style={{ left: `calc(50% + ${centerOffset}px)` }}
        className="hidden md:flex absolute top-1/2 -translate-x-1/2 -translate-y-1/2 items-center justify-center pointer-events-none"
      >
        <input
          type="text"
          value={settings.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          placeholder="Judul Video"
          aria-label="Judul proyek"
          className="pointer-events-auto bg-transparent hover:bg-[#1A1E28] focus:bg-[#1A1E28] text-sm font-medium text-slate-200 placeholder:text-slate-500 px-3 py-1 rounded-md border border-transparent focus:border-[#2E3646] outline-none w-48 lg:w-64 text-center truncate transition-colors"
        />
      </div>
      <div className="hidden sm:flex md:hidden items-center justify-center min-w-0 flex-1">
        <input
          type="text"
          value={settings.title}
          onChange={(e) => onUpdateTitle(e.target.value)}
          placeholder="Judul Video"
          aria-label="Judul proyek"
          className="bg-transparent hover:bg-[#1A1E28] focus:bg-[#1A1E28] text-sm font-medium text-slate-200 placeholder:text-slate-500 px-3 py-1 rounded-md border border-transparent focus:border-[#2E3646] outline-none w-44 text-center truncate transition-colors"
        />
      </div>

      {/* Zone 3: History, Save & Primary Export */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenHistory}
          title="Buka riwayat proyek yang tersimpan di browser"
          className="flex items-center gap-1.5 text-xs text-slate-300 hover:text-slate-100 px-2.5 py-1.5 rounded-md hover:bg-[#1A1E28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <History className="w-3.5 h-3.5" />
          <span>Riwayat{historyCount > 0 ? ` (${historyCount})` : ''}</span>
        </button>

        <button
          type="button"
          onClick={onManualSave}
          title="Simpan proyek ke riwayat lokal browser"
          className="hidden md:flex items-center gap-1.5 text-xs text-slate-400 hover:text-slate-200 px-2.5 py-1.5 rounded-md hover:bg-[#1A1E28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Save className="w-3.5 h-3.5" />
          <span>{savedLabel}</span>
        </button>

        <button
          type="button"
          onClick={onOpenExport}
          className="flex items-center gap-1.5 px-4 py-1.5 rounded-md bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-xs font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5 stroke-[2.5]" />
          <span>Export Video</span>
        </button>
      </div>
    </header>
  );
}
