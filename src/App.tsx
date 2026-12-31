import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AssetPanel } from './components/AssetPanel';
import { CoverModal } from './components/CoverModal';
import { ExportModal } from './components/ExportModal';
import { HistoryModal } from './components/HistoryModal';
import { InspectorPanel } from './components/InspectorPanel';
import { PreviewMonitor } from './components/PreviewMonitor';
import { Timeline } from './components/Timeline';
import { TopBar } from './components/TopBar';
import {
  ASPECT_RATIOS,
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  STICKER_PRESETS,
  StickerPreset,
  TEXT_STYLE_PRESETS,
  TextStylePreset,
} from './constants/presets';
import {
  extractWaveformFromUrl,
  SFX_PRESETS,
  SfxPreset,
  sharedAudioMixer,
  synthesizeSfxAsset,
} from './engine/audioEngine';
import { MediaCacheEntry, renderCompositionFrame } from './engine/canvasRenderer';
import { createProceduralAssets } from './engine/demoMedia';
import {
  deleteProjectFromHistory,
  duplicateProjectInHistory,
  listProjectHistory,
  loadDraftLocally,
  loadProjectFromHistory,
  SavedProjectRecord,
  saveDraftLocally,
  saveProjectToHistory,
} from './engine/storage';
import {
  AspectRatioId,
  AssetTabId,
  AudioClip,
  Clip,
  FilterPresetId,
  MediaAsset,
  ProjectSettings,
  StickerClip,
  TextClip,
  TimelineMarker,
  TimelineTrack,
  TrackState,
  TrackType,
  TransitionType,
  VideoClip,
  VideoEffectId,
} from './types/editor';
import { clamp, makeId } from './utils/format';
import {
  createDefaultTracks,
  ensureTracksForClips,
  getDefaultTrackState,
  insertTrack,
  MAIN_VIDEO_TRACK_ID,
  moveTrackByDelta,
  reorderTrackList,
  resolveTrackForPlacement,
} from './utils/tracks';

function createDefaultSettings(): ProjectSettings {
  return {
    title: 'Judul Video',
    aspectRatio: '16:9',
    backgroundColor: '#000000',
    fps: 30,
    width: 1280,
    height: 720,
  };
}

function buildDemoClips(): Clip[] {
  return [
    {
      id: 'demo_v1',
      track: 'video',
      trackId: MAIN_VIDEO_TRACK_ID,
      name: 'Senja di Laut',
      assetId: 'proc_sunset-horizon',
      start: 0,
      duration: 4.5,
      mediaStart: 0,
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      speed: 1,
      volume: 1,
      muted: false,
      fadeIn: 0,
      fadeOut: 0,
      transitionIn: 'fade',
      transitionOut: 'none',
      transitionDuration: 0.7,
      filterPreset: 'cinematic',
      effect: 'vignette',
      effectIntensity: 45,
      adjustments: { ...DEFAULT_ADJUSTMENTS, contrast: 112, saturation: 94, vignette: 30 },
      chromaKey: { enabled: false, color: '#00ff00', tolerance: 65, softness: 25 },
    } satisfies VideoClip,
    {
      id: 'demo_v2',
      track: 'video',
      trackId: MAIN_VIDEO_TRACK_ID,
      name: 'Lampu Kota Malam',
      assetId: 'proc_city-pulse',
      start: 4.5,
      duration: 4.5,
      mediaStart: 0,
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      speed: 1,
      volume: 1,
      muted: false,
      fadeIn: 0,
      fadeOut: 0,
      transitionIn: 'slide-left',
      transitionOut: 'none',
      transitionDuration: 0.6,
      filterPreset: 'cool',
      effect: 'none',
      effectIntensity: 50,
      adjustments: { ...DEFAULT_ADJUSTMENTS, contrast: 108, hue: 8 },
      chromaKey: { enabled: false, color: '#00ff00', tolerance: 65, softness: 25 },
    } satisfies VideoClip,
    {
      id: 'demo_v3',
      track: 'video',
      trackId: MAIN_VIDEO_TRACK_ID,
      name: 'Kabut Pegunungan',
      assetId: 'proc_forest-mist',
      start: 9,
      duration: 4.5,
      mediaStart: 0,
      opacity: 1,
      scale: 1,
      x: 0,
      y: 0,
      rotation: 0,
      flipH: false,
      flipV: false,
      speed: 1,
      volume: 1,
      muted: false,
      fadeIn: 0,
      fadeOut: 0,
      transitionIn: 'zoom-in',
      transitionOut: 'fade',
      transitionDuration: 0.7,
      filterPreset: 'normal',
      effect: 'grain',
      effectIntensity: 35,
      adjustments: { ...DEFAULT_ADJUSTMENTS },
      chromaKey: { enabled: false, color: '#00ff00', tolerance: 65, softness: 25 },
    } satisfies VideoClip,
    {
      id: 'demo_t1',
      track: 'text',
      trackId: 'trk_text_1',
      name: 'Judul Pembuka',
      text: 'CERITA SINGKAT\nDARI BROWSER',
      start: 0.4,
      duration: 3.4,
      mediaStart: 0,
      opacity: 1,
      fontFamily: 'Bricolage Grotesque',
      fontSize: 66,
      fontWeight: 800,
      color: '#FFFFFF',
      backgroundColor: '#000000',
      backgroundOpacity: 0,
      backgroundPadding: 10,
      borderRadius: 8,
      strokeColor: '#000000',
      strokeWidth: 4,
      shadow: true,
      align: 'center',
      x: 50,
      y: 44,
      rotation: 0,
      animation: 'slide-up',
      uppercase: true,
    } satisfies TextClip,
    {
      id: 'demo_t2',
      track: 'text',
      trackId: 'trk_text_1',
      name: 'Caption 1',
      text: 'Edit video, transisi & efek 100% lokal.',
      start: 4.7,
      duration: 3.8,
      mediaStart: 0,
      opacity: 1,
      fontFamily: 'Oswald',
      fontSize: 48,
      fontWeight: 700,
      color: '#FACC15',
      backgroundColor: '#0B0D11',
      backgroundOpacity: 0.78,
      backgroundPadding: 14,
      borderRadius: 10,
      strokeColor: '#000000',
      strokeWidth: 3,
      shadow: true,
      align: 'center',
      x: 50,
      y: 80,
      rotation: 0,
      animation: 'pop',
      uppercase: false,
      isCaption: true,
    } satisfies TextClip,
    {
      id: 'demo_t3',
      track: 'text',
      trackId: 'trk_text_1',
      name: 'Caption 2',
      text: 'Tanpa API key — langsung ekspor dari perangkatmu.',
      start: 9.2,
      duration: 3.8,
      mediaStart: 0,
      opacity: 1,
      fontFamily: 'Plus Jakarta Sans',
      fontSize: 38,
      fontWeight: 600,
      color: '#FFFFFF',
      backgroundColor: '#0B0D11',
      backgroundOpacity: 0.8,
      backgroundPadding: 14,
      borderRadius: 8,
      strokeColor: '#000000',
      strokeWidth: 0,
      shadow: true,
      align: 'center',
      x: 50,
      y: 80,
      rotation: 0,
      animation: 'fade',
      uppercase: false,
      isCaption: true,
    } satisfies TextClip,
    {
      id: 'demo_s1',
      track: 'sticker',
      trackId: 'trk_sticker_1',
      name: 'BARU',
      stickerId: 'badge-new',
      label: 'BARU',
      badgeText: '100% LOKAL',
      badgeBg: '#14B8A6',
      badgeColor: '#0B0D11',
      start: 0.8,
      duration: 3.2,
      mediaStart: 0,
      opacity: 1,
      x: 84,
      y: 16,
      scale: 0.88,
      rotation: 3,
      animation: 'pop',
    } satisfies StickerClip,
    {
      id: 'demo_a1',
      track: 'audio',
      trackId: 'trk_audio_1',
      name: 'Latar Chill Beat',
      assetId: 'sfx_lofi',
      start: 0,
      duration: 8.0,
      mediaStart: 0,
      opacity: 1,
      volume: 0.48,
      muted: false,
      speed: 1,
      fadeIn: 0.6,
      fadeOut: 1.0,
    } satisfies AudioClip,
    {
      id: 'demo_a2',
      track: 'audio',
      trackId: 'trk_audio_2',
      name: 'Whoosh Transisi',
      assetId: 'sfx_whoosh',
      start: 4.3,
      duration: 0.9,
      mediaStart: 0,
      opacity: 1,
      volume: 0.65,
      muted: false,
      speed: 1,
      fadeIn: 0,
      fadeOut: 0.1,
    } satisfies AudioClip,
  ];
}

function captureVideoThumbnail(videoUrl: string): Promise<{ duration: number; width: number; height: number; thumbnailUrl: string }> {
  return new Promise((resolve) => {
    const v = document.createElement('video');
    v.preload = 'metadata';
    v.muted = true;
    v.src = videoUrl;
    const finish = (thumb = '') => {
      resolve({
        duration: Number.isFinite(v.duration) && v.duration > 0 ? v.duration : 5,
        width: v.videoWidth || 1280,
        height: v.videoHeight || 720,
        thumbnailUrl: thumb,
      });
    };
    v.onloadeddata = () => {
      v.currentTime = Math.min(0.4, (v.duration || 1) * 0.1);
    };
    v.onseeked = () => {
      try {
        const c = document.createElement('canvas');
        c.width = 240;
        c.height = 135;
        const ctx = c.getContext('2d');
        ctx?.drawImage(v, 0, 0, 240, 135);
        finish(c.toDataURL('image/jpeg', 0.78));
      } catch {
        finish('');
      }
    };
    v.onerror = () => finish('');
  });
}

function readImageMeta(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth || 1280, height: img.naturalHeight || 720 });
    img.onerror = () => resolve({ width: 1280, height: 720 });
    img.src = url;
  });
}

