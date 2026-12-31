import { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Check,
  ChevronLeft,
  ChevronRight,
  Grid,
  Maximize2,
  Minimize2,
  Pause,
  Pipette,
  Play,
  Repeat,
  SkipBack,
  Volume2,
  VolumeX,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { ASPECT_RATIOS } from '../constants/presets';
import { MediaCacheEntry, renderCompositionFrame } from '../engine/canvasRenderer';
import { AspectRatioId, Clip, MediaAsset, ProjectSettings, StickerClip, TextClip } from '../types/editor';
import { clamp, downloadBlob, formatTimecode } from '../utils/format';

type PreviewQualityId = 'full' | 'high' | 'medium' | 'low';

const QUALITY_OPTIONS: {
  id: PreviewQualityId;
  short: string;
  label: string;
  desc: string;
  scale: number;
}[] = [
  { id: 'full', short: 'Full', label: 'Full quality', desc: 'Original video resolution', scale: 1 },
  { id: 'high', short: 'High', label: 'High quality', desc: 'Smooth playback, no impact on exported video', scale: 0.75 },
  { id: 'medium', short: 'Med', label: 'Medium quality', desc: 'Smoother playback, no impact on exported video', scale: 0.5 },
  { id: 'low', short: 'Low', label: 'Low quality', desc: 'Smoothest playback, no impact on exported video', scale: 0.35 },
];

const ZOOM_PRESETS: { label: string; value: number }[] = [
  { label: 'Fit', value: 1 },
  { label: '50%', value: 0.5 },
  { label: '75%', value: 0.75 },
  { label: '100%', value: 1 },
  { label: '125%', value: 1.25 },
  { label: '150%', value: 1.5 },
  { label: '200%', value: 2 },
];

function rgbToHex(r: number, g: number, b: number): string {
  return (
    '#' +
    [r, g, b]
      .map((n) => clamp(Math.round(n), 0, 255).toString(16).padStart(2, '0'))
      .join('')
      .toUpperCase()
  );
}

interface PreviewMonitorProps {
  settings: ProjectSettings;
  clips: Clip[];
  assets: Map<string, MediaAsset>;
  mediaCache: Map<string, MediaCacheEntry>;
  currentTime: number;
  totalDuration: number;
  isPlaying: boolean;
  loop: boolean;
  muted: boolean;
  selectedClipId: string | null;
  trackOrder?: string[];
  eyedropperActive?: boolean;
  onEyedropperPick?: (hex: string) => void;
  onEyedropperCancel?: () => void;
  onTogglePlay: () => void;
  onSeek: (time: number) => void;
  onToggleLoop: () => void;
  onToggleMute: () => void;
  onSelectClip: (id: string | null) => void;
  onUpdateClipPosition: (id: string, x: number, y: number) => void;
  onUpdateAspectRatio: (ratio: AspectRatioId, customSize?: { width: number; height: number }) => void;
  onNotify: (msg: string) => void;
}

export function PreviewMonitor({
  settings,
  clips,
  assets,
  mediaCache,
  currentTime,
  totalDuration,
  isPlaying,
  loop,
  muted,
  selectedClipId,
  trackOrder,
  eyedropperActive = false,
  onEyedropperPick,
  onEyedropperCancel,
  onTogglePlay,
  onSeek,
  onToggleLoop,
  onToggleMute,
  onSelectClip,
  onUpdateClipPosition,
  onUpdateAspectRatio,
  onNotify,
}: PreviewMonitorProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const stageRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const qualityMenuRef = useRef<HTMLDivElement | null>(null);
  const ratioMenuRef = useRef<HTMLDivElement | null>(null);
  const zoomMenuRef = useRef<HTMLDivElement | null>(null);

  const [showSafeGuides, setShowSafeGuides] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [hoverColor, setHoverColor] = useState<string | null>(null);
  const [quality, setQuality] = useState<PreviewQualityId>('high');
  const [zoom, setZoom] = useState<number>(1);
  const [openMenu, setOpenMenu] = useState<'quality' | 'ratio' | 'zoom' | null>(null);
  const [customMode, setCustomMode] = useState(false);
  const [customW, setCustomW] = useState(String(settings.width));
  const [customH, setCustomH] = useState(String(settings.height));

  const sampleCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{
    clipId: string;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
  } | null>(null);

  const activeQuality = QUALITY_OPTIONS.find((q) => q.id === quality) || QUALITY_OPTIONS[1];

  useEffect(() => {
    const onOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (qualityMenuRef.current?.contains(target)) return;
      if (ratioMenuRef.current?.contains(target)) return;
      if (zoomMenuRef.current?.contains(target)) return;
      setOpenMenu(null);
      setCustomMode(false);
    };
    window.addEventListener('pointerdown', onOutside);
    return () => window.removeEventListener('pointerdown', onOutside);
  }, []);

  // Sync custom W/H inputs when settings change externally
  useEffect(() => {
    setCustomW(String(settings.width));
    setCustomH(String(settings.height));
  }, [settings.width, settings.height]);

  // Render current composition frame using selected preview quality scale (Export always uses full resolution)
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const targetW = Math.max(240, Math.round((settings.width * activeQuality.scale) / 2) * 2);
    const targetH = Math.max(136, Math.round((settings.height * activeQuality.scale) / 2) * 2);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    renderCompositionFrame({
      ctx,
      width: targetW,
      height: targetH,
      time: currentTime,
      backgroundColor: settings.backgroundColor,
      clips,
      assets,
      mediaCache,
      isPlaying,
      selectedClipId,
      showSafeGuides,
      trackOrder,
    });
  }, [settings, clips, assets, mediaCache, currentTime, isPlaying, selectedClipId, showSafeGuides, trackOrder, activeQuality.scale]);

  // Reset hover swatch when exiting eyedropper mode
  useEffect(() => {
    if (!eyedropperActive) {
      setHoverColor(null);
      return;
    }
    const onEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEyedropperCancel?.();
    };
    window.addEventListener('keydown', onEsc);
    return () => window.removeEventListener('keydown', onEsc);
  }, [eyedropperActive, onEyedropperCancel]);

  const sampleRawPixelHex = (clientX: number, clientY: number): string | null => {
    const canvas = canvasRef.current;
    if (!canvas) return null;
    const rect = canvas.getBoundingClientRect();
    const nx = clamp((clientX - rect.left) / rect.width, 0, 0.999);
    const ny = clamp((clientY - rect.top) / rect.height, 0, 0.999);

    if (!sampleCanvasRef.current) {
      sampleCanvasRef.current = document.createElement('canvas');
    }
    const sc = sampleCanvasRef.current;
    const sw = 256;
    const sh = Math.max(144, Math.round((sw * settings.height) / Math.max(1, settings.width)));
    if (sc.width !== sw || sc.height !== sh) {
      sc.width = sw;
      sc.height = sh;
    }
    const sctx = sc.getContext('2d', { willReadFrequently: true });
    if (!sctx) return null;

    const rawClips = clips.map((c) =>
      c.track === 'video' ? { ...c, chromaKey: { ...c.chromaKey, enabled: false } } : c
    );
    renderCompositionFrame({
      ctx: sctx,
      width: sw,
      height: sh,
      time: currentTime,
      backgroundColor: settings.backgroundColor,
      clips: rawClips,
      assets,
      mediaCache,
      isPlaying: false,
      selectedClipId: null,
      showSafeGuides: false,
      trackOrder,
    });

    const sx = Math.floor(nx * sw);
    const sy = Math.floor(ny * sh);
    const px = sctx.getImageData(sx, sy, 1, 1).data;
    return rgbToHex(px[0], px[1], px[2]);
  };

  const handleCanvasPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (eyedropperActive) {
      e.preventDefault();
      e.stopPropagation();
      const hex = sampleRawPixelHex(e.clientX, e.clientY);
      if (hex) onEyedropperPick?.(hex);
      return;
    }

    const rect = canvas.getBoundingClientRect();
    const px = ((e.clientX - rect.left) / rect.width) * 100;
    const py = ((e.clientY - rect.top) / rect.height) * 100;

    const candidates = clips
      .filter((c): c is TextClip | StickerClip => {
        if (c.track !== 'text' && c.track !== 'sticker') return false;
        return currentTime >= c.start && currentTime < c.start + c.duration;
      })
      .reverse();

    let hit: (TextClip | StickerClip) | undefined;
    let bestDist = 18;
    for (const c of candidates) {
      const dist = Math.hypot(px - c.x, py - c.y);
      if (dist < bestDist) {
        bestDist = dist;
        hit = c;
      }
    }

    if (hit) {
      onSelectClip(hit.id);
      dragStateRef.current = {
        clipId: hit.id,
        startClientX: e.clientX,
        startClientY: e.clientY,
        origX: hit.x,
        origY: hit.y,
      };
      (e.target as HTMLElement).setPointerCapture(e.pointerId);
    }
  };

  const handleCanvasPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (eyedropperActive) {
      const hex = sampleRawPixelHex(e.clientX, e.clientY);
      if (hex) setHoverColor(hex);
      return;
    }
    const ds = dragStateRef.current;
    const canvas = canvasRef.current;
    if (!ds || !canvas) return;
    const rect = canvas.getBoundingClientRect();
    const dxPct = ((e.clientX - ds.startClientX) / rect.width) * 100;
    const dyPct = ((e.clientY - ds.startClientY) / rect.height) * 100;
    onUpdateClipPosition(ds.clipId, clamp(ds.origX + dxPct, 5, 95), clamp(ds.origY + dyPct, 5, 95));
  };

  const handleCanvasPointerUp = () => {
    dragStateRef.current = null;
  };

  const handleStageWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const delta = e.deltaY < 0 ? 0.1 : -0.1;
    setZoom((z) => clamp(Math.round((z + delta) * 100) / 100, 0.25, 3));
  };

  const handleSnapshot = () => {
    const snap = document.createElement('canvas');
    snap.width = settings.width;
    snap.height = settings.height;
    const sctx = snap.getContext('2d');
    if (!sctx) return;
    renderCompositionFrame({
      ctx: sctx,
      width: snap.width,
      height: snap.height,
      time: currentTime,
      backgroundColor: settings.backgroundColor,
      clips,
      assets,
      mediaCache,
      isPlaying: false,
      selectedClipId: null,
      showSafeGuides: false,
      trackOrder,
    });
    snap.toBlob((blob) => {
      if (blob) {
        downloadBlob(blob, `${settings.title.replace(/\s+/g, '_')}_frame.png`);
        onNotify('Frame PNG berhasil diunduh.');
      }
    }, 'image/png');
  };

  const handleFullscreen = () => {
    const el = containerRef.current;
    if (!el) return;
    if (!document.fullscreenElement) {
      el.requestFullscreen?.().then(() => setIsFullscreen(true)).catch(() => {});
    } else {
      document.exitFullscreen?.().then(() => setIsFullscreen(false)).catch(() => {});
    }
  };

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  const stepFrame = (dir: number) => {
    const step = 1 / settings.fps;
    onSeek(clamp(currentTime + dir * step, 0, totalDuration));
  };

  const landscapeRatios = ASPECT_RATIOS.filter((r) => r.group === 'landscape');
  const portraitRatios = ASPECT_RATIOS.filter((r) => r.group === 'portrait');

  const renderRatioIcon = (w: number, h: number) => {
    const ratio = w / h;
    if (Math.abs(ratio - 1) < 0.08) {
      return <span className="inline-block w-3 h-3 rounded-[1px] border border-current opacity-75" />;
    }
    if (ratio > 1) {
      const rw = Math.min(16, Math.round(9 * ratio));
      return <span className="inline-block h-[9px] rounded-[1px] border border-current opacity-75" style={{ width: rw }} />;
    }
    const rh = Math.min(14, Math.round(9 / ratio));
    return <span className="inline-block w-[9px] rounded-[1px] border border-current opacity-75" style={{ height: rh }} />;
  };

  const handleApplyCustomRatio = () => {
    const w = clamp(Math.round(Number(customW) || settings.width), 240, 3840);
    const h = clamp(Math.round(Number(customH) || settings.height), 240, 3840);
    onUpdateAspectRatio('custom', { width: w, height: h });
    setCustomMode(false);
    setOpenMenu(null);
  };

  return (
    <section
      ref={containerRef}
      className="flex-1 min-w-0 min-h-0 flex flex-col bg-[#0B0D11] relative select-none"
    >
      {/* Eyedropper active instruction bar */}
      {eyedropperActive && (
        <div className="absolute top-3 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-[#141822]/95 border border-teal-500/70 shadow-xl text-xs">
          <Pipette className="w-3.5 h-3.5 text-teal-400 shrink-0" />
          <span className="text-slate-100 whitespace-nowrap">Klik warna layar di video</span>
          {hoverColor && (
            <span className="flex items-center gap-1.5 font-mono-tabular text-[11px] text-slate-300">
              <span
                className="w-3.5 h-3.5 rounded-sm border border-white/25 inline-block"
                style={{ backgroundColor: hoverColor }}
              />
              {hoverColor}
            </span>
          )}
          <button
            type="button"
            onClick={() => onEyedropperCancel?.()}
            title="Batal (Esc)"
            className="p-0.5 rounded text-slate-400 hover:text-white cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Monitor Canvas Stage (supports Zoom & Ctrl+Scroll) */}
      <div
        ref={stageRef}
        onWheel={handleStageWheel}
        className={`flex-1 min-h-0 flex items-center justify-center p-4 md:p-5 ${
          zoom > 1 ? 'overflow-auto' : 'overflow-hidden'
        }`}
      >
        <div
          className={`relative flex items-center justify-center rounded-md overflow-hidden shadow-2xl transition-transform duration-100 origin-center ${
            eyedropperActive ? 'ring-2 ring-teal-400' : 'ring-1 ring-white/10'
          }`}
          style={{
            aspectRatio: `${settings.width} / ${settings.height}`,
            maxWidth: zoom <= 1 ? `${zoom * 100}%` : undefined,
            maxHeight: zoom <= 1 ? `${zoom * 100}%` : undefined,
            width: zoom > 1 ? `${zoom * 82}%` : undefined,
            flexShrink: 0,
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handleCanvasPointerDown}
            onPointerMove={handleCanvasPointerMove}
            onPointerUp={handleCanvasPointerUp}
            onPointerCancel={handleCanvasPointerUp}
            onPointerLeave={() => eyedropperActive && setHoverColor(null)}
            className={`w-full h-full block touch-none ${
              eyedropperActive ? 'cursor-crosshair' : 'cursor-move'
            }`}
          />
          {clips.length === 0 && (
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center p-6 pointer-events-none">
              <p className="text-sm font-medium text-slate-300">Kanvas masih kosong</p>
              <p className="text-xs text-slate-500 mt-1">
                Unggah video atau pilih klip contoh dari panel kiri untuk mulai mengedit.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Player Transport Bar (Screenshot 2 & 3: Timecode | Play Controls | Quality, Zoom, Ratio, Grid, Camera, Fullscreen) */}
      <div className="h-12 shrink-0 border-t border-[#222733] bg-[#10131A] px-3 flex items-center justify-between gap-2">
        {/* Timecode + safe grid */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center gap-1 text-[11px] font-mono-tabular whitespace-nowrap">
            <span className="text-teal-400 font-semibold">{formatTimecode(currentTime)}</span>
            <span className="text-slate-600">/</span>
            <span className="text-slate-400">{formatTimecode(totalDuration)}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowSafeGuides((v) => !v)}
            title="Panduan grid & area aman"
            className={`p-1 rounded transition-colors cursor-pointer hidden sm:flex ${
              showSafeGuides ? 'text-teal-400 bg-teal-500/15' : 'text-slate-500 hover:text-slate-200 hover:bg-[#1A1E28]'
            }`}
          >
            <Grid className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Center playback controls */}
        <div className="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            onClick={() => onSeek(0)}
            title="Ke awal (Home)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1A1E28] transition-colors cursor-pointer"
          >
            <SkipBack className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => stepFrame(-1)}
            title="Mundur 1 frame (←)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1A1E28] transition-colors cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onTogglePlay}
            title="Putar / Jeda (Space)"
            className="mx-1 w-8 h-8 rounded-full bg-teal-500 hover:bg-teal-400 text-[#0B0D11] flex items-center justify-center transition-colors cursor-pointer"
          >
            {isPlaying ? <Pause className="w-3.5 h-3.5 fill-current" /> : <Play className="w-3.5 h-3.5 fill-current ml-0.5" />}
          </button>
          <button
            type="button"
            onClick={() => stepFrame(1)}
            title="Maju 1 frame (→)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1A1E28] transition-colors cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={onToggleLoop}
            title="Ulang otomatis"
            className={`p-1.5 rounded-md transition-colors cursor-pointer hidden md:flex ${
              loop ? 'text-teal-400 bg-teal-500/10' : 'text-slate-400 hover:bg-[#1A1E28] hover:text-slate-200'
            }`}
          >
            <Repeat className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onToggleMute}
            title={muted ? 'Aktifkan suara' : 'Bisukan suara'}
            className={`p-1.5 rounded-md transition-colors cursor-pointer hidden md:flex ${
              muted ? 'text-amber-400 bg-amber-500/10' : 'text-slate-400 hover:bg-[#1A1E28] hover:text-slate-200'
            }`}
          >
            {muted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
          </button>
        </div>

        {/* Right monitor utilities: Quality | Zoom | Ratio | Snapshot | Fullscreen (matching Screenshots 2 & 3) */}
        <div className="flex items-center gap-1.5 shrink-0">
          {/* Quality Dropdown (Screenshot 3) */}
          <div className="relative" ref={qualityMenuRef}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'quality' ? null : 'quality')}
              title="Kualitas preview playback (tidak memengaruhi hasil ekspor)"
              className={`px-2 py-0.5 rounded-[4px] border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                openMenu === 'quality'
                  ? 'border-teal-400 text-teal-300 bg-teal-500/10'
                  : 'border-[#3A4152] text-slate-200 hover:border-slate-400 bg-[#171B24]'
              }`}
            >
              {activeQuality.short}
            </button>

            {openMenu === 'quality' && (
              <div className="absolute bottom-full right-0 mb-2 w-[264px] rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 z-50">
                {QUALITY_OPTIONS.map((opt) => {
                  const selected = quality === opt.id;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        setQuality(opt.id);
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-2 flex items-start gap-2.5 text-left hover:bg-[#31353E] transition-colors cursor-pointer"
                    >
                      <span className="w-4 pt-0.5 shrink-0 flex items-center justify-center">
                        {selected && <Check className="w-3.5 h-3.5 text-teal-400" />}
                      </span>
                      <div className="min-w-0">
                        <p className={`text-xs font-medium leading-tight ${selected ? 'text-white' : 'text-slate-200'}`}>
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-slate-400 mt-0.5 leading-snug">{opt.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Zoom Dropdown */}
          <div className="relative" ref={zoomMenuRef}>
            <button
              type="button"
              onClick={() => setOpenMenu(openMenu === 'zoom' ? null : 'zoom')}
              title="Zoom tampilan video (Ctrl + Scroll)"
              className={`px-2 py-0.5 rounded-[4px] border text-[11px] font-mono-tabular font-medium transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1 ${
                openMenu === 'zoom' || zoom !== 1
                  ? 'border-teal-400 text-teal-300 bg-teal-500/10'
                  : 'border-[#3A4152] text-slate-200 hover:border-slate-400 bg-[#171B24]'
              }`}
            >
              <ZoomIn className="w-3 h-3" />
              <span>{Math.round(zoom * 100)}%</span>
            </button>

            {openMenu === 'zoom' && (
              <div className="absolute bottom-full right-0 mb-2 w-36 rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 z-50 text-xs text-slate-200">
                <div className="px-2 pb-1.5 mb-1 border-b border-[#343A47] flex items-center justify-between gap-1">
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clamp(Math.round((z - 0.15) * 100) / 100, 0.25, 3))}
                    className="p-1 rounded hover:bg-[#323640] cursor-pointer"
                    title="Perkecil"
                  >
                    <ZoomOut className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-mono-tabular text-[11px] text-teal-300">{Math.round(zoom * 100)}%</span>
                  <button
                    type="button"
                    onClick={() => setZoom((z) => clamp(Math.round((z + 0.15) * 100) / 100, 0.25, 3))}
                    className="p-1 rounded hover:bg-[#323640] cursor-pointer"
                    title="Perbesar"
                  >
                    <ZoomIn className="w-3.5 h-3.5" />
                  </button>
                </div>
                {ZOOM_PRESETS.map((zp) => {
                  const active = zp.label !== 'Fit' && Math.abs(zoom - zp.value) < 0.01;
                  return (
                    <button
                      key={zp.label}
                      type="button"
                      onClick={() => {
                        setZoom(zp.value);
                        setOpenMenu(null);
                      }}
                      className="w-full px-3 py-1.5 flex items-center justify-between hover:bg-[#31353E] cursor-pointer text-left"
                    >
                      <span>{zp.label}</span>
                      {active && <Check className="w-3.5 h-3.5 text-teal-400" />}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Ratio Dropdown (Screenshot 2) */}
          <div className="relative" ref={ratioMenuRef}>
            <button
              type="button"
              onClick={() => {
                setOpenMenu(openMenu === 'ratio' ? null : 'ratio');
                setCustomMode(false);
              }}
              title="Ubah rasio aspek kanvas video"
              className={`px-2 py-0.5 rounded-[4px] border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap ${
                openMenu === 'ratio'
                  ? 'border-teal-400 text-teal-300 bg-teal-500/10'
                  : 'border-[#3A4152] text-slate-200 hover:border-slate-400 bg-[#171B24]'
              }`}
            >
              {settings.aspectRatio === 'original'
                ? 'Ratio'
                : settings.aspectRatio === 'custom'
                ? `${settings.width}×${settings.height}`
                : settings.aspectRatio}
            </button>

            {openMenu === 'ratio' && (
              <div className="absolute bottom-full right-0 mb-2 w-48 rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 z-50 text-xs text-slate-200 max-h-[380px] overflow-y-auto">
                <button
                  type="button"
                  onClick={() => {
                    onUpdateAspectRatio('original');
                    setOpenMenu(null);
                  }}
                  className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] cursor-pointer text-left"
                >
                  <span className="w-3.5 flex items-center justify-center shrink-0">
                    {settings.aspectRatio === 'original' && <Check className="w-3.5 h-3.5 text-teal-400" />}
                  </span>
                  <span>Original</span>
                </button>

                <button
                  type="button"
                  onClick={() => setCustomMode((v) => !v)}
                  className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] cursor-pointer text-left"
                >
                  <span className="w-3.5 flex items-center justify-center shrink-0">
                    {settings.aspectRatio === 'custom' && <Check className="w-3.5 h-3.5 text-teal-400" />}
                  </span>
                  <span>Custom</span>
                </button>

                {customMode && (
                  <div className="mx-2.5 my-1.5 p-2 rounded-md bg-[#1B1E24] border border-[#343A47] space-y-2">
                    <div className="grid grid-cols-2 gap-1.5">
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-slate-400">Lebar</span>
                        <input
                          type="number"
                          min={240}
                          max={3840}
                          value={customW}
                          onChange={(e) => setCustomW(e.target.value)}
                          className="w-full px-1.5 py-1 rounded bg-[#12151C] border border-[#2F3748] text-[11px] font-mono-tabular text-slate-100 outline-none focus:border-teal-400"
                        />
                      </label>
                      <label className="space-y-0.5">
                        <span className="text-[10px] text-slate-400">Tinggi</span>
                        <input
                          type="number"
                          min={240}
                          max={3840}
                          value={customH}
                          onChange={(e) => setCustomH(e.target.value)}
                          className="w-full px-1.5 py-1 rounded bg-[#12151C] border border-[#2F3748] text-[11px] font-mono-tabular text-slate-100 outline-none focus:border-teal-400"
                        />
                      </label>
                    </div>
                    <button
                      type="button"
                      onClick={handleApplyCustomRatio}
                      className="w-full py-1 rounded bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-[11px] font-bold cursor-pointer"
                    >
                      Terapkan
                    </button>
                  </div>
                )}

                <div className="my-1 border-t border-[#343A47]" />

                {landscapeRatios.map((r) => {
                  const selected = settings.aspectRatio === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        onUpdateAspectRatio(r.id);
                        setOpenMenu(null);
                      }}
                      className={`w-full px-3 py-1.5 flex items-center justify-between gap-2 hover:bg-[#31353E] cursor-pointer text-left ${
                        selected ? 'text-white bg-[#2E333C]' : 'text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-3.5 flex items-center justify-center shrink-0">
                          {selected && <Check className="w-3.5 h-3.5 text-teal-400" />}
                        </span>
                        <span>{r.label}</span>
                      </span>
                      <span className="flex items-center justify-center w-5 text-slate-400">
                        {renderRatioIcon(r.width, r.height)}
                      </span>
                    </button>
                  );
                })}

                <div className="my-1 border-t border-[#343A47]" />

                {portraitRatios.map((r) => {
                  const selected = settings.aspectRatio === r.id;
                  return (
                    <button
                      key={r.id}
                      type="button"
                      onClick={() => {
                        onUpdateAspectRatio(r.id);
                        setOpenMenu(null);
                      }}
                      className={`w-full px-3 py-1.5 flex items-center justify-between gap-2 hover:bg-[#31353E] cursor-pointer text-left ${
                        selected ? 'text-white bg-[#2E333C]' : 'text-slate-200'
                      }`}
                    >
                      <span className="flex items-center gap-2">
                        <span className="w-3.5 flex items-center justify-center shrink-0">
                          {selected && <Check className="w-3.5 h-3.5 text-teal-400" />}
                        </span>
                        <span>{r.label}</span>
                      </span>
                      <span className="flex items-center justify-center w-5 text-slate-400">
                        {renderRatioIcon(r.width, r.height)}
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={handleSnapshot}
            title="Unduh frame saat ini (PNG)"
            className="p-1.5 rounded-md text-slate-400 hover:bg-[#1A1E28] hover:text-slate-200 transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFullscreen}
            title="Layar penuh"
            className="p-1.5 rounded-md text-slate-400 hover:bg-[#1A1E28] hover:text-slate-200 transition-colors cursor-pointer"
          >
            {isFullscreen ? <Minimize2 className="w-3.5 h-3.5" /> : <Maximize2 className="w-3.5 h-3.5" />}
          </button>
        </div>
      </div>
    </section>
  );
}
