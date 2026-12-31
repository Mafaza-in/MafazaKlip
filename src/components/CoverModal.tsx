import { useRef } from 'react';
import { Camera, Download, Image as ImageIcon, Trash2, Upload, X } from 'lucide-react';
import { renderCompositionFrame, MediaCacheEntry } from '../engine/canvasRenderer';
import { Clip, MediaAsset, ProjectSettings } from '../types/editor';

interface CoverModalProps {
  open: boolean;
  onClose: () => void;
  settings: ProjectSettings;
  clips: Clip[];
  assets: Map<string, MediaAsset>;
  mediaCache: Map<string, MediaCacheEntry>;
  currentTime: number;
  trackOrder?: string[];
  onSetCover: (dataUrl: string | undefined) => void;
}

export function CoverModal({
  open,
  onClose,
  settings,
  clips,
  assets,
  mediaCache,
  currentTime,
  trackOrder,
  onSetCover,
}: CoverModalProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const handleCapturePlayhead = () => {
    const canvas = document.createElement('canvas');
    canvas.width = settings.width || 1280;
    canvas.height = settings.height || 720;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    renderCompositionFrame({
      ctx,
      width: canvas.width,
      height: canvas.height,
      time: currentTime,
      backgroundColor: settings.backgroundColor,
      clips,
      assets,
      mediaCache,
      selectedClipId: null,
      showSafeGuides: false,
      isPlaying: false,
      trackOrder,
    });
    try {
      const dataUrl = canvas.toDataURL('image/png');
      onSetCover(dataUrl);
    } catch {
      // ignore tainted canvas edge case
    }
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onSetCover(reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleDownloadCover = () => {
    if (!settings.coverImageUrl) return;
    const a = document.createElement('a');
    a.href = settings.coverImageUrl;
    a.download = `${(settings.title || 'cover').replace(/\s+/g, '_')}_cover.png`;
    a.click();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-xl border border-[#2B3345] bg-[#141821] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3 border-b border-[#222836] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <ImageIcon className="w-4 h-4 text-teal-400" />
            <h2 className="text-sm font-semibold text-slate-100">Edit Cover Proyek</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-md text-slate-400 hover:text-white hover:bg-[#232A39] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 space-y-4">
          <div className="aspect-video w-full rounded-lg border border-[#262E3F] bg-[#0B0D11] overflow-hidden flex items-center justify-center">
            {settings.coverImageUrl ? (
              <img
                src={settings.coverImageUrl}
                alt="Cover proyek"
                className="w-full h-full object-contain"
              />
            ) : (
              <div className="text-center space-y-1.5 px-4">
                <ImageIcon className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-xs text-slate-400">Belum ada cover terpilih.</p>
                <p className="text-[11px] text-slate-500">
                  Ambil frame di posisi playhead atau unggah gambar sendiri.
                </p>
              </div>
            )}
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadFile}
            className="hidden"
          />

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={handleCapturePlayhead}
              className="py-2 px-3 rounded-lg bg-teal-500 hover:bg-teal-400 text-[#071316] text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Camera className="w-3.5 h-3.5" />
              Ambil Frame Ini
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="py-2 px-3 rounded-lg border border-[#2E374B] bg-[#1A202D] hover:bg-[#232B3C] text-slate-100 text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
            >
              <Upload className="w-3.5 h-3.5 text-teal-400" />
              Unggah Gambar
            </button>
          </div>

          {settings.coverImageUrl && (
            <div className="flex items-center justify-between pt-1 border-t border-[#222836]">
              <button
                type="button"
                onClick={handleDownloadCover}
                className="text-xs text-teal-400 hover:text-teal-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Unduh Cover PNG
              </button>
              <button
                type="button"
                onClick={() => onSetCover(undefined)}
                className="text-xs text-rose-400 hover:text-rose-300 flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                Hapus Cover
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
