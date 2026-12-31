import { useEffect, useMemo, useState } from 'react';
import {
  Copy,
  Film,
  FolderOpen,
  History,
  Save,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { getStorageUsageEstimate, SavedProjectRecord } from '../engine/storage';
import { formatBytes, formatTimecode } from '../utils/format';

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  projects: SavedProjectRecord[];
  activeProjectId: string | null;
  onSaveCurrent: (saveAsNew: boolean) => void;
  onLoadProject: (id: string) => void;
  onDuplicateProject: (id: string) => void;
  onDeleteProject: (id: string) => void;
}

function formatSavedDate(ts: number): string {
  const date = new Date(ts);
  return date.toLocaleString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function HistoryModal({
  open,
  onClose,
  projects,
  activeProjectId,
  onSaveCurrent,
  onLoadProject,
  onDuplicateProject,
  onDeleteProject,
}: HistoryModalProps) {
  const [query, setQuery] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [storageInfo, setStorageInfo] = useState<{ usedBytes: number; quotaBytes: number } | null>(null);

  useEffect(() => {
    if (!open) {
      setConfirmDeleteId(null);
      setQuery('');
      return;
    }
    getStorageUsageEstimate().then(setStorageInfo);
  }, [open, projects.length]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter((p) => p.settings.title.toLowerCase().includes(q));
  }, [projects, query]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4">
      <div className="w-full max-w-3xl max-h-[85vh] rounded-xl bg-[#12151C] border border-[#252C3B] shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 border-b border-[#222733] flex items-center justify-between gap-4 shrink-0">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Riwayat Proyek</h2>
            <p className="text-xs text-slate-400 mt-0.5 font-mono-tabular">
              {projects.length} proyek tersimpan di browser
              {storageInfo && storageInfo.usedBytes > 0
                ? ` · ${formatBytes(storageInfo.usedBytes)} terpakai`
                : ''}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup riwayat"
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#1E2330] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Action Toolbar */}
        <div className="px-5 py-3 border-b border-[#1E2430] bg-[#0F1218] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="relative flex-1 min-w-[200px] max-w-xs">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari judul proyek..."
              className="w-full bg-[#171B24] border border-[#283040] rounded-md pl-8 pr-3 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => onSaveCurrent(false)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <Save className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>Simpan Saat Ini</span>
            </button>
            <button
              type="button"
              onClick={() => onSaveCurrent(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#2B3345] hover:bg-[#1A1F2B] text-xs font-medium text-slate-200 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Copy className="w-3.5 h-3.5" />
              <span>Simpan Baru</span>
            </button>
          </div>
        </div>

        {/* Project Grid */}
        <div className="flex-1 min-h-0 overflow-y-auto p-5">
          {filtered.length === 0 ? (
            <div className="py-12 flex flex-col items-center justify-center text-center gap-2">
              <History className="w-9 h-9 text-slate-600" />
              <p className="text-sm font-medium text-slate-300">
                {projects.length === 0 ? 'Belum ada riwayat proyek' : 'Tidak ada proyek yang cocok'}
              </p>
              <p className="text-xs text-slate-500 max-w-sm">
                {projects.length === 0
                  ? 'Klik "Simpan Saat Ini" untuk menyimpan proyek beserta media yang diunggah ke penyimpanan lokal browser.'
                  : 'Coba ubah kata kunci pencarianmu.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filtered.map((proj) => {
                const isActive = proj.id === activeProjectId;
                const isConfirming = confirmDeleteId === proj.id;

                return (
                  <article
                    key={proj.id}
                    className={`rounded-lg overflow-hidden bg-[#171B24] border flex flex-col transition-colors ${
                      isActive ? 'border-teal-500' : 'border-[#252D3D] hover:border-[#39455D]'
                    }`}
                  >
                    {/* Thumbnail */}
                    <button
                      type="button"
                      onClick={() => onLoadProject(proj.id)}
                      className="aspect-video w-full bg-[#0B0D11] relative overflow-hidden flex items-center justify-center cursor-pointer group"
                    >
                      {proj.thumbnailDataUrl ? (
                        <img
                          src={proj.thumbnailDataUrl}
                          alt={proj.settings.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Film className="w-7 h-7 text-slate-600" />
                      )}
                      <span className="absolute inset-0 bg-black/0 group-hover:bg-black/45 flex items-center justify-center transition-colors">
                        <span className="px-3 py-1 rounded-md bg-teal-500 text-[#0B0D11] text-[11px] font-bold opacity-0 group-hover:opacity-100 transition-opacity">
                          Buka & Edit
                        </span>
                      </span>
                    </button>

                    {/* Info */}
                    <div className="p-3 flex-1 flex flex-col gap-2">
                      <div className="min-w-0">
                        <h3 className="text-xs font-semibold text-slate-100 truncate">
                          {proj.settings.title}
                        </h3>
                        <p className="text-[11px] text-slate-400 mt-0.5 font-mono-tabular">
                          {formatTimecode(proj.totalDuration)} · {proj.clipCount} klip · {proj.settings.aspectRatio}
                        </p>
                        <p className="text-[10px] text-slate-500 mt-0.5">
                          {isActive ? 'Sedang dibuka · ' : ''}
                          {proj.exported ? 'Sudah diexport · ' : ''}
                          {formatSavedDate(proj.savedAt)}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="pt-2 mt-auto border-t border-[#222938] flex items-center justify-between gap-1.5">
                        {isConfirming ? (
                          <div className="flex items-center justify-between w-full gap-2">
                            <span className="text-[11px] text-rose-300">Hapus?</span>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(null)}
                                className="px-2 py-1 rounded text-[11px] text-slate-400 hover:bg-[#222938] cursor-pointer"
                              >
                                Batal
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteProject(proj.id);
                                  setConfirmDeleteId(null);
                                }}
                                className="px-2 py-1 rounded bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 text-[11px] font-medium cursor-pointer"
                              >
                                Ya, Hapus
                              </button>
                            </div>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onLoadProject(proj.id)}
                              className="flex items-center gap-1 px-2 py-1 rounded text-[11px] font-medium text-teal-400 hover:bg-teal-500/10 cursor-pointer"
                            >
                              <FolderOpen className="w-3.5 h-3.5" />
                              <span>Edit Ulang</span>
                            </button>
                            <div className="flex items-center gap-1">
                              <button
                                type="button"
                                onClick={() => onDuplicateProject(proj.id)}
                                title="Duplikat proyek"
                                className="p-1.5 rounded text-slate-400 hover:text-slate-100 hover:bg-[#222938] cursor-pointer"
                              >
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteId(proj.id)}
                                title="Hapus proyek"
                                className="p-1.5 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