export default function App() {
  const [settings, setSettings] = useState<ProjectSettings>(createDefaultSettings);
  const [assets, setAssets] = useState<MediaAsset[]>([]);
  const [clips, setClips] = useState<Clip[]>(buildDemoClips);
  const [markers, setMarkers] = useState<TimelineMarker[]>([]);
  const [activeTab, setActiveTab] = useState<AssetTabId>('media');
  const [selectedClipId, setSelectedClipId] = useState<string | null>('demo_v1');
  const [currentTime, setCurrentTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [loop, setLoop] = useState(false);
  const [muted, setMuted] = useState(false);
  const [exportOpen, setExportOpen] = useState(false);
  const [savedLabel, setSavedLabel] = useState('Simpan');
  const [toast, setToast] = useState<string | null>(null);
  const [draggingFiles, setDraggingFiles] = useState(false);
  const [eyedropperActive, setEyedropperActive] = useState(false);
  const [historyOpen, setHistoryOpen] = useState(false);
  const [coverOpen, setCoverOpen] = useState(false);
  const [historyList, setHistoryList] = useState<SavedProjectRecord[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [tracks, setTracks] = useState<TimelineTrack[]>(createDefaultTracks);
  const tracksRef = useRef<TimelineTrack[]>(tracks);
  tracksRef.current = tracks;
  const [laneStates, setLaneStates] = useState<Record<string, TrackState>>({});
  const laneStatesRef = useRef<Record<string, TrackState>>(laneStates);
  laneStatesRef.current = laneStates;

  // Resizable panel dimensions (persisted locally)
  const LAYOUT_KEY = 'mafazaklip_layout_v1';
  const DEFAULT_LEFT_W = 326;
  const DEFAULT_RIGHT_W = 304;
  const DEFAULT_TIMELINE_H = 264;
  const [panelSizes, setPanelSizes] = useState<{ left: number; right: number; timeline: number | undefined }>(() => {
    try {
      const raw = localStorage.getItem(LAYOUT_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        return {
          left: clamp(Number(parsed.left) || DEFAULT_LEFT_W, 220, 580),
          right: clamp(Number(parsed.right) || DEFAULT_RIGHT_W, 240, 560),
          timeline: typeof parsed.timeline === 'number' ? clamp(parsed.timeline, 150, 560) : DEFAULT_TIMELINE_H,
        };
      }
    } catch {
      // ignore storage errors
    }
    return { left: DEFAULT_LEFT_W, right: DEFAULT_RIGHT_W, timeline: DEFAULT_TIMELINE_H };
  });
  const [activeResizer, setActiveResizer] = useState<'left' | 'right' | 'timeline' | null>(null);

  const persistPanelSizes = useCallback((next: { left: number; right: number; timeline: number | undefined }) => {
    try {
      localStorage.setItem(LAYOUT_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
  }, []);

  const startPanelResize = useCallback(
    (e: React.PointerEvent<HTMLDivElement>, which: 'left' | 'right' | 'timeline') => {
      e.preventDefault();
      e.stopPropagation();
      const target = e.currentTarget;
      target.setPointerCapture(e.pointerId);
      setActiveResizer(which);

      const startX = e.clientX;
      const startY = e.clientY;
      const origLeft = panelSizes.left;
      const origRight = panelSizes.right;
      const origTimeline = panelSizes.timeline ?? DEFAULT_TIMELINE_H;
      let latest = { left: origLeft, right: origRight, timeline: origTimeline as number | undefined };

      const onMove = (ev: PointerEvent) => {
        if (which === 'left') {
          const maxLeft = Math.max(240, Math.min(580, window.innerWidth - origRight - 280));
          latest = { ...latest, left: clamp(origLeft + (ev.clientX - startX), 220, maxLeft) };
        } else if (which === 'right') {
          const maxRight = Math.max(240, Math.min(560, window.innerWidth - origLeft - 280));
          latest = { ...latest, right: clamp(origRight - (ev.clientX - startX), 240, maxRight) };
        } else {
          const maxH = Math.max(200, Math.min(560, window.innerHeight - 210));
          latest = { ...latest, timeline: clamp(origTimeline - (ev.clientY - startY), 150, maxH) };
        }
        setPanelSizes(latest);
      };

      const onUp = () => {
        target.removeEventListener('pointermove', onMove);
        target.removeEventListener('pointerup', onUp);
        target.removeEventListener('pointercancel', onUp);
        setActiveResizer(null);
        persistPanelSizes(latest);
      };

      target.addEventListener('pointermove', onMove);
      target.addEventListener('pointerup', onUp);
      target.addEventListener('pointercancel', onUp);
    },
    [panelSizes, persistPanelSizes]
  );

  // Undo / Redo history stacks
  const [historyPast, setHistoryPast] = useState<Clip[][]>([]);
  const [historyFuture, setHistoryFuture] = useState<Clip[][]>([]);
  const clipsRef = useRef<Clip[]>(clips);
  clipsRef.current = clips;
  const lastCommittedRef = useRef<Clip[]>(clips);

  // Media element cache for Canvas compositor
  const mediaCacheRef = useRef<Map<string, MediaCacheEntry>>(new Map());
  const toastTimerRef = useRef<number | null>(null);
  const playbackAnchorRef = useRef<{ wallMs: number; timelineTime: number } | null>(null);

  const assetMap = useMemo(() => {
    const m = new Map<string, MediaAsset>();
    assets.forEach((a) => m.set(a.id, a));
    return m;
  }, [assets]);

  const trackOrder = useMemo(() => tracks.map((t) => t.id), [tracks]);

  const visibleClips = useMemo(
    () =>
      clips.filter((c) => {
        const key = c.trackId || `${c.track}:${c.laneIndex ?? 0}`;
        return !laneStates[key]?.hidden;
      }),
    [clips, laneStates]
  );

  const totalDuration = useMemo(() => {
    if (clips.length === 0) return 5;
    return Math.max(5, ...clips.map((c) => c.start + c.duration));
  }, [clips]);

  const selectedClip = useMemo(() => clips.find((c) => c.id === selectedClipId) || null, [clips, selectedClipId]);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2800);
  }, []);

  // Boot procedural sample clips & synthesized SFX assets once
  useEffect(() => {
    const procAssets = createProceduralAssets();
    const sfxAssets = SFX_PRESETS.map((p) => synthesizeSfxAsset(p));
    setAssets([...procAssets, ...sfxAssets]);

    // Attempt to restore saved draft metadata (only procedural/text/sticker clips safely survive refresh)
    loadDraftLocally().then((draft) => {
      if (draft && draft.clips && draft.clips.length > 0) {
        const hasMissingLocalMedia = draft.clips.some(
          (c) =>
            (c.track === 'video' && !c.assetId.startsWith('proc_')) ||
            (c.track === 'audio' && !c.assetId.startsWith('sfx_'))
        );
        if (!hasMissingLocalMedia) {
          const migrated = ensureTracksForClips(draft.tracks, draft.clips);
          const rawTitle = (draft.settings?.title || '').trim();
          const normalizedTitle =
            !rawTitle || rawTitle === 'Video Baru' || rawTitle === 'Video Baru (Versi Baru)'
              ? 'Judul Video'
              : draft.settings.title;
          setSettings({ ...draft.settings, title: normalizedTitle });
          setTracks(migrated.tracks);
          setClips(migrated.clips);
          setMarkers(draft.markers || []);
          if (draft.laneStates) setLaneStates(draft.laneStates);
          lastCommittedRef.current = migrated.clips;
        }
      }
    });

    // Load local project history list
    listProjectHistory().then(setHistoryList);
  }, []);

  // Keep HTMLVideoElement/HTMLImageElement cache synchronized with assets
  useEffect(() => {
    const cache = mediaCacheRef.current;
    for (const asset of assets) {
      if (asset.kind === 'procedural' || asset.kind === 'audio' || !asset.url) continue;
      if (cache.has(asset.id)) continue;
      if (asset.kind === 'video') {
        const v = document.createElement('video');
        v.src = asset.url;
        v.preload = 'auto';
        v.playsInline = true;
        v.muted = true;
        cache.set(asset.id, { video: v, url: asset.url });
      } else if (asset.kind === 'image') {
        const img = new Image();
        img.src = asset.url;
        cache.set(asset.id, { image: img, url: asset.url });
      }
    }
  }, [assets]);

  // Helper to commit history snapshot before destructive/discrete edits
  const pushHistorySnapshot = useCallback((snapshot?: Clip[]) => {
    const snap = snapshot ?? clipsRef.current;
    setHistoryPast((prev) => [...prev.slice(-30), snap]);
    setHistoryFuture([]);
    lastCommittedRef.current = clipsRef.current;
  }, []);

  const handleCommitHistory = useCallback(() => {
    const prev = lastCommittedRef.current;
    if (prev !== clipsRef.current) {
      setHistoryPast((h) => [...h.slice(-30), prev]);
      setHistoryFuture([]);
      lastCommittedRef.current = clipsRef.current;
    }
  }, []);

  const handleUndo = useCallback(() => {
    setHistoryPast((past) => {
      if (past.length === 0) return past;
      const previous = past[past.length - 1];
      setHistoryFuture((f) => [clipsRef.current, ...f.slice(0, 30)]);
      setClips(previous);
      lastCommittedRef.current = previous;
      return past.slice(0, -1);
    });
  }, []);

  const handleRedo = useCallback(() => {
    setHistoryFuture((future) => {
      if (future.length === 0) return future;
      const next = future[0];
      setHistoryPast((p) => [...p.slice(-30), clipsRef.current]);
      setClips(next);
      lastCommittedRef.current = next;
      return future.slice(1);
    });
  }, []);

  // Sync video elements to currentTime when scrubbed/paused
  const syncVideosToTime = useCallback(
    (t: number, playing: boolean) => {
      const cache = mediaCacheRef.current;
      for (const c of clipsRef.current) {
        if (c.track !== 'video') continue;
        const asset = assets.find((a) => a.id === c.assetId);
        if (!asset || asset.kind !== 'video') continue;
        const entry = cache.get(asset.id);
        if (!entry?.video) continue;
        const v = entry.video;
        const active = t >= c.start && t < c.start + c.duration;
        if (active) {
          const localTime = Math.max(0, t - c.start);
          const effLocal = c.reversed ? Math.max(0, c.duration - localTime) : localTime;
          const target = Math.max(0, c.mediaStart + effLocal * (c.speed || 1));
          v.muted = true; // Audio handled by Web Audio mixer
          v.playbackRate = clamp(c.speed || 1, 0.25, 4);
          if (!playing || Math.abs(v.currentTime - target) > 0.28) {
            try {
              v.currentTime = target;
            } catch {
              // ignore seek before ready
            }
          }
          if (playing && v.paused) {
            v.play().catch(() => {});
          } else if (!playing && !v.paused) {
            v.pause();
          }
        } else if (!v.paused) {
          v.pause();
        }
      }
    },
    [assets]
  );

  // Playback loop via requestAnimationFrame synced with Web Audio mixer
  useEffect(() => {
    if (!isPlaying) {
      sharedAudioMixer.stopAll();
      syncVideosToTime(currentTime, false);
      playbackAnchorRef.current = null;
      return;
    }

    sharedAudioMixer.setMasterMuted(muted);
    const ls = laneStatesRef.current;
    const vClips = clipsRef.current
      .filter((c): c is VideoClip => c.track === 'video')
      .map((c) => (ls[c.trackId || '']?.muted ? { ...c, muted: true } : c));
    const aClips = clipsRef.current
      .filter((c): c is AudioClip => c.track === 'audio')
      .map((c) => (ls[c.trackId || '']?.muted ? { ...c, muted: true } : c));
    sharedAudioMixer.schedulePlayback(currentTime, aClips, vClips, assetMap, true);
    playbackAnchorRef.current = { wallMs: performance.now(), timelineTime: currentTime };

    let rafId = 0;
    const step = () => {
      const anchor = playbackAnchorRef.current;
      if (!anchor) return;
      const elapsed = (performance.now() - anchor.wallMs) / 1000;
      const nextTime = anchor.timelineTime + elapsed;

      if (nextTime >= totalDuration) {
        if (loop) {
          playbackAnchorRef.current = { wallMs: performance.now(), timelineTime: 0 };
          setCurrentTime(0);
          sharedAudioMixer.schedulePlayback(0, aClips, vClips, assetMap, true);
        } else {
          setCurrentTime(totalDuration);
          setIsPlaying(false);
          return;
        }
      } else {
        setCurrentTime(nextTime);
        syncVideosToTime(nextTime, true);
      }

      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);
    return () => {
      cancelAnimationFrame(rafId);
      sharedAudioMixer.stopAll();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isPlaying, loop, totalDuration]);

  useEffect(() => {
    sharedAudioMixer.setMasterMuted(muted);
  }, [muted]);

  const handleSeek = useCallback(
    (time: number) => {
      const clamped = clamp(time, 0, Math.max(totalDuration, 5));
      setCurrentTime(clamped);
      if (isPlaying) {
        playbackAnchorRef.current = { wallMs: performance.now(), timelineTime: clamped };
        const ls = laneStatesRef.current;
        const vClips = clipsRef.current
          .filter((c): c is VideoClip => c.track === 'video')
          .map((c) => (ls[c.trackId || '']?.muted ? { ...c, muted: true } : c));
        const aClips = clipsRef.current
          .filter((c): c is AudioClip => c.track === 'audio')
          .map((c) => (ls[c.trackId || '']?.muted ? { ...c, muted: true } : c));
        sharedAudioMixer.schedulePlayback(clamped, aClips, vClips, assetMap, true);
      } else {
        syncVideosToTime(clamped, false);
      }
    },
    [isPlaying, totalDuration, assetMap, syncVideosToTime]
  );

  const handleTogglePlay = useCallback(() => {
    if (!isPlaying && currentTime >= totalDuration - 0.05) {
      setCurrentTime(0);
    }
    setIsPlaying((p) => !p);
  }, [isPlaying, currentTime, totalDuration]);

  const captureProjectThumbnail = useCallback((): string => {
    try {
      const c = document.createElement('canvas');
      const tw = 320;
      const th = Math.max(180, Math.round((tw * settings.height) / Math.max(1, settings.width)));
      c.width = tw;
      c.height = th;
      const ctx = c.getContext('2d');
      if (!ctx) return '';
      renderCompositionFrame({
        ctx,
        width: tw,
        height: th,
        time: Math.min(currentTime, Math.max(0, totalDuration - 0.1)),
        backgroundColor: settings.backgroundColor,
        clips,
        assets: assetMap,
        mediaCache: mediaCacheRef.current,
        isPlaying: false,
        selectedClipId: null,
        showSafeGuides: false,
        trackOrder,
      });
      return c.toDataURL('image/jpeg', 0.72);
    } catch {
      return '';
    }
  }, [settings, currentTime, totalDuration, clips, assetMap, trackOrder]);

  const saveCurrentProjectToHistory = useCallback(
    async (saveAsNew = false, exported = false) => {
      try {
        const now = Date.now();
        const existingRecord = !saveAsNew && activeProjectId
          ? historyList.find((p) => p.id === activeProjectId)
          : undefined;
        const projId = existingRecord ? existingRecord.id : makeId('proj');
        const assetIds = Array.from(
          new Set(
            clips
              .filter((c): c is VideoClip | AudioClip => c.track === 'video' || c.track === 'audio')
              .map((c) => c.assetId)
              .filter((id) => !id.startsWith('proc_') && !id.startsWith('sfx_'))
          )
        );
        const record: SavedProjectRecord = {
          id: projId,
          settings: saveAsNew && activeProjectId ? { ...settings, title: `${settings.title} (Versi Baru)` } : settings,
          clips,
          markers,
          tracks,
          laneStates,
          assetIds,
          thumbnailDataUrl: captureProjectThumbnail(),
          totalDuration,
          clipCount: clips.length,
          createdAt: existingRecord ? existingRecord.createdAt : now,
          savedAt: now,
          exported: exported || existingRecord?.exported || false,
        };

        await saveProjectToHistory(record, assets);
        await saveDraftLocally({ settings: record.settings, clips, markers, tracks, laneStates, savedAt: now });
        setActiveProjectId(projId);
        if (saveAsNew && activeProjectId) {
          setSettings(record.settings);
        }
        const updatedList = await listProjectHistory();
        setHistoryList(updatedList);
        setSavedLabel('Tersimpan');
        notify(
          exported
            ? 'Proyek yang diexport otomatis disimpan ke Riwayat.'
            : saveAsNew
            ? 'Versi baru proyek disimpan ke Riwayat.'
            : 'Proyek disimpan ke Riwayat browser.'
        );
        setTimeout(() => setSavedLabel('Simpan'), 2200);
      } catch (err) {
        notify((err as Error).message || 'Gagal menyimpan proyek (cek kuota penyimpanan browser).');
      }
    },
    [activeProjectId, historyList, settings, clips, markers, tracks, laneStates, totalDuration, assets, captureProjectThumbnail, notify]
  );

  // Manual save button triggers saving to project history
  const handleManualSave = useCallback(() => {
    void saveCurrentProjectToHistory(false, false);
  }, [saveCurrentProjectToHistory]);

  const handleLoadProjectFromHistory = useCallback(
    async (id: string) => {
      try {
        const loaded = await loadProjectFromHistory(id);
        if (!loaded) {
          notify('Proyek tidak ditemukan di penyimpanan lokal.');
          return;
        }
        setIsPlaying(false);
        setEyedropperActive(false);

        // Merge restored media assets cleanly with procedural & SFX assets
        setAssets((prev) => {
          const base = prev.filter((a) => a.kind === 'procedural' || a.isSfx);
          const restoredIds = new Set(loaded.assets.map((a) => a.id));
          const otherExisting = prev.filter((a) => a.kind !== 'procedural' && !a.isSfx && !restoredIds.has(a.id));
          return [...base, ...otherExisting, ...loaded.assets];
        });

        const migrated = ensureTracksForClips(loaded.record.tracks, loaded.record.clips);
        setSettings(loaded.record.settings);
        setTracks(migrated.tracks);
        setClips(migrated.clips);
        setMarkers(loaded.record.markers || []);
        setLaneStates(loaded.record.laneStates || {});
        setActiveProjectId(loaded.record.id);
        setSelectedClipId(migrated.clips[0]?.id || null);
        setCurrentTime(0);
        setHistoryPast([]);
        setHistoryFuture([]);
        lastCommittedRef.current = migrated.clips;
        setHistoryOpen(false);
        notify(`Proyek "${loaded.record.settings.title}" siap diedit ulang.`);
      } catch {
        notify('Gagal memuat proyek dari penyimpanan lokal.');
      }
    },
    [notify]
  );

  const handleDuplicateHistoryProject = useCallback(
    async (id: string) => {
      const copy = await duplicateProjectInHistory(id);
      if (copy) {
        const updatedList = await listProjectHistory();
        setHistoryList(updatedList);
        notify(`Duplikat "${copy.settings.title}" berhasil dibuat.`);
      }
    },
    [notify]
  );

  const handleDeleteHistoryProject = useCallback(
    async (id: string) => {
      await deleteProjectFromHistory(id);
      if (activeProjectId === id) setActiveProjectId(null);
      const updatedList = await listProjectHistory();
      setHistoryList(updatedList);
      notify('Proyek dihapus dari riwayat browser.');
    },
    [activeProjectId, notify]
  );

  // Import media files (video/image/audio)
  const handleImportFiles = useCallback(
    async (fileList: FileList | File[]) => {
      const files = Array.from(fileList);
      if (files.length === 0) return;

      const added: MediaAsset[] = [];
      for (const file of files) {
        const url = URL.createObjectURL(file);
        if (file.type.startsWith('video/')) {
          const meta = await captureVideoThumbnail(url);
          let waveform: number[] | undefined;
          try {
            const wf = await extractWaveformFromUrl(url, 480);
            waveform = wf.waveform;
          } catch {
            // video might have no audio track
          }
          added.push({
            id: makeId('vid'),
            name: file.name,
            kind: 'video',
            url,
            duration: meta.duration,
            width: meta.width,
            height: meta.height,
            thumbnailUrl: meta.thumbnailUrl,
            waveform,
            mimeType: file.type,
            fileSize: file.size,
            blob: file,
          });
        } else if (file.type.startsWith('image/')) {
          const meta = await readImageMeta(url);
          added.push({
            id: makeId('img'),
            name: file.name,
            kind: 'image',
            url,
            duration: 4,
            width: meta.width,
            height: meta.height,
            thumbnailUrl: url,
            mimeType: file.type,
            fileSize: file.size,
            blob: file,
          });
        } else if (file.type.startsWith('audio/')) {
          let duration = 5;
          let waveform: number[] = [];
          try {
            const wf = await extractWaveformFromUrl(url, 480);
            duration = wf.duration;
            waveform = wf.waveform;
          } catch {
            // fallback duration
          }
          added.push({
            id: makeId('aud'),
            name: file.name,
            kind: 'audio',
            url,
            duration,
            waveform,
            mimeType: file.type,
            fileSize: file.size,
            blob: file,
          });
        }
      }

      if (added.length > 0) {
        setAssets((prev) => [...prev, ...added]);
        notify(`${added.length} file media berhasil diimpor secara lokal.`);
        // Auto-add first imported video/image/audio if timeline is empty
        if (clipsRef.current.length === 0) {
          addAssetToTimeline(added[0]);
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [notify]
  );

  const addAssetToTimeline = useCallback(
    (
      asset: MediaAsset,
      asOverlay = false,
      customStart?: number,
      preferredTrackId?: string,
      spawnPosition?: 'top' | 'bottom'
    ) => {
      pushHistorySnapshot();
      if (asset.kind === 'audio') {
        const start = customStart ?? currentTime;
        const dur = Math.max(0.5, asset.duration);
        const resolved = spawnPosition
          ? (() => {
              const ins = insertTrack(tracksRef.current, 'audio', 'bottom');
              return { tracks: ins.tracks, trackId: ins.track.id, created: true };
            })()
          : resolveTrackForPlacement(tracksRef.current, clipsRef.current, 'audio', start, dur, {
              preferredTrackId,
            });
        if (resolved.created) setTracks(resolved.tracks);
        const clip: AudioClip = {
          id: makeId('aclip'),
          track: 'audio',
          trackId: resolved.trackId,
          name: asset.name,
          assetId: asset.id,
          start,
          duration: dur,
          mediaStart: 0,
          opacity: 1,
          volume: 0.9,
          muted: false,
          speed: 1,
          fadeIn: 0,
          fadeOut: 0,
        };
        setClips((prev) => [...prev, clip]);
        setSelectedClipId(clip.id);
        notify(
          resolved.created
            ? `"${asset.name}" ditambahkan di trek Audio baru.`
            : `"${asset.name}" ditambahkan ke timeline.`
        );
      } else {
        const dur = Math.max(1, asset.duration);
        const mainTrack = tracksRef.current.find((t) => t.type === 'video' && t.isMain);
        const mainTrackClips = mainTrack
          ? clipsRef.current.filter((c) => c.track === 'video' && c.trackId === mainTrack.id)
          : [];
        const isTargetOverlay =
          asOverlay ||
          Boolean(spawnPosition) ||
          Boolean(preferredTrackId && mainTrack && preferredTrackId !== mainTrack.id);

        let targetTrackId: string;
        let created = false;
        let start: number;

        if (isTargetOverlay) {
          start = customStart ?? currentTime;
          const resolved = spawnPosition === 'top'
            ? (() => {
                const ins = insertTrack(tracksRef.current, 'video', 'top');
                return { tracks: ins.tracks, trackId: ins.track.id, created: true };
              })()
            : resolveTrackForPlacement(tracksRef.current, clipsRef.current, 'video', start, dur, {
                preferOverlay: true,
                preferredTrackId,
              });
          if (resolved.created) setTracks(resolved.tracks);
          targetTrackId = resolved.trackId;
          created = resolved.created;
        } else {
          // Sequential placement on main video track (or drop position if dragged)
          const appendAt =
            mainTrackClips.length > 0 ? Math.max(...mainTrackClips.map((c) => c.start + c.duration)) : 0;
          start = customStart ?? appendAt;
          const resolved = resolveTrackForPlacement(
            tracksRef.current,
            clipsRef.current,
            'video',
            start,
            dur,
            { preferredTrackId: preferredTrackId || mainTrack?.id }
          );
          if (resolved.created) setTracks(resolved.tracks);
          targetTrackId = resolved.trackId;
          created = resolved.created;
        }

        const clip: VideoClip = {
          id: makeId('vclip'),
          track: 'video',
          trackId: targetTrackId,
          name: asset.name,
          assetId: asset.id,
          start,
          duration: dur,
          mediaStart: 0,
          opacity: 1,
          scale: isTargetOverlay ? 0.65 : 1,
          x: 0,
          y: 0,
          rotation: 0,
          flipH: false,
          flipV: false,
          speed: 1,
          volume: 1,
          muted: false,
          fadeIn: 0,
          fadeOut: 0,
          transitionIn: !isTargetOverlay && mainTrackClips.length > 0 ? 'dissolve' : 'none',
          transitionOut: 'none',
          transitionDuration: 0.6,
          filterPreset: 'normal',
          effect: 'none',
          effectIntensity: 50,
          adjustments: { ...DEFAULT_ADJUSTMENTS },
          chromaKey: { enabled: false, color: '#00ff00', tolerance: 65, softness: 25 },
        };
        setClips((prev) => [...prev, clip]);
        setSelectedClipId(clip.id);
        notify(
          isTargetOverlay
            ? `"${asset.name}" ditambahkan sebagai lapisan Overlay.`
            : created
            ? `"${asset.name}" ditambahkan di trek Video baru.`
            : `"${asset.name}" ditambahkan ke timeline.`
        );
      }
    },
    [currentTime, pushHistorySnapshot, notify]
  );

  const handleAddTextPreset = useCallback(
    (
      preset: TextStylePreset,
      initialText?: string,
      customStart?: number,
      preferredTrackId?: string,
      spawnPosition?: 'top' | 'bottom'
    ) => {
      pushHistorySnapshot();
      const text = initialText || preset.sample;
      const start = customStart ?? currentTime;
      const dur = 3.5;
      const resolved = spawnPosition === 'top'
        ? (() => {
            const ins = insertTrack(tracksRef.current, 'text', 'top');
            return { tracks: ins.tracks, trackId: ins.track.id, created: true };
          })()
        : resolveTrackForPlacement(tracksRef.current, clipsRef.current, 'text', start, dur, {
            preferredTrackId,
          });
      if (resolved.created) setTracks(resolved.tracks);
      const clip: TextClip = {
        id: makeId('tclip'),
        track: 'text',
        trackId: resolved.trackId,
        name: text.slice(0, 24),
        text,
        start,
        duration: dur,
        mediaStart: 0,
        opacity: 1,
        fontFamily: preset.fontFamily,
        fontSize: preset.fontSize,
        fontWeight: preset.fontWeight,
        color: preset.color,
        backgroundColor: preset.backgroundColor,
        backgroundOpacity: preset.backgroundOpacity,
        backgroundPadding: preset.backgroundPadding,
        borderRadius: preset.borderRadius,
        strokeColor: preset.strokeColor,
        strokeWidth: preset.strokeWidth,
        shadow: preset.shadow,
        align: 'center',
        x: 50,
        y: preset.id.startsWith('caption') ? 80 : 48,
        rotation: 0,
        animation: preset.animation,
        animationDuration: 0.45,
        uppercase: preset.uppercase,
        italic: preset.italic ?? false,
        underline: preset.underline ?? false,
        letterSpacing: 0,
        lineHeight: 1.24,
        isCaption: preset.id.startsWith('caption'),
      };
      setClips((prev) => [...prev, clip]);
      setSelectedClipId(clip.id);
      if (resolved.created) notify('Lapisan Teks baru ditambahkan di atas.');
    },
    [currentTime, pushHistorySnapshot, notify]
  );

  const handleAddCaptionChunks = useCallback(
    (chunks: { start: number; end: number; text: string }[], stylePresetId = 'caption-yellow') => {
      pushHistorySnapshot();
      const preset = TEXT_STYLE_PRESETS.find((p) => p.id === stylePresetId) || TEXT_STYLE_PRESETS[0];
      let nextTracks = tracksRef.current;
      let accClips = [...clipsRef.current];
      const newClips: TextClip[] = [];

      for (const ch of chunks) {
        const start = Math.max(0, ch.start);
        const dur = Math.max(0.5, ch.end - ch.start);
        const resolved = resolveTrackForPlacement(nextTracks, accClips, 'text', start, dur);
        nextTracks = resolved.tracks;
        const clip: TextClip = {
          id: makeId('cap'),
          track: 'text',
          trackId: resolved.trackId,
          name: ch.text.slice(0, 24),
          text: ch.text,
          start,
          duration: dur,
          mediaStart: 0,
          opacity: 1,
          fontFamily: preset.fontFamily,
          fontSize: preset.fontSize,
          fontWeight: preset.fontWeight,
          color: preset.color,
          backgroundColor: preset.backgroundColor,
          backgroundOpacity: preset.backgroundOpacity,
          backgroundPadding: preset.backgroundPadding,
          borderRadius: preset.borderRadius,
          strokeColor: preset.strokeColor,
          strokeWidth: preset.strokeWidth,
          shadow: preset.shadow,
          align: 'center',
          x: 50,
          y: 80,
          rotation: 0,
          animation: preset.animation,
          uppercase: preset.uppercase,
          isCaption: true,
        };
        newClips.push(clip);
        accClips.push(clip);
      }

      if (nextTracks !== tracksRef.current) setTracks(nextTracks);
      setClips((prev) => [...prev, ...newClips]);
      if (newClips.length > 0) setSelectedClipId(newClips[0].id);
    },
    [pushHistorySnapshot]
  );

  const handleAddSfxToTimeline = useCallback(
    (preset: SfxPreset, customStart?: number, preferredTrackId?: string, spawnPosition?: 'top' | 'bottom') => {
      const existing = assets.find((a) => a.id === preset.id) || synthesizeSfxAsset(preset);
      addAssetToTimeline(existing, false, customStart, preferredTrackId, spawnPosition);
    },
    [assets, addAssetToTimeline]
  );

  const handlePreviewSfx = useCallback(
    (preset: SfxPreset) => {
      const existing = assets.find((a) => a.id === preset.id) || synthesizeSfxAsset(preset);
      const audio = new Audio(existing.url);
      audio.volume = 0.7;
      audio.play().catch(() => {});
    },
    [assets]
  );

  const handleVoiceoverRecorded = useCallback(
    async (blob: Blob, duration: number) => {
      const url = URL.createObjectURL(blob);
      let waveform: number[] = [];
      let realDur = duration;
      try {
        const wf = await extractWaveformFromUrl(url, 480);
        waveform = wf.waveform;
        realDur = wf.duration || duration;
      } catch {
        waveform = Array.from({ length: 180 }, () => 0.2 + Math.random() * 0.6);
      }
      const asset: MediaAsset = {
        id: makeId('vo'),
        name: `Voiceover ${new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' })}`,
        kind: 'audio',
        url,
        duration: realDur,
        waveform,
        mimeType: blob.type,
        fileSize: blob.size,
        blob,
      };
      setAssets((prev) => [...prev, asset]);
      pushHistorySnapshot();
      const resolved = resolveTrackForPlacement(tracksRef.current, clipsRef.current, 'audio', currentTime, realDur);
      if (resolved.created) setTracks(resolved.tracks);
      const clip: AudioClip = {
        id: makeId('aclip'),
        track: 'audio',
        trackId: resolved.trackId,
        name: asset.name,
        assetId: asset.id,
        start: currentTime,
        duration: realDur,
        mediaStart: 0,
        opacity: 1,
        volume: 1,
        muted: false,
        speed: 1,
        fadeIn: 0,
        fadeOut: 0,
      };
      setClips((prev) => [...prev, clip]);
      setSelectedClipId(clip.id);
      notify('Voiceover berhasil direkam dan ditambahkan ke timeline.');
    },
    [currentTime, pushHistorySnapshot, notify]
  );

  const handleAddSticker = useCallback(
    (
      preset: StickerPreset,
      customStart?: number,
      preferredTrackId?: string,
      spawnPosition?: 'top' | 'bottom'
    ) => {
      pushHistorySnapshot();
      const start = customStart ?? currentTime;
      const dur = 3.0;
      const resolved = spawnPosition === 'top'
        ? (() => {
            const ins = insertTrack(tracksRef.current, 'sticker', 'top');
            return { tracks: ins.tracks, trackId: ins.track.id, created: true };
          })()
        : resolveTrackForPlacement(tracksRef.current, clipsRef.current, 'sticker', start, dur, {
            preferredTrackId,
          });
      if (resolved.created) setTracks(resolved.tracks);
      const clip: StickerClip = {
        id: makeId('sclip'),
        track: 'sticker',
        trackId: resolved.trackId,
        name: preset.label,
        stickerId: preset.id,
        label: preset.label,
        emoji: preset.emoji,
        badgeText: preset.badgeText,
        badgeBg: preset.badgeBg,
        badgeColor: preset.badgeColor,
        start,
        duration: dur,
        mediaStart: 0,
        opacity: 1,
        x: 50,
        y: 30,
        scale: 1,
        rotation: 0,
        animation: 'pop',
      };
      setClips((prev) => [...prev, clip]);
      setSelectedClipId(clip.id);
      if (resolved.created) notify('Lapisan Stiker baru ditambahkan di atas.');
    },
    [currentTime, pushHistorySnapshot, notify]
  );

  const handleUpdateClip = useCallback((id: string, patch: Partial<Clip>) => {
    setClips((prev) => prev.map((c) => (c.id === id ? ({ ...c, ...patch } as Clip) : c)));
  }, []);

  const handleUpdateClipPosition = useCallback((id: string, x: number, y: number) => {
    setClips((prev) => prev.map((c) => (c.id === id ? ({ ...c, x, y } as Clip) : c)));
  }, []);

  const handleMoveClip = useCallback(
    (id: string, newStart: number, targetTrackId?: string, spawnPosition?: 'top' | 'bottom') => {
      if (spawnPosition) {
        const clip = clipsRef.current.find((c) => c.id === id);
        if (!clip) return;
        const ins = insertTrack(
          tracksRef.current,
          clip.track,
          clip.track === 'audio' ? 'bottom' : 'top'
        );
        setTracks(ins.tracks);
        setClips((prev) =>
          prev.map((c) =>
            c.id === id ? ({ ...c, start: newStart, trackId: ins.track.id } as Clip) : c
          )
        );
        return;
      }

      setClips((prev) =>
        prev.map((c) => {
          if (c.id !== id) return c;
          const validTarget =
            targetTrackId &&
            tracksRef.current.some((t) => t.id === targetTrackId && t.type === c.track)
              ? targetTrackId
              : c.trackId;
          return { ...c, start: newStart, trackId: validTarget } as Clip;
        })
      );
    },
    []
  );

  const handleTrimClip = useCallback((id: string, newStart: number, newDuration: number, newMediaStart: number) => {
    setClips((prev) =>
      prev.map((c) =>
        c.id === id ? ({ ...c, start: newStart, duration: newDuration, mediaStart: newMediaStart } as Clip) : c
      )
    );
  }, []);

  const handleUpdateClipVolume = useCallback((id: string, volume: number) => {
    setClips((prev) =>
      prev.map((c) => (c.id === id && (c.track === 'audio' || c.track === 'video') ? ({ ...c, volume } as Clip) : c))
    );
  }, []);

  const handleAddTrack = useCallback(
    (
      type: TrackType,
      position: 'top' | 'bottom' | { aboveId: string } | { belowId: string } =
        type === 'audio' ? 'bottom' : 'top'
    ) => {
      setTracks((prev) => insertTrack(prev, type, position).tracks);
      const names: Record<TrackType, string> = {
        video: 'Video',
        audio: 'Audio',
        text: 'Teks',
        sticker: 'Stiker',
      };
      notify(`Trek ${names[type]} baru ditambahkan.`);
    },
    [notify]
  );

  const handleRemoveTrack = useCallback(
    (trackId: string) => {
      const target = tracksRef.current.find((t) => t.id === trackId);
      if (!target || target.isMain) return;
      const occupied = clipsRef.current.some((c) => c.trackId === trackId);
      if (occupied) {
        notify('Kosongkan trek sebelum menghapusnya.');
        return;
      }
      const sameTypeCount = tracksRef.current.filter((t) => t.type === target.type).length;
      if (target.type === 'audio' && sameTypeCount <= 1) {
        notify('Minimal harus ada 1 trek Audio.');
        return;
      }
      setTracks((prev) => prev.filter((t) => t.id !== trackId));
      notify('Trek kosong dihapus.');
    },
    [notify]
  );

  const handleReorderTrack = useCallback(
    (sourceTrackId: string, targetTrackId: string) => {
      setTracks((prev) => reorderTrackList(prev, sourceTrackId, targetTrackId));
    },
    []
  );

  const handleMoveTrackStep = useCallback((trackId: string, delta: -1 | 1) => {
    setTracks((prev) => moveTrackByDelta(prev, trackId, delta));
  }, []);

  const handleUpdateLaneState = useCallback((trackId: string, patch: Partial<TrackState>) => {
    setLaneStates((prev) => {
      const trk = tracksRef.current.find((t) => t.id === trackId);
      const base: TrackState = prev[trackId] || getDefaultTrackState(trk?.type || 'video');
      return {
        ...prev,
        [trackId]: { ...base, ...patch },
      };
    });
  }, []);

  const handleDropItemOnTimeline = useCallback(
    (
      payload: { kind: 'asset' | 'sfx' | 'text' | 'sticker'; id: string },
      dropTime: number,
      targetTrackId?: string,
      spawnPosition?: 'top' | 'bottom'
    ) => {
      if (payload.kind === 'asset') {
        const asset = assets.find((a) => a.id === payload.id);
        if (!asset) return;
        const targetTrack = targetTrackId
          ? tracksRef.current.find((t) => t.id === targetTrackId)
          : undefined;
        const asOverlay =
          asset.kind !== 'audio' &&
          (spawnPosition === 'top' || Boolean(targetTrack && targetTrack.type === 'video' && !targetTrack.isMain));
        const matchedTrackId =
          targetTrack &&
          ((asset.kind === 'audio' && targetTrack.type === 'audio') ||
            (asset.kind !== 'audio' && targetTrack.type === 'video'))
            ? targetTrack.id
            : undefined;
        addAssetToTimeline(asset, asOverlay, dropTime, matchedTrackId, spawnPosition);
      } else if (payload.kind === 'sfx') {
        const sfx = SFX_PRESETS.find((s) => s.id === payload.id);
        if (!sfx) return;
        const targetTrack = targetTrackId
          ? tracksRef.current.find((t) => t.id === targetTrackId && t.type === 'audio')
          : undefined;
        handleAddSfxToTimeline(sfx, dropTime, targetTrack?.id, spawnPosition);
      } else if (payload.kind === 'text') {
        const preset = TEXT_STYLE_PRESETS.find((p) => p.id === payload.id);
        if (!preset) return;
        const targetTrack = targetTrackId
          ? tracksRef.current.find((t) => t.id === targetTrackId && t.type === 'text')
          : undefined;
        handleAddTextPreset(preset, undefined, dropTime, targetTrack?.id, spawnPosition);
      } else if (payload.kind === 'sticker') {
        const sticker = STICKER_PRESETS.find((s) => s.id === payload.id);
        if (!sticker) return;
        const targetTrack = targetTrackId
          ? tracksRef.current.find((t) => t.id === targetTrackId && t.type === 'sticker')
          : undefined;
        handleAddSticker(sticker, dropTime, targetTrack?.id, spawnPosition);
      }
    },
    [assets, addAssetToTimeline, handleAddSfxToTimeline, handleAddTextPreset, handleAddSticker]
  );

  const handleApplyTransition = useCallback(
    (type: TransitionType, applyAll: boolean) => {
      pushHistorySnapshot();
      if (applyAll) {
        setClips((prev) =>
          prev.map((c) => (c.track === 'video' ? { ...c, transitionIn: type } : c))
        );
        notify('Transisi diterapkan ke semua klip video.');
      } else if (selectedClipId) {
        const target = clipsRef.current.find((c) => c.id === selectedClipId);
        if (target && target.track === 'video') {
          setClips((prev) =>
            prev.map((c) => (c.id === selectedClipId ? ({ ...c, transitionIn: type } as Clip) : c))
          );
        } else {
          notify('Pilih klip video terlebih dahulu.');
        }
      } else {
        notify('Pilih klip video terlebih dahulu.');
      }
    },
    [selectedClipId, pushHistorySnapshot, notify]
  );

  const handleApplyFilter = useCallback(
    (filterId: FilterPresetId) => {
      if (!selectedClipId) {
        notify('Pilih klip video/gambar terlebih dahulu.');
        return;
      }
      const preset = FILTER_PRESETS.find((f) => f.id === filterId);
      if (!preset) return;
      pushHistorySnapshot();
      setClips((prev) =>
        prev.map((c) => {
          if (c.id !== selectedClipId || c.track !== 'video') return c;
          return {
            ...c,
            filterPreset: filterId,
            adjustments: { ...DEFAULT_ADJUSTMENTS, ...preset.adjustments },
          };
        })
      );
    },
    [selectedClipId, pushHistorySnapshot, notify]
  );

  const handleApplyEffect = useCallback(
    (effectId: VideoEffectId) => {
      if (!selectedClipId) {
        notify('Pilih klip video/gambar terlebih dahulu.');
        return;
      }
      pushHistorySnapshot();
      setClips((prev) =>
        prev.map((c) => (c.id === selectedClipId && c.track === 'video' ? { ...c, effect: effectId } : c))
      );
    },
    [selectedClipId, pushHistorySnapshot, notify]
  );

  const handleApplyTextStyleToAll = useCallback(
    (src: TextClip) => {
      pushHistorySnapshot();
      setClips((prev) =>
        prev.map((c) =>
          c.track === 'text'
            ? {
                ...c,
                fontFamily: src.fontFamily,
                fontSize: src.fontSize,
                fontWeight: src.fontWeight,
                color: src.color,
                backgroundColor: src.backgroundColor,
                backgroundOpacity: src.backgroundOpacity,
                backgroundPadding: src.backgroundPadding,
                borderRadius: src.borderRadius,
                strokeColor: src.strokeColor,
                strokeWidth: src.strokeWidth,
                shadow: src.shadow,
                align: src.align,
                uppercase: src.uppercase,
                italic: src.italic,
                underline: src.underline,
                letterSpacing: src.letterSpacing,
                lineHeight: src.lineHeight,
                textCase: src.textCase,
                bubbleId: src.bubbleId,
                textEffectId: src.textEffectId,
                animation: src.animation,
                animationDuration: src.animationDuration,
                animationOut: src.animationOut,
                animationOutDuration: src.animationOutDuration,
                animationLoop: src.animationLoop,
              }
            : c
        )
      );
      notify('Gaya teks diterapkan ke semua subtitle.');
    },
    [pushHistorySnapshot, notify]
  );

  const handleSplitAtPlayhead = useCallback(() => {
    const t = currentTime;
    const candidate =
      (selectedClipId ? clipsRef.current.find((c) => c.id === selectedClipId && t > c.start + 0.15 && t < c.start + c.duration - 0.15) : null) ||
      clipsRef.current.find((c) => c.track === 'video' && t > c.start + 0.15 && t < c.start + c.duration - 0.15) ||
      clipsRef.current.find((c) => t > c.start + 0.15 && t < c.start + c.duration - 0.15);

    if (!candidate) {
      notify('Geser playhead ke bagian tengah klip yang ingin dipotong.');
      return;
    }

    pushHistorySnapshot();
    const leftDur = t - candidate.start;
    const rightDur = candidate.duration - leftDur;
    const speed = 'speed' in candidate ? candidate.speed || 1 : 1;

    const leftPart: Clip = { ...candidate, duration: leftDur };
    const rightPart: Clip = {
      ...candidate,
      id: makeId(candidate.track),
      start: t,
      duration: rightDur,
      mediaStart: candidate.mediaStart + leftDur * speed,
      ...(candidate.track === 'video' ? { transitionIn: 'none' as TransitionType } : {}),
    } as Clip;

    setClips((prev) => prev.flatMap((c) => (c.id === candidate.id ? [leftPart, rightPart] : [c])));
    setSelectedClipId(rightPart.id);
    notify('Klip berhasil dipotong di posisi playhead.');
  }, [currentTime, selectedClipId, pushHistorySnapshot, notify]);

  const handleDuplicateClip = useCallback(
    (id: string) => {
      const target = clipsRef.current.find((c) => c.id === id);
      if (!target) return;
      pushHistorySnapshot();
      const dupStart = target.start + target.duration + 0.1;
      const resolved = resolveTrackForPlacement(
        tracksRef.current,
        clipsRef.current,
        target.track,
        dupStart,
        target.duration,
        { preferredTrackId: target.trackId }
      );
      if (resolved.created) setTracks(resolved.tracks);
      const copy: Clip = {
        ...target,
        id: makeId(target.track),
        trackId: resolved.trackId,
        start: dupStart,
      };
      setClips((prev) => [...prev, copy]);
      setSelectedClipId(copy.id);
    },
    [pushHistorySnapshot]
  );

  const handleDeleteClip = useCallback(
    (id: string) => {
      pushHistorySnapshot();
      setClips((prev) => prev.filter((c) => c.id !== id));
      if (selectedClipId === id) setSelectedClipId(null);
    },
    [selectedClipId, pushHistorySnapshot]
  );

  const handleExtractAudio = useCallback(() => {
    if (!selectedClip || selectedClip.track !== 'video') return;
    const asset = assetMap.get(selectedClip.assetId);
    if (!asset || asset.kind !== 'video') return;
    pushHistorySnapshot();
    const resolved = resolveTrackForPlacement(
      tracksRef.current,
      clipsRef.current,
      'audio',
      selectedClip.start,
      selectedClip.duration
    );
    if (resolved.created) setTracks(resolved.tracks);
    const extracted: AudioClip = {
      id: makeId('aclip'),
      track: 'audio',
      trackId: resolved.trackId,
      name: `Audio · ${selectedClip.name}`,
      assetId: asset.id,
      start: selectedClip.start,
      duration: selectedClip.duration,
      mediaStart: selectedClip.mediaStart,
      opacity: 1,
      volume: selectedClip.volume,
      muted: false,
      speed: selectedClip.speed,
      fadeIn: selectedClip.fadeIn,
      fadeOut: selectedClip.fadeOut,
    };
    setClips((prev) => [
      ...prev.map((c) => (c.id === selectedClip.id && c.track === 'video' ? { ...c, muted: true } : c)),
      extracted,
    ]);
    setSelectedClipId(extracted.id);
    notify('Audio berhasil dipisahkan ke jalur Audio.');
  }, [selectedClip, assetMap, pushHistorySnapshot, notify]);

  const handleAddMarker = useCallback(() => {
    setMarkers((prev) => [
      ...prev,
      { id: makeId('mk'), time: currentTime, label: `Penanda ${prev.length + 1}`, color: '#F59E0B' },
    ]);
    notify('Penanda ditambahkan di playhead.');
  }, [currentTime, notify]);

  const handleDeleteLeft = useCallback(() => {
    const candidate = selectedClipId ? clipsRef.current.find((c) => c.id === selectedClipId) : null;
    if (!candidate) {
      notify('Pilih klip yang ingin dipangkas terlebih dahulu.');
      return;
    }
    if (currentTime <= candidate.start + 0.1 || currentTime >= candidate.start + candidate.duration - 0.1) {
      notify('Geser playhead ke tengah klip untuk menghapus bagian kiri.');
      return;
    }
    pushHistorySnapshot();
    const trimDelta = currentTime - candidate.start;
    const speed = 'speed' in candidate ? candidate.speed || 1 : 1;
    setClips((prev) =>
      prev.map((c) =>
        c.id === candidate.id
          ? ({
              ...c,
              start: currentTime,
              duration: Math.max(0.25, c.duration - trimDelta),
              mediaStart: c.mediaStart + trimDelta * speed,
            } as Clip)
          : c
      )
    );
    notify('Bagian kiri klip dihapus.');
  }, [selectedClipId, currentTime, pushHistorySnapshot, notify]);

  const handleDeleteRight = useCallback(() => {
    const candidate = selectedClipId ? clipsRef.current.find((c) => c.id === selectedClipId) : null;
    if (!candidate) {
      notify('Pilih klip yang ingin dipangkas terlebih dahulu.');
      return;
    }
    if (currentTime <= candidate.start + 0.1 || currentTime >= candidate.start + candidate.duration - 0.1) {
      notify('Geser playhead ke tengah klip untuk menghapus bagian kanan.');
      return;
    }
    pushHistorySnapshot();
    const nextDur = Math.max(0.25, currentTime - candidate.start);
    setClips((prev) =>
      prev.map((c) => (c.id === candidate.id ? ({ ...c, duration: nextDur } as Clip) : c))
    );
    notify('Bagian kanan klip dihapus.');
  }, [selectedClipId, currentTime, pushHistorySnapshot, notify]);

  const handleFreezeFrame = useCallback(() => {
    if (!selectedClip || selectedClip.track !== 'video') {
      notify('Pilih klip video terlebih dahulu.');
      return;
    }
    try {
      const c = document.createElement('canvas');
      c.width = settings.width || 1280;
      c.height = settings.height || 720;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      renderCompositionFrame({
        ctx,
        width: c.width,
        height: c.height,
        time: currentTime,
        backgroundColor: settings.backgroundColor,
        clips: [selectedClip],
        assets: assetMap,
        mediaCache: mediaCacheRef.current,
        isPlaying: false,
        selectedClipId: null,
        showSafeGuides: false,
      });
      const dataUrl = c.toDataURL('image/png');
      const freezeAsset: MediaAsset = {
        id: makeId('freeze'),
        name: `Freeze · ${selectedClip.name}`,
        kind: 'image',
        url: dataUrl,
        duration: 2.5,
        width: c.width,
        height: c.height,
        thumbnailUrl: dataUrl,
      };
      setAssets((prev) => [...prev, freezeAsset]);
      pushHistorySnapshot();
      const resolved = resolveTrackForPlacement(
        tracksRef.current,
        clipsRef.current,
        'video',
        currentTime,
        2.5,
        { preferOverlay: true }
      );
      if (resolved.created) setTracks(resolved.tracks);
      const freezeClip: VideoClip = {
        ...selectedClip,
        id: makeId('vclip'),
        trackId: resolved.trackId,
        name: freezeAsset.name,
        assetId: freezeAsset.id,
        start: currentTime,
        duration: 2.5,
        mediaStart: 0,
        muted: true,
        transitionIn: 'none',
        transitionOut: 'none',
      };
      setClips((prev) => [...prev, freezeClip]);
      setSelectedClipId(freezeClip.id);
      notify('Freeze frame (2.5d) ditambahkan di playhead.');
    } catch {
      notify('Gagal mengambil freeze frame dari video ini.');
    }
  }, [selectedClip, settings, currentTime, assetMap, pushHistorySnapshot, notify]);

  const handleToggleReverse = useCallback(() => {
    if (!selectedClip || selectedClip.track !== 'video') return;
    pushHistorySnapshot();
    const next = !(selectedClip as VideoClip).reversed;
    setClips((prev) =>
      prev.map((c) => (c.id === selectedClip.id && c.track === 'video' ? { ...c, reversed: next } : c))
    );
    notify(next ? 'Mode Reverse diaktifkan.' : 'Mode Reverse dimatikan.');
  }, [selectedClip, pushHistorySnapshot, notify]);

  const handleToggleMirror = useCallback(() => {
    if (!selectedClip || selectedClip.track !== 'video') return;
    pushHistorySnapshot();
    const next = !(selectedClip as VideoClip).flipH;
    setClips((prev) =>
      prev.map((c) => (c.id === selectedClip.id && c.track === 'video' ? { ...c, flipH: next } : c))
    );
    notify(next ? 'Mirror horizontal aktif.' : 'Mirror dimatikan.');
  }, [selectedClip, pushHistorySnapshot, notify]);

  const handleRotate90 = useCallback(() => {
    if (!selectedClip || selectedClip.track !== 'video') return;
    pushHistorySnapshot();
    const nextRot = (((selectedClip as VideoClip).rotation || 0) + 90) % 360;
    setClips((prev) =>
      prev.map((c) => (c.id === selectedClip.id && c.track === 'video' ? { ...c, rotation: nextRot } : c))
    );
    notify(`Rotasi klip: ${nextRot}°`);
  }, [selectedClip, pushHistorySnapshot, notify]);

  const handleResetCropTransform = useCallback(() => {
    if (!selectedClip || selectedClip.track === 'audio') return;
    pushHistorySnapshot();
    if (selectedClip.track === 'video') {
      setClips((prev) =>
        prev.map((c) =>
          c.id === selectedClip.id && c.track === 'video'
            ? { ...c, scale: 1, scaleX: 1, scaleY: 1, uniformScale: true, x: 0, y: 0, rotation: 0, flipH: false, flipV: false }
            : c
        )
      );
    } else {
      setClips((prev) =>
        prev.map((c) =>
          c.id === selectedClip.id
            ? ({ ...c, x: 50, y: c.track === 'text' ? 50 : 30, rotation: 0, scale: 1 } as Clip)
            : c
        )
      );
    }
    notify('Posisi dan skala klip direset.');
  }, [selectedClip, pushHistorySnapshot, notify]);

  const handleUpdateAspectRatio = useCallback(
    (ratio: AspectRatioId, customSize?: { width: number; height: number }) => {
      if (ratio === 'original') {
        const firstVid = clipsRef.current.find((c): c is VideoClip => c.track === 'video');
        const asset = firstVid ? assets.find((a) => a.id === firstVid.assetId) : undefined;
        const w = asset?.width && asset.width > 0 ? Math.min(1920, asset.width) : 1280;
        const h = asset?.height && asset.height > 0 ? Math.min(1920, asset.height) : 720;
        setSettings((s) => ({ ...s, aspectRatio: 'original', width: w, height: h }));
        notify(`Rasio disesuaikan ke Original (${w}×${h}).`);
        return;
      }
      if (ratio === 'custom' && customSize) {
        setSettings((s) => ({
          ...s,
          aspectRatio: 'custom',
          width: customSize.width,
          height: customSize.height,
        }));
        notify(`Rasio custom diterapkan (${customSize.width}×${customSize.height}).`);
        return;
      }
      const found = ASPECT_RATIOS.find((r) => r.id === ratio);
      if (!found) return;
      setSettings((s) => ({ ...s, aspectRatio: ratio, width: found.width, height: found.height }));
    },
    [assets, notify]
  );

  // Keyboard shortcuts
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.tagName === 'SELECT' || target.isContentEditable);
      if (isInput || exportOpen) return;

      if (e.code === 'Space') {
        e.preventDefault();
        handleTogglePlay();
      } else if (e.key.toLowerCase() === 's' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleSplitAtPlayhead();
      } else if (e.key.toLowerCase() === 'q' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleDeleteLeft();
      } else if (e.key.toLowerCase() === 'w' && !e.ctrlKey && !e.metaKey) {
        e.preventDefault();
        handleDeleteRight();
      } else if ((e.key === 'Delete' || e.key === 'Backspace') && selectedClipId) {
        e.preventDefault();
        handleDeleteClip(selectedClipId);
      } else if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z' && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if ((e.ctrlKey || e.metaKey) && (e.key.toLowerCase() === 'y' || (e.shiftKey && e.key.toLowerCase() === 'z'))) {
        e.preventDefault();
        handleRedo();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handleSeek(currentTime - 1 / settings.fps);
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleSeek(currentTime + 1 / settings.fps);
      } else if (e.key === 'Home') {
        e.preventDefault();
        handleSeek(0);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [exportOpen, selectedClipId, currentTime, settings.fps, handleTogglePlay, handleSplitAtPlayhead, handleDeleteLeft, handleDeleteRight, handleDeleteClip, handleUndo, handleRedo, handleSeek]);

  return (
    <div
      className="h-screen w-screen overflow-hidden flex flex-col bg-[#0B0D11] text-slate-100"
      onDragOver={(e) => {
        e.preventDefault();
        setDraggingFiles(true);
      }}
      onDragLeave={(e) => {
        if (e.currentTarget.contains(e.relatedTarget as Node)) return;
        setDraggingFiles(false);
      }}
      onDrop={(e) => {
        e.preventDefault();
        setDraggingFiles(false);
        if (e.dataTransfer.files?.length) {
          handleImportFiles(e.dataTransfer.files);
        }
      }}
    >
      <TopBar
        settings={settings}
        onUpdateTitle={(title) => setSettings((s) => ({ ...s, title }))}
        savedLabel={savedLabel}
        historyCount={historyList.length}
        leftPanelWidth={panelSizes.left}
        rightPanelWidth={panelSizes.right}
        onOpenHistory={() => {
          setIsPlaying(false);
          listProjectHistory().then(setHistoryList);
          setHistoryOpen(true);
        }}
        onManualSave={handleManualSave}
        onOpenExport={() => {
          setIsPlaying(false);
          setExportOpen(true);
        }}
      />

      {/* Main 3-Column Resizable Studio Workspace */}
      <main className="flex-1 min-h-0 flex overflow-hidden">
        <div style={{ width: panelSizes.left }} className="shrink-0 flex min-h-0">
          <AssetPanel
          activeTab={activeTab}
          onChangeTab={setActiveTab}
          assets={assets}
          clips={clips}
          selectedClip={selectedClip}
          currentTime={currentTime}
          onImportFiles={handleImportFiles}
          onAddAssetToTimeline={addAssetToTimeline}
          onAddTextPreset={handleAddTextPreset}
          onAddCaptionChunks={handleAddCaptionChunks}
          onUpdateClip={handleUpdateClip}
          onDeleteClip={handleDeleteClip}
          onSeek={handleSeek}
          onAddSfxToTimeline={handleAddSfxToTimeline}
          onPreviewSfx={handlePreviewSfx}
          onVoiceoverRecorded={handleVoiceoverRecorded}
          onApplyTransition={handleApplyTransition}
          onApplyFilter={handleApplyFilter}
          onApplyEffect={handleApplyEffect}
          onAddSticker={handleAddSticker}
          eyedropperActive={eyedropperActive}
          onToggleEyedropper={() => {
            if (!selectedClip || selectedClip.track !== 'video') {
              notify('Pilih klip video/gambar terlebih dahulu.');
              return;
            }
            setIsPlaying(false);
            setEyedropperActive((prev) => !prev);
          }}
          onNotify={notify}
        />
        </div>

        {/* Draggable Left Splitter */}
        <div
          role="separator"
          aria-orientation="vertical"
          title="Seret untuk mengatur lebar panel kiri (klik ganda reset)"
          onPointerDown={(e) => startPanelResize(e, 'left')}
          onDoubleClick={() => {
            const next = { ...panelSizes, left: DEFAULT_LEFT_W };
            setPanelSizes(next);
            persistPanelSizes(next);
          }}
          className={`w-[5px] -mx-[2px] shrink-0 cursor-col-resize z-30 transition-colors ${
            activeResizer === 'left' ? 'bg-teal-400' : 'bg-transparent hover:bg-teal-400/70'
          }`}
        />

        <PreviewMonitor
          settings={settings}
          clips={visibleClips}
          assets={assetMap}
          mediaCache={mediaCacheRef.current}
          currentTime={currentTime}
          totalDuration={totalDuration}
          isPlaying={isPlaying}
          loop={loop}
          muted={muted}
          selectedClipId={selectedClipId}
          trackOrder={trackOrder}
          eyedropperActive={eyedropperActive}
          onEyedropperPick={(hex) => {
            if (selectedClip && selectedClip.track === 'video') {
              pushHistorySnapshot();
              handleUpdateClip(selectedClip.id, {
                chromaKey: { ...selectedClip.chromaKey, enabled: true, color: hex },
              });
              notify(`Warna screen dipilih: ${hex}`);
            }
            setEyedropperActive(false);
          }}
          onEyedropperCancel={() => setEyedropperActive(false)}
          onTogglePlay={handleTogglePlay}
          onSeek={handleSeek}
          onToggleLoop={() => setLoop((l) => !l)}
          onToggleMute={() => setMuted((m) => !m)}
          onSelectClip={setSelectedClipId}
          onUpdateClipPosition={handleUpdateClipPosition}
          onUpdateAspectRatio={handleUpdateAspectRatio}
          onNotify={notify}
        />

        {/* Draggable Right Splitter */}
        <div
          role="separator"
          aria-orientation="vertical"
          title="Seret untuk mengatur lebar panel kanan (klik ganda reset)"
          onPointerDown={(e) => startPanelResize(e, 'right')}
          onDoubleClick={() => {
            const next = { ...panelSizes, right: DEFAULT_RIGHT_W };
            setPanelSizes(next);
            persistPanelSizes(next);
          }}
          className={`hidden md:block w-[5px] -mx-[2px] shrink-0 cursor-col-resize z-30 transition-colors ${
            activeResizer === 'right' ? 'bg-teal-400' : 'bg-transparent hover:bg-teal-400/70'
          }`}
        />

        <div style={{ width: panelSizes.right }} className="hidden md:flex shrink-0 min-h-0">
          <InspectorPanel
          selectedClip={selectedClip}
          settings={settings}
          eyedropperActive={eyedropperActive}
          onToggleEyedropper={() => {
            if (!selectedClip || selectedClip.track !== 'video') {
              notify('Pilih klip video/gambar terlebih dahulu.');
              return;
            }
            setIsPlaying(false);
            setEyedropperActive((prev) => !prev);
          }}
          onUpdateClip={handleUpdateClip}
          onDuplicateClip={handleDuplicateClip}
          onDeleteClip={handleDeleteClip}
          onApplyTextStyleToAll={handleApplyTextStyleToAll}
          onApplyColorToAll={(src) => {
            pushHistorySnapshot();
            setClips((prev) =>
              prev.map((c) =>
                c.track === 'video'
                  ? { ...c, filterPreset: src.filterPreset, adjustments: { ...src.adjustments } }
                  : c
              )
            );
            notify('Pengaturan warna diterapkan ke semua klip video.');
          }}
          onUpdateSettings={(patch) => setSettings((s) => ({ ...s, ...patch }))}
          onLoadDemo={() => {
            pushHistorySnapshot();
            setTracks(createDefaultTracks());
            setLaneStates({});
            setClips(buildDemoClips());
            setCurrentTime(0);
            setSelectedClipId('demo_v1');
            notify('Proyek contoh berhasil dimuat ulang.');
          }}
          onClearProject={() => {
            pushHistorySnapshot();
            setTracks(createDefaultTracks());
            setLaneStates({});
            setClips([]);
            setMarkers([]);
            setSelectedClipId(null);
            setCurrentTime(0);
            notify('Timeline dikosongkan.');
          }}
        />
        </div>
      </main>

      {/* Draggable Horizontal Splitter (Video Preview <-> Timeline) */}
      <div
        role="separator"
        aria-orientation="horizontal"
        title="Seret naik/turun untuk mengatur tinggi panel video dan timeline (klik ganda reset)"
        onPointerDown={(e) => startPanelResize(e, 'timeline')}
        onDoubleClick={() => {
          const next = { ...panelSizes, timeline: DEFAULT_TIMELINE_H };
          setPanelSizes(next);
          persistPanelSizes(next);
        }}
        className={`h-[5px] -my-[2px] shrink-0 cursor-row-resize z-30 transition-colors ${
          activeResizer === 'timeline' ? 'bg-teal-400' : 'bg-transparent hover:bg-teal-400/70'
        }`}
      />

      {/* Bottom Multi-Track Timeline */}
      <Timeline
        clips={clips}
        tracks={tracks}
        assets={assetMap}
        markers={markers}
        currentTime={currentTime}
        totalDuration={totalDuration}
        selectedClipId={selectedClipId}
        laneStates={laneStates}
        coverImageUrl={settings.coverImageUrl}
        customHeight={panelSizes.timeline}
        onAddTrack={handleAddTrack}
        onRemoveTrack={handleRemoveTrack}
        onReorderTrack={handleReorderTrack}
        onMoveTrackStep={handleMoveTrackStep}
        onUpdateLaneState={handleUpdateLaneState}
        onOpenCover={() => {
          setIsPlaying(false);
          setCoverOpen(true);
        }}
        onSelectClip={setSelectedClipId}
        onSeek={handleSeek}
        canUndo={historyPast.length > 0}
        canRedo={historyFuture.length > 0}
        onUndo={handleUndo}
        onRedo={handleRedo}
        onSplitAtPlayhead={handleSplitAtPlayhead}
        onDeleteLeft={handleDeleteLeft}
        onDeleteRight={handleDeleteRight}
        onFreezeFrame={handleFreezeFrame}
        onToggleReverse={handleToggleReverse}
        onToggleMirror={handleToggleMirror}
        onRotate90={handleRotate90}
        onResetCropTransform={handleResetCropTransform}
        onDuplicateSelected={() => selectedClipId && handleDuplicateClip(selectedClipId)}
        onDeleteSelected={() => selectedClipId && handleDeleteClip(selectedClipId)}
        onExtractAudio={handleExtractAudio}
        onAddMarker={handleAddMarker}
        onRemoveMarker={(id) => setMarkers((prev) => prev.filter((m) => m.id !== id))}
        onMoveClip={handleMoveClip}
        onTrimClip={handleTrimClip}
        onUpdateClipVolume={handleUpdateClipVolume}
        onDropItem={handleDropItemOnTimeline}
        onCommitHistory={handleCommitHistory}
      />

      <CoverModal
        open={coverOpen}
        onClose={() => setCoverOpen(false)}
        settings={settings}
        clips={visibleClips}
        assets={assetMap}
        mediaCache={mediaCacheRef.current}
        currentTime={currentTime}
        trackOrder={trackOrder}
        onSetCover={(dataUrl) => {
          setSettings((s) => ({ ...s, coverImageUrl: dataUrl }));
          notify(dataUrl ? 'Cover proyek diperbarui.' : 'Cover proyek dihapus.');
        }}
      />

      <ExportModal
        open={exportOpen}
        onClose={() => setExportOpen(false)}
        settings={settings}
        clips={visibleClips}
        assets={assetMap}
        mediaCache={mediaCacheRef.current}
        totalDuration={totalDuration}
        trackOrder={trackOrder}
        onExportComplete={() => {
          void saveCurrentProjectToHistory(false, true);
        }}
      />

      <HistoryModal
        open={historyOpen}
        onClose={() => setHistoryOpen(false)}
        projects={historyList}
        activeProjectId={activeProjectId}
        onSaveCurrent={(saveAsNew) => {
          void saveCurrentProjectToHistory(saveAsNew, false);
        }}
        onLoadProject={(id) => {
          void handleLoadProjectFromHistory(id);
        }}
        onDuplicateProject={(id) => {
          void handleDuplicateHistoryProject(id);
        }}
        onDeleteProject={(id) => {
          void handleDeleteHistoryProject(id);
        }}
      />

      {/* Global Drag & Drop Overlay */}
      {draggingFiles && (
        <div className="fixed inset-0 z-50 bg-teal-500/10 border-2 border-dashed border-teal-400 backdrop-blur-[2px] flex items-center justify-center pointer-events-none">
          <div className="px-6 py-4 rounded-xl bg-[#12151C] border border-teal-500/60 shadow-2xl text-center">
            <p className="text-sm font-semibold text-teal-300">Lepaskan file di sini</p>
            <p className="text-xs text-slate-400 mt-1">Video, gambar, atau audio akan ditambahkan ke proyek</p>
          </div>
        </div>
      )}

      {/* Subtle Toast Feedback */}
      {toast && (
        <div className="fixed bottom-[262px] left-1/2 -translate-x-1/2 z-40 px-4 py-2 rounded-lg bg-[#1A1F2C] border border-[#2F3A4E] shadow-xl text-xs font-medium text-slate-100 pointer-events-none">
          {toast}
        </div>
      )}
    </div>
  );
}
