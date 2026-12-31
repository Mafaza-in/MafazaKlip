import { useEffect, useRef, useState } from 'react';
import { CheckCircle2, Download, FileText, Loader2, X } from 'lucide-react';
import { MediaCacheEntry } from '../engine/canvasRenderer';
import { exportTimelineVideo, getSupportedExportMime } from '../engine/exportEngine';
import { Clip, ExportOptions, MediaAsset, ProjectSettings, TextClip } from '../types/editor';
import { downloadBlob, exportCaptionsToSrt, formatBytes, formatTimecode } from '../utils/format';

interface ExportModalProps {
  open: boolean;
  onClose: () => void;
  settings: ProjectSettings;
  clips: Clip[];
  assets: Map<string, MediaAsset>;
  mediaCache: Map<string, MediaCacheEntry>;
  totalDuration: number;
  trackOrder?: string[];
  onExportComplete?: () => void;
}

export function ExportModal({
  open,
  onClose,
  settings,
  clips,
  assets,
  mediaCache,
  totalDuration,
  trackOrder,
  onExportComplete,
}: ExportModalProps) {
  const [options, setOptions] = useState<ExportOptions>({
    resolution: '720p',
    fps: 30,
    quality: 'standard',
    format: 'auto',
  });
  const [exporting, setExporting] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [doneResult, setDoneResult] = useState<{ blob: Blob; ext: 'mp4' | 'webm' } | null>(null);

  const previewRef = useRef<HTMLCanvasElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const detectedFormat = getSupportedExportMime(options.format);
  const captionCount = clips.filter((c) => c.track === 'text').length;

  useEffect(() => {
    if (!open) {
      abortRef.current?.abort();
      setExporting(false);
      setProgress(0);
      setError(null);
      setDoneResult(null);
    }
  }, [open]);

  if (!open) return null;

  const handleStartExport = async () => {
    setError(null);
    setDoneResult(null);
    setProgress(0);
    setElapsed(0);
    setExporting(true);

    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const result = await exportTimelineVideo({
        settings,
        options,
        clips,
        assets,
        mediaCache,
        totalDuration,
        trackOrder,
        previewCanvas: previewRef.current,
        onProgress: (pct, sec) => {
          setProgress(pct);
          setElapsed(sec);
        },
        signal: controller.signal,
      });
      setDoneResult(result);
      onExportComplete?.();
    } catch (err) {
      if ((err as Error).name !== 'AbortError') {
        setError((err as Error).message || 'Export gagal dijalankan.');
      }
    } finally {
      setExporting(false);
    }
  };

  const handleCancel = () => {
    abortRef.current?.abort();
    setExporting(false);
  };

  const handleDownloadVideo = () => {
    if (!doneResult) return;
    const safeName = settings.title.trim().replace(/[^\w\-]+/g, '_') || 'mafazaklip_video';
    downloadBlob(doneResult.blob, `${safeName}.${doneResult.ext}`);
  };

  const handleExportSrt = () => {
    const textClips = clips.filter((c): c is TextClip => c.track === 'text');
    if (textClips.length === 0) return;
    const srt = exportCaptionsToSrt(textClips);
    const safeName = settings.title.trim().replace(/[^\w\-]+/g, '_') || 'subtitle';
    downloadBlob(new Blob([srt], { type: 'text/plain;charset=utf-8' }), `${safeName}.srt`);
  };

  const aspect = settings.width / Math.max(1, settings.height);
  const outH = options.resolution === '1080p' ? 1080 : 720;
  const outW = Math.round((outH * aspect) / 2) * 2;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
      <div className="w-full max-w-lg rounded-xl bg-[#12151C] border border-[#252C3B] shadow-2xl overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#222733]">
          <div>
            <h2 className="text-base font-semibold text-slate-100">Export Video Lokal</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Direkam langsung di browser · Durasi {formatTimecode(totalDuration)}
            </p>
          </div>
          <button
            type="button"
            onClick={exporting ? handleCancel : onClose}
            className="p-1.5 rounded-md text-slate-400 hover:text-slate-100 hover:bg-[#1E2330] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {!exporting && !doneResult && (
            <>
              <div className="grid grid-cols-2 gap-3">
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Resolusi</span>
                  <select
                    value={options.resolution}
                    onChange={(e) => setOptions((o) => ({ ...o, resolution: e.target.value as '720p' | '1080p' }))}
                    className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-teal-500"
                  >
                    <option value="720p">720p HD</option>
                    <option value="1080p">1080p Full HD</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Frame Rate</span>
                  <select
                    value={options.fps}
                    onChange={(e) => setOptions((o) => ({ ...o, fps: Number(e.target.value) as 24 | 30 | 60 }))}
                    className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-teal-500"
                  >
                    <option value={24}>24 fps (Sinematik)</option>
                    <option value={30}>30 fps (Standar)</option>
                    <option value={60}>60 fps (Halus)</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Kualitas Bitrate</span>
                  <select
                    value={options.quality}
                    onChange={(e) => setOptions((o) => ({ ...o, quality: e.target.value as 'standard' | 'high' }))}
                    className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-teal-500"
                  >
                    <option value="standard">Standar (4 Mbps)</option>
                    <option value="high">Tinggi (8 Mbps)</option>
                  </select>
                </label>

                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-slate-300">Format File</span>
                  <select
                    value={options.format}
                    onChange={(e) => setOptions((o) => ({ ...o, format: e.target.value as ExportOptions['format'] }))}
                    className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-3 py-2 outline-none focus:border-teal-500"
                  >
                    <option value="auto">Otomatis ({detectedFormat.ext.toUpperCase()})</option>
                    <option value="webm">WebM (VP9/VP8)</option>
                    <option value="mp4">MP4 (jika didukung browser)</option>
                  </select>
                </label>
              </div>

              <div className="flex items-center justify-between text-xs text-slate-400 pt-2 border-t border-[#1E2430] font-mono-tabular">
                <span>Output: {outW} × {outH} · {options.fps} fps · {detectedFormat.ext.toUpperCase()}</span>
                <span>{captionCount} subtitle</span>
              </div>

              {error && (
                <div className="rounded-md bg-rose-500/10 border border-rose-500/30 px-3 py-2 text-xs text-rose-300">
                  {error}
                </div>
              )}

              <div className="flex items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleExportSrt}
                  disabled={captionCount === 0}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-md border border-[#2B3242] text-xs font-medium text-slate-300 hover:bg-[#1A1E28] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                >
                  <FileText className="w-3.5 h-3.5" />
                  <span>Unduh .SRT</span>
                </button>

                <button
                  type="button"
                  onClick={handleStartExport}
                  disabled={clips.length === 0}
                  className="flex items-center gap-2 px-5 py-2 rounded-md bg-teal-500 hover:bg-teal-400 disabled:opacity-40 text-[#0B0D11] text-xs font-bold transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Mulai Export</span>
                </button>
              </div>
            </>
          )}

          {exporting && (
            <div className="space-y-4">
              <div className="rounded-lg overflow-hidden bg-black flex items-center justify-center border border-[#252C3B] max-h-56">
                <canvas
                  ref={previewRef}
                  width={384}
                  height={Math.round(384 / aspect)}
                  className="max-h-56 w-auto h-auto"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="flex items-center gap-2 text-slate-200 font-medium">
                    <Loader2 className="w-3.5 h-3.5 animate-spin text-teal-400" />
                    Merender video secara real-time...
                  </span>
                  <span className="font-mono-tabular text-teal-400">{Math.round(progress)}%</span>
                </div>
                <div className="h-2 rounded-full bg-[#1F2533] overflow-hidden">
                  <div
                    className="h-full bg-teal-500 transition-[width] duration-150"
                    style={{ width: `${Math.min(100, progress)}%` }}
                  />
                </div>
                <p className="text-[11px] text-slate-500 font-mono-tabular">
                  {formatTimecode(elapsed)} / {formatTimecode(totalDuration)} · Biarkan tab ini aktif hingga selesai.
                </p>
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="px-4 py-1.5 rounded-md border border-[#2D3546] text-xs text-slate-300 hover:bg-[#1E2430] cursor-pointer"
                >
                  Batalkan
                </button>
              </div>
            </div>
          )}

          {doneResult && (
            <div className="space-y-4 text-center py-2">
              <CheckCircle2 className="w-10 h-10 text-teal-400 mx-auto" />
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Video siap diunduh</h3>
                <p className="text-xs text-slate-400 mt-1 font-mono-tabular">
                  Format {doneResult.ext.toUpperCase()} · Ukuran {formatBytes(doneResult.blob.size)}
                </p>
              </div>
              <div className="flex items-center justify-center gap-2.5 pt-1">
                <button
                  type="button"
                  onClick={handleDownloadVideo}
                  className="flex items-center gap-2 px-5 py-2 rounded-md bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-xs font-bold cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5 stroke-[2.5]" />
                  <span>Unduh Video</span>
                </button>
                <button
                  type="button"
                  onClick={() => setDoneResult(null)}
                  className="px-4 py-2 rounded-md border border-[#2B3242] text-xs text-slate-300 hover:bg-[#1A1E28] cursor-pointer"
                >
                  Export Ulang
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
