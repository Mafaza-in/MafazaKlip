import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  Check,
  ChevronRight,
  Copy,
  Crop,
  Eye,
  EyeOff,
  Flag,
  FlipHorizontal2,
  GripVertical,
  History,
  Lock,
  Magnet,
  Maximize2,
  MoreHorizontal,
  Music,
  Pause,
  PenSquare,
  Plus,
  Redo2,
  RotateCw,
  Scissors,
  Smile,
  Trash2,
  Type,
  Undo2,
  Unlock,
  Video,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import {
  AudioClip,
  Clip,
  MediaAsset,
  TimelineMarker,
  TimelineTrack,
  TrackHeightPreset,
  TrackState,
  TrackType,
  VideoClip,
  WaveformPercentPreset,
} from '../types/editor';
import { clamp, formatRulerTime, formatTimecode } from '../utils/format';
import { getDefaultTrackState } from '../utils/tracks';

export interface TimelineDropPayload {
  kind: 'asset' | 'sfx' | 'text' | 'sticker';
  id: string;
}

interface TimelineProps {
  clips: Clip[];
  tracks: TimelineTrack[];
  assets: Map<string, MediaAsset>;
  markers: TimelineMarker[];
  currentTime: number;
  totalDuration: number;
  selectedClipId: string | null;
  laneStates: Record<string, TrackState>;
  coverImageUrl?: string;
  customHeight?: number;
  onAddTrack: (
    type: TrackType,
    position?: 'top' | 'bottom' | { aboveId: string } | { belowId: string }
  ) => void;
  onRemoveTrack: (trackId: string) => void;
  onReorderTrack: (sourceTrackId: string, targetTrackId: string) => void;
  onMoveTrackStep: (trackId: string, delta: -1 | 1) => void;
  onUpdateLaneState: (trackId: string, patch: Partial<TrackState>) => void;
  onOpenCover: () => void;
  onSelectClip: (id: string | null) => void;
  onSeek: (time: number) => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onSplitAtPlayhead: () => void;
  onDeleteLeft: () => void;
  onDeleteRight: () => void;
  onFreezeFrame: () => void;
  onToggleReverse: () => void;
  onToggleMirror: () => void;
  onRotate90: () => void;
  onResetCropTransform: () => void;
  onDuplicateSelected: () => void;
  onDeleteSelected: () => void;
  onExtractAudio: () => void;
  onAddMarker: () => void;
  onRemoveMarker: (id: string) => void;
  onMoveClip: (
    id: string,
    newStart: number,
    targetTrackId?: string,
    spawnPosition?: 'top' | 'bottom'
  ) => void;
  onTrimClip: (id: string, newStart: number, newDuration: number, newMediaStart: number) => void;
  onUpdateClipVolume: (id: string, volume: number) => void;
  onDropItem: (
    payload: TimelineDropPayload,
    time: number,
    targetTrackId?: string,
    spawnPosition?: 'top' | 'bottom'
  ) => void;
  onCommitHistory: () => void;
}

const TRACK_META: Record<
  TrackType,
  { label: string; icon: typeof Video; hasVisual: boolean; hasAudio: boolean; accent: string }
> = {
  text: { label: 'Teks', icon: Type, hasVisual: true, hasAudio: false, accent: 'text-amber-400' },
  sticker: { label: 'Stiker', icon: Smile, hasVisual: true, hasAudio: false, accent: 'text-violet-400' },
  video: { label: 'Video', icon: Video, hasVisual: true, hasAudio: true, accent: 'text-teal-400' },
  audio: { label: 'Audio', icon: Music, hasVisual: false, hasAudio: true, accent: 'text-cyan-400' },
};

const TRACK_HEIGHT_PX: Record<TrackType, Record<TrackHeightPreset, number>> = {
  text: { short: 28, default: 36, tall: 52 },
  sticker: { short: 28, default: 34, tall: 48 },
  video: { short: 42, default: 56, tall: 86 },
  audio: { short: 36, default: 50, tall: 82 },
};

const HEIGHT_OPTIONS: { id: TrackHeightPreset; label: string }[] = [
  { id: 'short', label: 'Short' },
  { id: 'default', label: 'Default' },
  { id: 'tall', label: 'Tall' },
];

const WAVEFORM_PCT_OPTIONS: WaveformPercentPreset[] = [30, 60, 100];

const HEADER_W = 148;
const COVER_W = 46;

function volumeToDbLabel(vol: number): string {
  if (vol <= 0.005) return '-∞ dB';
  const db = 20 * Math.log10(vol);
  return `${db >= 0 ? '+' : ''}${db.toFixed(1)} dB`;
}

function volumeToLineBottomPct(vol: number): number {
  return clamp((vol / 2) * 84 + 6, 6, 90);
}

function microHash(n: number): number {
  const x = Math.sin(n * 127.1 + 311.7) * 43758.5453;
  return x - Math.floor(x);
}

function sampleWaveform(waveform: number[], tNorm: number, seed: number): number {
  const len = waveform.length;
  if (len === 0) return 0;
  const pos = clamp(tNorm, 0, 1) * (len - 1);
  const idx = Math.floor(pos);
  const frac = pos - idx;
  const a = waveform[idx] ?? 0;
  const b = waveform[Math.min(len - 1, idx + 1)] ?? a;
  const base = a + (b - a) * frac;
  const detail = 0.8 + microHash(seed * 0.73 + pos * 19.3) * 0.36;
  return clamp(base * detail, 0.04, 1);
}

interface WaveformCanvasProps {
  waveform: number[];
  width: number;
  height: number;
  mediaStart: number;
  clipDuration: number;
  assetDuration: number;
  speed: number;
  volume: number;
  muted: boolean;
  isOverlay?: boolean;
  seedOffset: number;
}

function WaveformCanvas({
  waveform,
  width,
  height,
  mediaStart,
  clipDuration,
  assetDuration,
  speed,
  volume,
  muted,
  isOverlay = false,
  seedOffset,
}: WaveformCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const drawW = Math.max(1, Math.min(4096, Math.round(width)));
    const drawH = Math.max(1, Math.round(height));
    const dpr = Math.min(2, window.devicePixelRatio || 1);

    if (canvas.width !== drawW * dpr || canvas.height !== drawH * dpr) {
      canvas.width = drawW * dpr;
      canvas.height = drawH * dpr;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, drawW, drawH);
    if (waveform.length === 0) return;

    const barW = 2;
    const gap = 1;
    const step = barW + gap;
    const totalBars = Math.max(1, Math.floor(drawW / step));
    const safeAssetDur = Math.max(0.05, assetDuration);
    const effectiveDur = clipDuration * (speed || 1);
    const volScale = muted ? 0.08 : volume;

    const barColor = muted
      ? 'rgba(100, 116, 139, 0.45)'
      : isOverlay
      ? 'rgba(34, 178, 232, 0.85)'
      : '#1EA0DC';
    const peakColor = muted ? 'rgba(148, 163, 184, 0.5)' : '#F97316';
    const peakHotColor = '#EF4444';

    for (let i = 0; i < totalBars; i++) {
      const barFrac = totalBars > 1 ? i / (totalBars - 1) : 0;
      const sourceTime = mediaStart + barFrac * effectiveDur;
      const norm = (sourceTime % safeAssetDur) / safeAssetDur;
      const rawAmp = sampleWaveform(waveform, norm, seedOffset + i);

      const scaled = rawAmp * volScale * 0.9;
      const barH = Math.max(muted ? 1 : 2, Math.min(drawH - 1, scaled * (drawH * 0.94)));
      const x = i * step;
      const y = drawH - barH;

      ctx.fillStyle = barColor;
      ctx.fillRect(x, y, barW, barH);

      if (!muted && scaled >= 0.82) {
        const capH = Math.min(barH, scaled >= 1.0 ? 3 : 2);
        ctx.fillStyle = scaled >= 1.0 ? peakHotColor : peakColor;
        ctx.fillRect(x, y, barW, capH);
      }
    }
  }, [waveform, width, height, mediaStart, clipDuration, assetDuration, speed, volume, muted, isOverlay, seedOffset]);

  return (
    <canvas
      ref={canvasRef}
      style={{ width, height }}
      className="block pointer-events-none"
    />
  );
}

export function Timeline({
  clips,
  tracks,
  assets,
  markers,
  currentTime,
  totalDuration,
  selectedClipId,
  laneStates,
  coverImageUrl,
  customHeight,
  onAddTrack,
  onRemoveTrack,
  onReorderTrack,
  onMoveTrackStep,
  onUpdateLaneState,
  onOpenCover,
  onSelectClip,
  onSeek,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onSplitAtPlayhead,
  onDeleteLeft,
  onDeleteRight,
  onFreezeFrame,
  onToggleReverse,
  onToggleMirror,
  onRotate90,
  onResetCropTransform,
  onDuplicateSelected,
  onDeleteSelected,
  onExtractAudio,
  onAddMarker,
  onRemoveMarker,
  onMoveClip,
  onTrimClip,
  onUpdateClipVolume,
  onDropItem,
  onCommitHistory,
}: TimelineProps) {
  const [pxPerSec, setPxPerSec] = useState(100);
  const [snapEnabled, setSnapEnabled] = useState(true);
  const [menuTrack, setMenuTrack] = useState<TimelineTrack | null>(null);
  const [menuPos, setMenuPos] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [activeSubmenu, setActiveSubmenu] = useState<'height' | 'waveform' | null>(null);
  const [volumeDrag, setVolumeDrag] = useState<{ clipId: string; volume: number } | null>(null);
  const [addLayerOpen, setAddLayerOpen] = useState(false);
  const [clipToolsOpen, setClipToolsOpen] = useState(false);

  // Track header drag-to-reorder state
  const [draggingTrackId, setDraggingTrackId] = useState<string | null>(null);
  const [dropTargetTrackId, setDropTargetTrackId] = useState<string | null>(null);

  // Visual drop hint when dragging a clip above top / below bottom
  const [clipSpawnHint, setClipSpawnHint] = useState<'top' | 'bottom' | null>(null);
  const [clipHoverTrackId, setClipHoverTrackId] = useState<string | null>(null);

  // External drag-from-panel highlight state
  const [extHoverZone, setExtHoverZone] = useState<string | null>(null);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const addLayerRef = useRef<HTMLDivElement | null>(null);
  const clipToolsRef = useRef<HTMLDivElement | null>(null);
  const trackRowRefs = useRef<Map<string, HTMLDivElement>>(new Map());

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuTrack(null);
        setActiveSubmenu(null);
      }
      if (addLayerRef.current && !addLayerRef.current.contains(e.target as Node)) {
        setAddLayerOpen(false);
      }
      if (clipToolsRef.current && !clipToolsRef.current.contains(e.target as Node)) {
        setClipToolsOpen(false);
      }
    };
    window.addEventListener('pointerdown', handleOutside);
    return () => window.removeEventListener('pointerdown', handleOutside);
  }, []);

  const getTrackState = (trk: TimelineTrack): TrackState =>
    laneStates[trk.id] || getDefaultTrackState(trk.type);

  const trackLabelMap = useMemo(() => {
    const counts: Record<TrackType, number> = { text: 0, sticker: 0, video: 0, audio: 0 };
    const map = new Map<string, string>();
    // Label visual tracks from bottom-to-top so main/first is base and overlays number 2, 3, ...
    const visuals = [...tracks].filter((t) => t.type !== 'audio').reverse();
    for (const t of visuals) {
      counts[t.type] += 1;
      const base = TRACK_META[t.type].label;
      map.set(t.id, t.isMain ? `${base} Utama` : counts[t.type] === 1 ? base : `${base} ${counts[t.type]}`);
    }
    const audios = tracks.filter((t) => t.type === 'audio');
    for (const t of audios) {
      counts.audio += 1;
      map.set(t.id, counts.audio === 1 ? 'Audio' : `Audio ${counts.audio}`);
    }
    return map;
  }, [tracks]);

  const firstAudioIndex = useMemo(() => tracks.findIndex((t) => t.type === 'audio'), [tracks]);

  const selectedClip = useMemo(() => clips.find((c) => c.id === selectedClipId) || null, [clips, selectedClipId]);
  const canExtractAudio = useMemo(() => {
    if (!selectedClip || selectedClip.track !== 'video') return false;
    const asset = assets.get(selectedClip.assetId);
    return asset?.kind === 'video';
  }, [selectedClip, assets]);

  const totalTracksHeight = useMemo(
    () => tracks.reduce((sum, t) => sum + TRACK_HEIGHT_PX[t.type][getTrackState(t).height], 0),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [tracks, laneStates]
  );

  const autoHeight = clamp(40 + 28 + totalTracksHeight + 36, 240, 420);
  const timelineHeight = customHeight !== undefined ? clamp(customHeight, 150, 620) : autoHeight;
  const timelineSpan = Math.max(totalDuration + 8, 22);
  const contentWidth = Math.ceil(timelineSpan * pxPerSec) + COVER_W;

  const majorStep = pxPerSec >= 180 ? 0.5 : pxPerSec >= 100 ? 1 : pxPerSec >= 55 ? 2 : pxPerSec >= 28 ? 5 : 10;
  const ticks = useMemo(() => {
    const arr: number[] = [];
    for (let t = 0; t <= timelineSpan + 0.001; t += majorStep) {
      arr.push(Number(t.toFixed(2)));
    }
    return arr;
  }, [timelineSpan, majorStep]);

  const snapPoints = useMemo(() => {
    const pts = [0, currentTime];
    for (const c of clips) pts.push(c.start, c.start + c.duration);
    for (const m of markers) pts.push(m.time);
    return pts;
  }, [clips, currentTime, markers]);

  const applySnap = (rawTime: number, excludeClipId?: string): number => {
    if (!snapEnabled) return Math.max(0, rawTime);
    const threshold = 8 / pxPerSec;
    let best = rawTime;
    let bestDist = threshold;
    for (const pt of snapPoints) {
      if (excludeClipId) {
        const excluded = clips.find((c) => c.id === excludeClipId);
        if (excluded && (Math.abs(pt - excluded.start) < 0.001 || Math.abs(pt - (excluded.start + excluded.duration)) < 0.001)) {
          continue;
        }
      }
      const d = Math.abs(rawTime - pt);
      if (d < bestDist) {
        bestDist = d;
        best = pt;
      }
    }
    return Math.max(0, best);
  };

  const timeFromClientX = (clientX: number): number => {
    const el = scrollRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left + el.scrollLeft - COVER_W;
    return clamp(x / pxPerSec, 0, timelineSpan);
  };

  const handleRulerPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault();
    const target = e.currentTarget;
    target.setPointerCapture(e.pointerId);
    onSeek(timeFromClientX(e.clientX));
    const onMove = (ev: PointerEvent) => onSeek(timeFromClientX(ev.clientX));
    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('pointercancel', onUp);
    };
    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
  };

  const findTrackAtClientY = (
    clientY: number,
    clipType: TrackType
  ): { trackId?: string; spawn?: 'top' | 'bottom' } => {
    const sameTypeTracks = tracks.filter((t) => t.type === clipType);
    if (tracks.length === 0) return { spawn: clipType === 'audio' ? 'bottom' : 'top' };

    const visualRows = tracks.filter((t) => t.type !== 'audio');
    const audioRows = tracks.filter((t) => t.type === 'audio');

    if (clipType !== 'audio' && visualRows.length > 0) {
      const topEl = trackRowRefs.current.get(visualRows[0].id);
      if (topEl && clientY < topEl.getBoundingClientRect().top - 4) {
        return { spawn: 'top' };
      }
    }
    if (clipType === 'audio' && audioRows.length > 0) {
      const botEl = trackRowRefs.current.get(audioRows[audioRows.length - 1].id);
      if (botEl && clientY > botEl.getBoundingClientRect().bottom + 4) {
        return { spawn: 'bottom' };
      }
    }

    for (const trk of sameTypeTracks) {
      const el = trackRowRefs.current.get(trk.id);
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (clientY >= rect.top && clientY <= rect.bottom) {
        return { trackId: trk.id };
      }
    }
    return {};
  };

  const startClipDrag = (
    e: React.PointerEvent,
    clip: Clip,
    trk: TimelineTrack,
    mode: 'move' | 'trim-left' | 'trim-right'
  ) => {
    e.stopPropagation();
    e.preventDefault();
    onSelectClip(clip.id);
    if (getTrackState(trk).locked) return;

    const startX = e.clientX;
    const origStart = clip.start;
    const origDur = clip.duration;
    const origMediaStart = clip.mediaStart;
    const asset = clip.track === 'video' || clip.track === 'audio' ? assets.get(clip.assetId) : undefined;
    const maxSourceDur = asset && asset.kind !== 'image' ? asset.duration : 9999;

    let didMove = false;
    let pendingSpawn: 'top' | 'bottom' | undefined;
    let lastTargetTrackId: string | undefined = clip.trackId || trk.id;
    let latestStart = origStart;

    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);

    const onMove = (ev: PointerEvent) => {
      const dx = ev.clientX - startX;
      if (Math.abs(dx) > 2) didMove = true;
      const dt = dx / pxPerSec;

      if (mode === 'move') {
        latestStart = Math.max(0, applySnap(origStart + dt, clip.id));
        const hit = findTrackAtClientY(ev.clientY, clip.track);

        if (hit.spawn) {
          pendingSpawn = hit.spawn;
          setClipSpawnHint(hit.spawn);
          setClipHoverTrackId(null);
          onMoveClip(clip.id, latestStart, lastTargetTrackId);
        } else {
          pendingSpawn = undefined;
          setClipSpawnHint(null);
          if (hit.trackId) {
            if (hit.trackId !== lastTargetTrackId) didMove = true;
            lastTargetTrackId = hit.trackId;
            setClipHoverTrackId(hit.trackId !== trk.id ? hit.trackId : null);
          } else {
            setClipHoverTrackId(null);
          }
          onMoveClip(clip.id, latestStart, lastTargetTrackId);
        }
      } else if (mode === 'trim-left') {
        const maxShift = origDur - 0.25;
        const rawDelta = clamp(dt, -origStart, maxShift);
        const snappedStart = applySnap(origStart + rawDelta, clip.id);
        const actualDelta = clamp(snappedStart - origStart, -origMediaStart, maxShift);
        const nextStart = Math.max(0, origStart + actualDelta);
        const nextDur = Math.max(0.25, origDur - (nextStart - origStart));
        const nextMediaStart = Math.max(0, origMediaStart + (nextStart - origStart));
        onTrimClip(clip.id, nextStart, nextDur, nextMediaStart);
      } else {
        const rawEnd = origStart + origDur + dt;
        const snappedEnd = applySnap(rawEnd, clip.id);
        let nextDur = Math.max(0.25, snappedEnd - origStart);
        if (asset && asset.kind !== 'image' && asset.kind !== 'procedural') {
          nextDur = Math.min(nextDur, Math.max(0.25, maxSourceDur - origMediaStart));
        }
        onTrimClip(clip.id, origStart, nextDur, origMediaStart);
      }
    };

    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('pointercancel', onUp);
      setClipSpawnHint(null);
      setClipHoverTrackId(null);

      if (mode === 'move' && pendingSpawn) {
        onMoveClip(clip.id, latestStart, undefined, pendingSpawn);
        didMove = true;
      }
      if (didMove) onCommitHistory();
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
  };

  const startVolumeDrag = (
    e: React.PointerEvent,
    clip: AudioClip | VideoClip,
    trk: TimelineTrack,
    clipHeight: number
  ) => {
    e.stopPropagation();
    e.preventDefault();
    onSelectClip(clip.id);
    if (getTrackState(trk).locked) return;

    const startY = e.clientY;
    const origVol = clip.volume;
    const usableH = Math.max(20, clipHeight * 0.84);
    const target = e.currentTarget as HTMLElement;
    target.setPointerCapture(e.pointerId);
    setVolumeDrag({ clipId: clip.id, volume: origVol });

    let changed = false;
    const onMove = (ev: PointerEvent) => {
      const dy = startY - ev.clientY;
      const nextVol = clamp(origVol + (dy / usableH) * 2, 0, 2);
      const rounded = Math.round(nextVol * 100) / 100;
      if (Math.abs(rounded - origVol) >= 0.01) changed = true;
      setVolumeDrag({ clipId: clip.id, volume: rounded });
      onUpdateClipVolume(clip.id, rounded);
    };

    const onUp = () => {
      target.removeEventListener('pointermove', onMove);
      target.removeEventListener('pointerup', onUp);
      target.removeEventListener('pointercancel', onUp);
      setVolumeDrag(null);
      if (changed) onCommitHistory();
    };

    target.addEventListener('pointermove', onMove);
    target.addEventListener('pointerup', onUp);
    target.addEventListener('pointercancel', onUp);
  };

  const parseDropPayload = (e: React.DragEvent): TimelineDropPayload | null => {
    const raw = e.dataTransfer.getData('application/x-mafazaklip');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as TimelineDropPayload;
      if (parsed && parsed.kind && parsed.id) return parsed;
    } catch {
      // ignore invalid drag payload
    }
    return null;
  };

  const handleZoneDragOver = (e: React.DragEvent, zoneId: string) => {
    if (!e.dataTransfer.types.includes('application/x-mafazaklip')) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
    if (extHoverZone !== zoneId) setExtHoverZone(zoneId);
  };

  const handleZoneDrop = (
    e: React.DragEvent,
    targetTrackId?: string,
    spawnPosition?: 'top' | 'bottom'
  ) => {
    const payload = parseDropPayload(e);
    setExtHoverZone(null);
    if (!payload) return;
    e.preventDefault();
    e.stopPropagation();
    const dropTime = applySnap(timeFromClientX(e.clientX));
    onDropItem(payload, dropTime, targetTrackId, spawnPosition);
  };

  const openTrackMenu = (e: React.MouseEvent<HTMLButtonElement>, trk: TimelineTrack) => {
    e.stopPropagation();
    if (menuTrack?.id === trk.id) {
      setMenuTrack(null);
      setActiveSubmenu(null);
      return;
    }
    const rect = e.currentTarget.getBoundingClientRect();
    const estimatedH = 220;
    const top = Math.min(window.innerHeight - estimatedH - 12, Math.max(12, rect.bottom + 4));
    const left = Math.min(window.innerWidth - 340, Math.max(8, rect.left));
    setMenuPos({ top, left });
    setMenuTrack(trk);
    setActiveSubmenu(null);
  };

  const handleFitZoom = () => {
    const el = scrollRef.current;
    if (!el) return;
    const avail = Math.max(300, el.clientWidth - COVER_W - 40);
    const fit = clamp(avail / Math.max(6, totalDuration + 1), 24, 240);
    setPxPerSec(Math.round(fit));
  };

  const clipStyleClasses = (track: TrackType, isSelected: boolean, isLocked: boolean): string => {
    const sel = isSelected ? 'ring-2 ring-white ring-offset-1 ring-offset-[#0B0D11] z-10' : 'hover:brightness-110';
    const lockCls = isLocked ? 'opacity-70 cursor-not-allowed' : 'cursor-grab active:cursor-grabbing';
    if (track === 'video') return `bg-[#0B2A38] border-[#1E8296] ${sel} ${lockCls}`;
    if (track === 'audio') return `bg-[#0E2847] border-[#1C5E8C] ${sel} ${lockCls}`;
    if (track === 'text') return `bg-[#9A4A2E] border-[#C96B49] ${sel} ${lockCls}`;
    return `bg-[#3B2667] border-[#A78BFA]/70 ${sel} ${lockCls}`;
  };

  const menuTrackIdx = menuTrack ? tracks.findIndex((t) => t.id === menuTrack.id) : -1;
  const menuTrackHasClips = menuTrack
    ? clips.some((c) => c.trackId === menuTrack.id)
    : false;
  const canMoveMenuUp =
    menuTrack && menuTrackIdx > 0 && (menuTrack.type === 'audio') === (tracks[menuTrackIdx - 1].type === 'audio');
  const canMoveMenuDown =
    menuTrack &&
    menuTrackIdx >= 0 &&
    menuTrackIdx < tracks.length - 1 &&
    (menuTrack.type === 'audio') === (tracks[menuTrackIdx + 1].type === 'audio');

  return (
    <section
      className="shrink-0 border-t border-[#222733] bg-[#0F1218] flex flex-col select-none"
      style={{ height: timelineHeight }}
    >
      {/* Timeline Toolbar (matching Screenshot 1: Undo, Redo, Split, Del Left/Right, Delete, Marker, Crop, Freeze/Reverse/Mirror/Rotate) */}
      <div className="h-10 shrink-0 px-3 border-b border-[#1E2430] bg-[#12151C] flex items-center justify-between gap-2">
        <div className="flex items-center gap-0.5 min-w-0">
          {/* Undo & Redo (moved from TopBar) */}
          <button
            type="button"
            onClick={onUndo}
            disabled={!canUndo}
            title="Urungkan (Ctrl+Z)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Undo2 className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={onRedo}
            disabled={!canRedo}
            title="Ulangi (Ctrl+Y)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Redo2 className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-[#252B39] mx-1" aria-hidden="true" />

          {/* Split */}
          <button
            type="button"
            onClick={onSplitAtPlayhead}
            title="Potong klip di playhead (S)"
            className="p-1.5 rounded-md text-slate-200 hover:bg-[#1E2432] transition-colors cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5 text-teal-400" />
          </button>

          {/* Delete Left ( ][ left arrow style ) */}
          <button
            type="button"
            onClick={onDeleteLeft}
            disabled={!selectedClip}
            title="Hapus bagian kiri sebelum playhead (Q)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 4v12" />
              <path d="M4 6h4v8H4" opacity="0.4" strokeDasharray="2 2" />
              <path d="M16 6h-2v8h2" />
            </svg>
          </button>

          {/* Delete Right ( ][ right arrow style ) */}
          <button
            type="button"
            onClick={onDeleteRight}
            disabled={!selectedClip}
            title="Hapus bagian kanan setelah playhead (W)"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M9 4v12" />
              <path d="M4 6h2v8H4" />
              <path d="M16 6h-4v8h4" opacity="0.4" strokeDasharray="2 2" />
            </svg>
          </button>

          {/* Delete */}
          <button
            type="button"
            onClick={onDeleteSelected}
            disabled={!selectedClip}
            title="Hapus klip terpilih (Delete)"
            className="p-1.5 rounded-md text-slate-300 hover:text-rose-400 hover:bg-rose-500/10 disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>

          {/* Marker */}
          <button
            type="button"
            onClick={onAddMarker}
            title="Tambah penanda di playhead"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] transition-colors cursor-pointer"
          >
            <Flag className="w-3.5 h-3.5" />
          </button>

          {/* Crop / Reset Transform */}
          <button
            type="button"
            onClick={onResetCropTransform}
            disabled={!selectedClip || selectedClip.track === 'audio'}
            title="Reset posisi / skala / potongan klip"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Crop className="w-3.5 h-3.5" />
          </button>

          {/* Flip / Freeze / Reverse / Mirror / Rotate Dropdown (Screenshot 1) */}
          <div className="relative" ref={clipToolsRef}>
            <button
              type="button"
              onClick={() => setClipToolsOpen((v) => !v)}
              disabled={!selectedClip || selectedClip.track !== 'video'}
              title="Freeze, Reverse, Mirror, Rotate"
              className={`p-1.5 rounded-md transition-colors cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed ${
                clipToolsOpen
                  ? 'bg-[#283040] text-teal-300'
                  : 'text-slate-300 hover:bg-[#1E2432]'
              }`}
            >
              <FlipHorizontal2 className="w-3.5 h-3.5" />
            </button>

            {clipToolsOpen && selectedClip?.track === 'video' && (() => {
              const vClip = selectedClip as VideoClip;
              return (
                <div className="fixed z-50" style={{ marginTop: 4 }}>
                  <div className="w-40 rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 text-xs text-slate-200">
                    <button
                      type="button"
                      onClick={() => {
                        onFreezeFrame();
                        setClipToolsOpen(false);
                      }}
                      className="w-full px-3 py-2 flex items-center gap-2.5 hover:bg-[#323640] cursor-pointer text-left"
                    >
                      <Pause className="w-3.5 h-3.5 text-slate-300" />
                      <span>Freeze</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleReverse();
                        setClipToolsOpen(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 hover:bg-[#323640] cursor-pointer text-left ${
                        vClip.reversed ? 'text-teal-300 bg-teal-500/10' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <History className="w-3.5 h-3.5" />
                        <span>Reverse</span>
                      </span>
                      {vClip.reversed && <Check className="w-3.5 h-3.5 text-teal-400" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onToggleMirror();
                        setClipToolsOpen(false);
                      }}
                      className={`w-full px-3 py-2 flex items-center justify-between gap-2.5 hover:bg-[#323640] cursor-pointer text-left ${
                        vClip.flipH ? 'text-teal-300 bg-teal-500/10' : ''
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        <FlipHorizontal2 className="w-3.5 h-3.5" />
                        <span>Mirror</span>
                      </span>
                      {vClip.flipH && <Check className="w-3.5 h-3.5 text-teal-400" />}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        onRotate90();
                        setClipToolsOpen(false);
                      }}
                      className="w-full px-3 py-2 flex items-center justify-between gap-2.5 hover:bg-[#323640] cursor-pointer text-left"
                    >
                      <span className="flex items-center gap-2.5">
                        <RotateCw className="w-3.5 h-3.5 text-slate-300" />
                        <span>Rotate</span>
                      </span>
                      {vClip.rotation !== 0 && (
                        <span className="text-[10px] font-mono-tabular text-teal-300">
                          {Math.round(vClip.rotation)}°
                        </span>
                      )}
                    </button>
                  </div>
                </div>
              );
            })()}
          </div>

          <div className="h-4 w-px bg-[#252B39] mx-1" aria-hidden="true" />

          {/* Duplicate */}
          <button
            type="button"
            onClick={onDuplicateSelected}
            disabled={!selectedClip}
            title="Duplikat klip terpilih"
            className="p-1.5 rounded-md text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed"
          >
            <Copy className="w-3.5 h-3.5" />
          </button>

          {/* Extract Audio */}
          <button
            type="button"
            onClick={onExtractAudio}
            disabled={!canExtractAudio}
            title="Pisahkan audio dari klip video terpilih"
            className="hidden sm:flex items-center gap-1 px-2 py-1 rounded-md text-[11px] text-slate-300 hover:bg-[#1E2432] disabled:opacity-30 transition-colors cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
          >
            <Music className="w-3.5 h-3.5" />
            <span className="hidden lg:inline">Pisah Audio</span>
          </button>

          {/* + Tambah Trek (stack Video, Teks, Stiker, Audio freely) */}
          <div className="relative ml-1" ref={addLayerRef}>
            <button
              type="button"
              onClick={() => setAddLayerOpen((v) => !v)}
              className="flex items-center gap-1 px-2 py-1 rounded-md bg-[#1A202D] border border-[#2C3547] hover:border-teal-400 text-[11px] text-teal-300 transition-colors cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Tambah Trek</span>
            </button>

            {addLayerOpen && (
              <div className="absolute bottom-full left-0 mb-1.5 w-44 rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1 z-50 text-xs text-slate-200">
                <p className="px-3 py-1 text-[10px] text-slate-400 border-b border-[#343A47]/70 mb-0.5">
                  Tambah lapisan baru
                </p>
                {([
                  { track: 'video', label: 'Trek Video (Overlay)', icon: Video, color: 'text-teal-400' },
                  { track: 'text', label: 'Trek Teks', icon: Type, color: 'text-amber-400' },
                  { track: 'sticker', label: 'Trek Stiker', icon: Smile, color: 'text-violet-400' },
                  { track: 'audio', label: 'Trek Audio', icon: Music, color: 'text-cyan-400' },
                ] as const).map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.track}
                      type="button"
                      onClick={() => {
                        onAddTrack(item.track, item.track === 'audio' ? 'bottom' : 'top');
                        setAddLayerOpen(false);
                      }}
                      className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#323640] cursor-pointer text-left"
                    >
                      <Icon className={`w-3.5 h-3.5 ${item.color}`} />
                      <span>{item.label}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setSnapEnabled((s) => !s)}
            title="Magnet snap otomatis"
            className={`p-1.5 rounded-md transition-colors cursor-pointer ${
              snapEnabled ? 'bg-teal-500/15 text-teal-400' : 'text-slate-400 hover:bg-[#1E2432]'
            }`}
          >
            <Magnet className="w-3.5 h-3.5" />
          </button>

          <button
            type="button"
            onClick={() => setPxPerSec((z) => clamp(z - 30, 20, 400))}
            title="Perkecil timeline"
            className="p-1 rounded text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            <ZoomOut className="w-3.5 h-3.5" />
          </button>
          <input
            type="range"
            min={20}
            max={400}
            value={pxPerSec}
            onChange={(e) => setPxPerSec(Number(e.target.value))}
            aria-label="Zoom timeline"
            className="studio-slider w-24"
          />
          <button
            type="button"
            onClick={() => setPxPerSec((z) => clamp(z + 30, 20, 400))}
            title="Perbesar timeline"
            className="p-1 rounded text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={handleFitZoom}
            title="Sesuaikan seluruh durasi"
            className="p-1 rounded text-slate-400 hover:text-slate-100 cursor-pointer"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Multi-Track Body */}
      <div className="flex-1 min-h-0 flex overflow-y-auto overflow-x-hidden">
        {/* Left Track Headers (Draggable to freely interleave Video / Text / Sticker layers) */}
        <div className="shrink-0 border-r border-[#1E2430] bg-[#14171F]" style={{ width: HEADER_W }}>
          <div className="h-7 border-b border-[#1E2430] sticky top-0 bg-[#14171F] z-20 flex items-center px-2">
            <span className="text-[10px] text-slate-500">Seret ikon utk urutkan</span>
          </div>

          {tracks.map((trk, idx) => {
            const meta = TRACK_META[trk.type];
            const Icon = meta.icon;
            const st = getTrackState(trk);
            const trackH = TRACK_HEIGHT_PX[trk.type][st.height];
            const isDraggingThis = draggingTrackId === trk.id;
            const isDropTarget = dropTargetTrackId === trk.id && draggingTrackId !== trk.id;
            const showAudioDivider = idx === firstAudioIndex && idx > 0;
            const label = trackLabelMap.get(trk.id) || meta.label;

            return (
              <div
                key={trk.id}
                draggable
                onDragStart={(e) => {
                  setDraggingTrackId(trk.id);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', trk.id);
                }}
                onDragOver={(e) => {
                  if (!draggingTrackId || draggingTrackId === trk.id) return;
                  const src = tracks.find((t) => t.id === draggingTrackId);
                  if (!src || (src.type === 'audio') !== (trk.type === 'audio')) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dropTargetTrackId !== trk.id) setDropTargetTrackId(trk.id);
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggingTrackId && draggingTrackId !== trk.id) {
                    onReorderTrack(draggingTrackId, trk.id);
                  }
                  setDraggingTrackId(null);
                  setDropTargetTrackId(null);
                }}
                onDragEnd={() => {
                  setDraggingTrackId(null);
                  setDropTargetTrackId(null);
                }}
                className={`group/hdr flex items-center justify-between px-1.5 border-b border-[#1D222D] text-[11px] text-slate-400 transition-[height,background-color] duration-150 ${
                  showAudioDivider ? 'border-t border-t-[#2C3548]' : ''
                } ${isDraggingThis ? 'opacity-40 bg-[#1B2230]' : ''} ${
                  isDropTarget ? 'border-t-2 border-t-teal-400 bg-teal-500/10' : ''
                }`}
                style={{ height: trackH }}
                title={`${label} — Seret untuk mengubah urutan tumpukan layer`}
              >
                <div className="flex items-center gap-0.5 min-w-0 cursor-grab active:cursor-grabbing">
                  <GripVertical className="w-3 h-3 text-slate-600 group-hover/hdr:text-slate-400 shrink-0" />
                  <span className={`w-4 h-4 flex items-center justify-center shrink-0 ${meta.accent}`}>
                    <Icon className="w-3.5 h-3.5" />
                  </span>
                </div>

                {/* Lock / Eye / Mute / More */}
                <div className="flex items-center gap-0.5 shrink-0">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onUpdateLaneState(trk.id, { locked: !st.locked });
                    }}
                    title={st.locked ? 'Buka kunci trek' : 'Kunci trek'}
                    className={`p-1 rounded hover:bg-[#232936] transition-colors cursor-pointer ${
                      st.locked ? 'text-amber-400' : 'text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    {st.locked ? <Lock className="w-3 h-3" /> : <Unlock className="w-3 h-3" />}
                  </button>

                  {meta.hasVisual ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateLaneState(trk.id, { hidden: !st.hidden });
                      }}
                      title={st.hidden ? 'Tampilkan trek' : 'Sembunyikan trek'}
                      className={`p-1 rounded hover:bg-[#232936] transition-colors cursor-pointer ${
                        st.hidden ? 'text-rose-400' : 'text-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {st.hidden ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                    </button>
                  ) : (
                    <span className="w-[22px]" aria-hidden="true" />
                  )}

                  {meta.hasAudio ? (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateLaneState(trk.id, { muted: !st.muted });
                      }}
                      title={st.muted ? 'Bunyikan trek' : 'Bisukan trek'}
                      className={`p-1 rounded hover:bg-[#232936] transition-colors cursor-pointer ${
                        st.muted ? 'text-rose-400' : 'text-slate-500 hover:text-slate-200'
                      }`}
                    >
                      {st.muted ? <VolumeX className="w-3 h-3" /> : <Volume2 className="w-3 h-3" />}
                    </button>
                  ) : (
                    <span className="w-[22px]" aria-hidden="true" />
                  )}

                  <button
                    type="button"
                    onClick={(e) => openTrackMenu(e, trk)}
                    title={`Pengaturan ${label}`}
                    className={`p-1 rounded hover:bg-[#232936] transition-colors cursor-pointer ${
                      menuTrack?.id === trk.id ? 'bg-[#232936] text-teal-400' : 'text-slate-500 hover:text-slate-200'
                    }`}
                  >
                    <MoreHorizontal className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}

          {/* Subtle bottom spacer aligned with drop zone */}
          <div className="h-7 border-b border-[#161B24]/60 bg-[#12151C]/50" />
        </div>

        {/* Scrollable Ruler + Unified Interleaved Track Lanes */}
        <div
          ref={scrollRef}
          onClick={(e) => {
            if (e.target === e.currentTarget) onSelectClip(null);
          }}
          onDragLeave={(e) => {
            if (e.currentTarget.contains(e.relatedTarget as Node)) return;
            setExtHoverZone(null);
          }}
          className="flex-1 min-w-0 overflow-x-auto overflow-y-hidden relative bg-[#0B0D11]"
        >
          <div className="relative" style={{ width: contentWidth, minWidth: '100%' }}>
            {/* Timecode Ruler */}
            <div
              onPointerDown={handleRulerPointerDown}
              onDragOver={(e) => handleZoneDragOver(e, '__top__')}
              onDrop={(e) => handleZoneDrop(e, undefined, 'top')}
              className="h-7 border-b border-[#1E2430] bg-[#10131A] relative cursor-ew-resize sticky top-0 z-20"
            >
              {ticks.map((t) => (
                <div
                  key={t}
                  className="absolute top-0 bottom-0 flex flex-col justify-between pointer-events-none"
                  style={{ left: COVER_W + t * pxPerSec }}
                >
                  <span className="text-[10px] font-mono-tabular text-slate-500 pl-1.5 pt-0.5 whitespace-nowrap">
                    {formatRulerTime(t)}
                  </span>
                  <div className="w-px h-2 bg-[#2B3345]" />
                </div>
              ))}

              {markers.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onSeek(m.time);
                  }}
                  onDoubleClick={(e) => {
                    e.stopPropagation();
                    onRemoveMarker(m.id);
                  }}
                  title={`${m.label} (klik ganda untuk hapus)`}
                  className="absolute bottom-0 w-2.5 h-2.5 -translate-x-1/2 rotate-45 bg-amber-400 border border-[#0B0D11] cursor-pointer z-10"
                  style={{ left: COVER_W + m.time * pxPerSec }}
                />
              ))}
            </div>

            {/* Spawn-at-top glowing indicator */}
            {(clipSpawnHint === 'top' || extHoverZone === '__top__') && (
              <div className="h-1.5 bg-teal-400/90 shadow-[0_0_10px_rgba(45,212,191,0.9)] relative z-30 flex items-center pl-2">
                <span className="text-[9px] font-bold text-[#0B0D11] bg-teal-300 px-1.5 py-0.5 rounded-sm -mt-0.5">
                  + Lapisan Baru di Atas
                </span>
              </div>
            )}

            {/* Track Lanes */}
            {tracks.map((trk, idx) => {
              const meta = TRACK_META[trk.type];
              const st = getTrackState(trk);
              const trackH = TRACK_HEIGHT_PX[trk.type][st.height];
              const clipInnerH = Math.max(18, trackH - 8);
              const laneClips = clips.filter((c) => c.trackId === trk.id);
              const waveformPct = st.waveformPct ?? (trk.type === 'audio' ? 60 : 30);
              const showAudioDivider = idx === firstAudioIndex && idx > 0;
              const isDropHighlight =
                clipHoverTrackId === trk.id ||
                extHoverZone === trk.id ||
                (dropTargetTrackId === trk.id && draggingTrackId !== trk.id);

              return (
                <div
                  key={trk.id}
                  ref={(el) => {
                    if (el) trackRowRefs.current.set(trk.id, el);
                    else trackRowRefs.current.delete(trk.id);
                  }}
                  data-track-id={trk.id}
                  onClick={(e) => {
                    if (e.target === e.currentTarget) onSelectClip(null);
                  }}
                  onDragOver={(e) => handleZoneDragOver(e, trk.id)}
                  onDrop={(e) => handleZoneDrop(e, trk.id)}
                  className={`relative border-b border-[#161B24] transition-[height,background-color] duration-150 ${
                    showAudioDivider ? 'border-t border-t-[#2C3548]' : ''
                  } ${
                    st.hidden ? 'bg-[#090B0F]/90 opacity-45' : 'bg-[#0D1016]/75'
                  } ${isDropHighlight ? 'bg-teal-500/12 ring-1 ring-inset ring-teal-400/50' : ''}`}
                  style={{ height: trackH }}
                >
                  {/* CapCut-style Cover Button right before the main Video track */}
                  {trk.isMain && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenCover();
                      }}
                      title="Edit Cover Proyek"
                      className="absolute left-1 top-1 bottom-1 w-[38px] rounded-[4px] border border-[#2F3748] bg-[#20242C] hover:border-teal-400 hover:bg-[#272D38] flex flex-col items-center justify-center gap-0.5 overflow-hidden cursor-pointer z-20 transition-colors"
                    >
                      {coverImageUrl ? (
                        <img src={coverImageUrl} alt="Cover" className="w-full h-full object-cover" />
                      ) : (
                        <>
                          <PenSquare className="w-3.5 h-3.5 text-slate-300" />
                          <span className="text-[9px] font-medium text-slate-300 leading-none">Cover</span>
                        </>
                      )}
                    </button>
                  )}

                  {laneClips.map((clip, clipIdx) => {
                    const left = COVER_W + clip.start * pxPerSec;
                    const width = Math.max(22, clip.duration * pxPerSec);
                    const isSelected = clip.id === selectedClipId;
                    const asset = clip.track === 'video' || clip.track === 'audio' ? assets.get(clip.assetId) : undefined;
                    const hasTransIn = clip.track === 'video' && (clip as VideoClip).transitionIn !== 'none';
                    const isAudio = clip.track === 'audio';
                    const isVideo = clip.track === 'video';
                    const avClip = isAudio ? (clip as AudioClip) : isVideo ? (clip as VideoClip) : null;
                    const effectiveMuted = Boolean(avClip?.muted || st.muted);
                    const volValue = avClip?.volume ?? 1;
                    const volLineBottomPct = volumeToLineBottomPct(volValue);
                    const isDraggingThisVol = volumeDrag?.clipId === clip.id;

                    const waveformData =
                      asset?.waveform && asset.waveform.length > 0
                        ? asset.waveform
                        : isAudio || (isVideo && asset?.kind === 'video')
                        ? Array.from({ length: 120 }, (_, k) =>
                            0.18 + Math.abs(Math.sin(k * 0.42 + clipIdx)) * 0.48 + microHash(k * 3.1 + clipIdx) * 0.25
                          )
                        : [];

                    const waveStripH = Math.max(8, Math.round((clipInnerH * waveformPct) / 100));

                    return (
                      <div
                        key={clip.id}
                        onPointerDown={(e) => startClipDrag(e, clip, trk, 'move')}
                        onClick={(e) => e.stopPropagation()}
                        className={`group absolute top-1 bottom-1 rounded-[4px] border overflow-hidden ${clipStyleClasses(
                          clip.track,
                          isSelected,
                          st.locked
                        )}`}
                        style={{ left, width }}
                      >
                        {/* Video Thumbnail Filmstrip Backdrop */}
                        {isVideo && asset?.thumbnailUrl && (
                          <div
                            className="absolute inset-0 opacity-75 pointer-events-none bg-repeat-x bg-left"
                            style={{
                              backgroundImage: `url(${asset.thumbnailUrl})`,
                              backgroundSize: 'auto 100%',
                            }}
                          />
                        )}

                        {/* CapCut-style Teal Header Bar on Video Clip */}
                        {isVideo && (
                          <div className="absolute top-0 left-0 right-0 h-[14px] bg-[#0E6A75]/95 pointer-events-none z-10" />
                        )}

                        {/* Bottom-Anchored Audio Waveform (scaled by 30% / 60% / 100%) */}
                        {(isAudio || isVideo) && waveformData.length > 0 && (
                          <div
                            className="absolute inset-x-0 bottom-0 flex items-end pointer-events-none"
                            style={{ height: waveStripH }}
                          >
                            <WaveformCanvas
                              waveform={waveformData}
                              width={width}
                              height={waveStripH}
                              mediaStart={clip.mediaStart}
                              clipDuration={clip.duration}
                              assetDuration={asset?.duration || clip.duration}
                              speed={avClip?.speed || 1}
                              volume={volValue}
                              muted={effectiveMuted}
                              isOverlay={isVideo}
                              seedOffset={clipIdx * 37 + idx * 19 + 11}
                            />
                          </div>
                        )}

                        {/* Draggable Horizontal Volume Line on BOTH Video and Audio clips */}
                        {avClip && (
                          <div
                            onPointerDown={(e) => startVolumeDrag(e, avClip, trk, clipInnerH)}
                            onDoubleClick={(e) => {
                              e.stopPropagation();
                              if (st.locked) return;
                              onUpdateClipVolume(clip.id, 1);
                              onCommitHistory();
                            }}
                            onClick={(e) => e.stopPropagation()}
                            title={`Volume: ${Math.round(volValue * 100)}% (${volumeToDbLabel(volValue)}) — Seret naik/turun atau klik ganda untuk reset 0 dB`}
                            className={`absolute left-0 right-0 h-[11px] -mb-[5px] flex items-center z-20 ${
                              st.locked ? 'cursor-not-allowed' : 'cursor-ns-resize'
                            } group/vol`}
                            style={{ bottom: `${volLineBottomPct}%` }}
                          >
                            <div
                              className={`w-full transition-colors ${
                                isDraggingThisVol
                                  ? 'h-[2px] bg-teal-300 shadow-[0_0_6px_rgba(45,212,191,0.9)]'
                                  : isAudio
                                  ? 'h-[1px] bg-white/80 group-hover/vol:h-[2px] group-hover/vol:bg-teal-300'
                                  : 'h-[1px] bg-white/55 group-hover/vol:h-[2px] group-hover/vol:bg-teal-300'
                              }`}
                            />
                            {isDraggingThisVol && (
                              <span
                                className="fixed z-50 px-1.5 py-0.5 rounded bg-[#0E1117]/95 border border-teal-400/70 text-[10px] font-mono-tabular text-teal-300 shadow-lg pointer-events-none"
                                style={{
                                  marginLeft: Math.min(width - 60, 12),
                                  transform: 'translateY(-16px)',
                                }}
                              >
                                {volumeToDbLabel(volValue)} · {Math.round(volValue * 100)}%
                              </span>
                            )}
                          </div>
                        )}

                        {/* Clip Label */}
                        <div
                          className={`relative z-10 px-1.5 flex items-center gap-1.5 pointer-events-none ${
                            isVideo ? 'h-[14px]' : isAudio ? 'pt-0.5' : 'h-full'
                          }`}
                        >
                          {hasTransIn && (
                            <span
                              title={`Transisi: ${(clip as VideoClip).transitionIn}`}
                              className="w-1.5 h-2.5 rounded-[1px] bg-teal-300 shrink-0"
                            />
                          )}
                          <span
                            className={`font-medium text-white truncate drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] ${
                              isVideo ? 'text-[9px] text-cyan-50' : isAudio ? 'text-[10px] text-cyan-100/95' : 'text-[11px]'
                            }`}
                          >
                            {clip.name}
                          </span>
                          {isVideo && width > 110 && (
                            <span className="text-[8.5px] font-mono-tabular text-cyan-100/80 shrink-0">
                              {formatTimecode(clip.duration)}
                            </span>
                          )}
                          {isAudio && avClip && avClip.speed !== 1 && width > 120 && (
                            <span className="text-[9px] font-mono-tabular text-cyan-100/85 bg-[#0B0D11]/60 px-1 rounded shrink-0">
                              {avClip.speed.toFixed(2)}×
                            </span>
                          )}
                          {avClip && avClip.volume !== 1 && (
                            <span className="text-[9px] font-mono-tabular text-cyan-200/90 bg-[#0B0D11]/65 px-1 rounded shrink-0">
                              {volumeToDbLabel(avClip.volume)}
                            </span>
                          )}
                        </div>

                        {/* Trim Handles */}
                        <div
                          onPointerDown={(e) => startClipDrag(e, clip, trk, 'trim-left')}
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute left-0 top-0 bottom-0 w-2 bg-white/0 transition-colors z-30 ${
                            st.locked ? 'cursor-not-allowed' : 'cursor-ew-resize group-hover:bg-white/25 hover:!bg-teal-400'
                          }`}
                        />
                        <div
                          onPointerDown={(e) => startClipDrag(e, clip, trk, 'trim-right')}
                          onClick={(e) => e.stopPropagation()}
                          className={`absolute right-0 top-0 bottom-0 w-2 bg-white/0 transition-colors z-30 ${
                            st.locked ? 'cursor-not-allowed' : 'cursor-ew-resize group-hover:bg-white/25 hover:!bg-teal-400'
                          }`}
                        />
                      </div>
                    );
                  })}
                </div>
              );
            })}

            {/* Bottom Drop Zone to Spawn Extra Track via Drag-and-Drop */}
            <div
              onDragOver={(e) => handleZoneDragOver(e, '__bottom__')}
              onDrop={(e) => handleZoneDrop(e, undefined, 'bottom')}
              className={`h-7 flex items-center pl-14 text-[10px] transition-colors ${
                clipSpawnHint === 'bottom' || extHoverZone === '__bottom__'
                  ? 'bg-teal-500/15 border-t-2 border-teal-400 text-teal-300'
                  : 'text-slate-600/80 border-b border-[#161B24]/60'
              }`}
            >
              <span>Seret Video, Audio, Teks, atau Stiker ke sini untuk menambah lapisan baru</span>
            </div>

            {/* Playhead Line */}
            <div
              className="absolute top-0 bottom-0 w-[2px] bg-teal-400 pointer-events-none z-30"
              style={{ left: COVER_W + currentTime * pxPerSec }}
            >
              <div className="w-3 h-3 -ml-[5px] bg-teal-400 rotate-45 -mt-1 rounded-[1px]" />
            </div>
          </div>
        </div>
      </div>

      {/* Floating Track Options Menu */}
      {menuTrack && (
        <div
          ref={menuRef}
          onClick={(e) => e.stopPropagation()}
          className="fixed z-50 flex items-start gap-1"
          style={{ top: menuPos.top, left: menuPos.left }}
        >
          <div className="w-[188px] rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 text-xs text-slate-200">
            <button
              type="button"
              onMouseEnter={() => setActiveSubmenu('height')}
              onClick={() => setActiveSubmenu(activeSubmenu === 'height' ? null : 'height')}
              className={`w-full px-3 py-1.5 flex items-center justify-between transition-colors cursor-pointer ${
                activeSubmenu === 'height' ? 'bg-[#353942] text-white' : 'hover:bg-[#31353E]'
              }`}
            >
              <span>Track height</span>
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
            </button>

            {TRACK_META[menuTrack.type].hasAudio && (
              <button
                type="button"
                onMouseEnter={() => setActiveSubmenu('waveform')}
                onClick={() => setActiveSubmenu(activeSubmenu === 'waveform' ? null : 'waveform')}
                className={`w-full px-3 py-1.5 flex items-center justify-between transition-colors cursor-pointer ${
                  activeSubmenu === 'waveform' ? 'bg-[#353942] text-white' : 'hover:bg-[#31353E]'
                }`}
              >
                <span>Audio waveform size</span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              </button>
            )}

            <div className="my-1 border-t border-[#343A47]" />

            <button
              type="button"
              disabled={!canMoveMenuUp}
              onClick={() => {
                onMoveTrackStep(menuTrack.id, -1);
                setMenuTrack(null);
              }}
              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5 text-slate-300" />
              <span>Geser ke Atas</span>
            </button>

            <button
              type="button"
              disabled={!canMoveMenuDown}
              onClick={() => {
                onMoveTrackStep(menuTrack.id, 1);
                setMenuTrack(null);
              }}
              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
            >
              <ArrowDown className="w-3.5 h-3.5 text-slate-300" />
              <span>Geser ke Bawah</span>
            </button>

            <div className="my-1 border-t border-[#343A47]" />

            <button
              type="button"
              onClick={() => {
                onAddTrack(menuTrack.type, { aboveId: menuTrack.id });
                setMenuTrack(null);
                setActiveSubmenu(null);
              }}
              className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] text-teal-300 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Tambah {TRACK_META[menuTrack.type].label} di Atas</span>
            </button>

            {!menuTrack.isMain && (
              <button
                type="button"
                disabled={menuTrackHasClips}
                title={menuTrackHasClips ? 'Kosongkan trek sebelum dihapus' : 'Hapus trek kosong'}
                onClick={() => {
                  onRemoveTrack(menuTrack.id);
                  setMenuTrack(null);
                  setActiveSubmenu(null);
                }}
                className="w-full px-3 py-1.5 flex items-center gap-2 hover:bg-[#31353E] text-rose-400 disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Trek</span>
              </button>
            )}
          </div>

          {activeSubmenu === 'height' && (
            <div className="w-[120px] rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 text-xs text-slate-200">
              {HEIGHT_OPTIONS.map((opt) => {
                const active = getTrackState(menuTrack).height === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => {
                      onUpdateLaneState(menuTrack.id, { height: opt.id });
                      setMenuTrack(null);
                      setActiveSubmenu(null);
                    }}
                    className={`w-full px-3 py-1.5 flex items-center gap-2 transition-colors cursor-pointer ${
                      active ? 'text-white bg-[#2E333C]' : 'hover:bg-[#31353E]'
                    }`}
                  >
                    <span className="w-3.5 flex items-center justify-center shrink-0">
                      {active && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </span>
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          )}

          {activeSubmenu === 'waveform' && (
            <div className="w-[108px] rounded-lg border border-[#343A47] bg-[#24262B] shadow-2xl py-1.5 text-xs text-slate-200 mt-8">
              {WAVEFORM_PCT_OPTIONS.map((pct) => {
                const currentPct = getTrackState(menuTrack).waveformPct ?? (menuTrack.type === 'audio' ? 60 : 30);
                const active = currentPct === pct;
                return (
                  <button
                    key={pct}
                    type="button"
                    onClick={() => {
                      onUpdateLaneState(menuTrack.id, { waveformPct: pct });
                      setMenuTrack(null);
                      setActiveSubmenu(null);
                    }}
                    className={`w-full px-3 py-1.5 flex items-center gap-2 transition-colors cursor-pointer ${
                      active ? 'text-white bg-[#2E333C]' : 'hover:bg-[#31353E]'
                    }`}
                  >
                    <span className="w-3.5 flex items-center justify-center shrink-0">
                      {active && <Check className="w-3.5 h-3.5 text-cyan-400" />}
                    </span>
                    <span className="font-mono-tabular">{pct}%</span>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </section>
  );
}
