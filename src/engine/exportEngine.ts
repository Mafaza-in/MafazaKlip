import { AudioClip, Clip, ExportOptions, MediaAsset, ProjectSettings, VideoClip } from '../types/editor';
import { TimelineAudioMixer } from './audioEngine';
import { MediaCacheEntry, renderCompositionFrame } from './canvasRenderer';

export function getSupportedExportMime(preferred: 'auto' | 'webm' | 'mp4'): { mimeType: string; ext: 'mp4' | 'webm' } {
  const mp4Candidates = ['video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4'];
  const webmCandidates = ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm'];

  const pick = (list: string[]) => list.find((m) => typeof MediaRecorder !== 'undefined' && MediaRecorder.isTypeSupported(m));

  if (preferred === 'mp4') {
    const m = pick(mp4Candidates);
    if (m) return { mimeType: m, ext: 'mp4' };
  }
  if (preferred === 'webm') {
    const w = pick(webmCandidates);
    if (w) return { mimeType: w, ext: 'webm' };
  }
  const autoMp4 = pick(mp4Candidates);
  if (autoMp4) return { mimeType: autoMp4, ext: 'mp4' };
  const autoWebm = pick(webmCandidates);
  return { mimeType: autoWebm || 'video/webm', ext: 'webm' };
}

export interface ExportRunParams {
  settings: ProjectSettings;
  options: ExportOptions;
  clips: Clip[];
  assets: Map<string, MediaAsset>;
  mediaCache: Map<string, MediaCacheEntry>;
  totalDuration: number;
  trackOrder?: string[];
  previewCanvas?: HTMLCanvasElement | null;
  onProgress: (percent: number, elapsedSec: number) => void;
  signal: AbortSignal;
}

export async function exportTimelineVideo(params: ExportRunParams): Promise<{ blob: Blob; ext: 'mp4' | 'webm' }> {
  const { settings, options, clips, assets, mediaCache, totalDuration, trackOrder, previewCanvas, onProgress, signal } = params;

  const baseHeight = options.resolution === '1080p' ? 1080 : 720;
  const aspect = settings.width / Math.max(1, settings.height);
  const outHeight = Math.round(baseHeight / 2) * 2;
  const outWidth = Math.round((baseHeight * aspect) / 2) * 2;

  const offCanvas = document.createElement('canvas');
  offCanvas.width = outWidth;
  offCanvas.height = outHeight;
  const ctx = offCanvas.getContext('2d');
  if (!ctx) throw new Error('Canvas tidak tersedia untuk export.');

  // Prepare audio mixer routed exclusively to MediaStreamDestination (silent during export)
  const mixer = new TimelineAudioMixer();
  const audioDest = mixer.getStreamDestination();
  const videoStream = offCanvas.captureStream(options.fps);

  const combinedStream = new MediaStream();
  videoStream.getVideoTracks().forEach((t) => combinedStream.addTrack(t));
  audioDest.stream.getAudioTracks().forEach((t) => combinedStream.addTrack(t));

  const { mimeType, ext } = getSupportedExportMime(options.format);
  const videoBitsPerSecond = options.quality === 'high' ? 8_000_000 : 4_000_000;

  const recorder = new MediaRecorder(combinedStream, {
    mimeType,
    videoBitsPerSecond,
  });

  const chunks: BlobPart[] = [];
  recorder.ondataavailable = (ev) => {
    if (ev.data && ev.data.size > 0) chunks.push(ev.data);
  };

  const stopPromise = new Promise<Blob>((resolve, reject) => {
    recorder.onstop = () => {
      resolve(new Blob(chunks, { type: mimeType }));
    };
    recorder.onerror = () => {
      reject(new Error('Terjadi gangguan saat merekam video export.'));
    };
  });

  // Sync any real HTMLVideoElement sources to start
  const videoClips = clips.filter((c): c is VideoClip => c.track === 'video');
  const audioClips = clips.filter((c): c is AudioClip => c.track === 'audio');

  recorder.start(250);
  await mixer.schedulePlayback(0, audioClips, videoClips, assets, false);

  const duration = Math.max(1, totalDuration);
  const startWall = performance.now();
  const previewCtx = previewCanvas?.getContext('2d');

  await new Promise<void>((resolve, reject) => {
    let rafId = 0;

    const cleanup = () => {
      cancelAnimationFrame(rafId);
      mixer.stopAll();
      // Pause video elements touched during export
      mediaCache.forEach((entry) => {
        if (entry.video && !entry.video.paused) {
          entry.video.pause();
        }
      });
    };

    const onAbort = () => {
      cleanup();
      if (recorder.state !== 'inactive') recorder.stop();
      reject(new DOMException('Export dibatalkan.', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });

    const tick = () => {
      if (signal.aborted) return;
      const elapsed = (performance.now() - startWall) / 1000;
      const t = Math.min(duration, elapsed);

      // Sync video elements to exact timeline time
      for (const vc of videoClips) {
        const asset = assets.get(vc.assetId);
        if (!asset || asset.kind !== 'video') continue;
        const entry = mediaCache.get(asset.id);
        if (!entry?.video) continue;
        const v = entry.video;
        const isActive = t >= vc.start && t < vc.start + vc.duration;
        if (isActive) {
          const target = Math.max(0, vc.mediaStart + (t - vc.start) * (vc.speed || 1));
          v.muted = true;
          v.playbackRate = Math.max(0.25, Math.min(4, vc.speed || 1));
          if (Math.abs(v.currentTime - target) > 0.25) {
            try {
              v.currentTime = target;
            } catch {
              // ignore seek race
            }
          }
          if (v.paused) {
            v.play().catch(() => {});
          }
        } else if (!v.paused) {
          v.pause();
        }
      }

      renderCompositionFrame({
        ctx,
        width: outWidth,
        height: outHeight,
        time: t,
        backgroundColor: settings.backgroundColor,
        clips,
        assets,
        mediaCache,
        isPlaying: true,
        selectedClipId: null,
        showSafeGuides: false,
        trackOrder,
      });

      if (previewCanvas && previewCtx) {
        previewCtx.clearRect(0, 0, previewCanvas.width, previewCanvas.height);
        previewCtx.drawImage(offCanvas, 0, 0, previewCanvas.width, previewCanvas.height);
      }

      onProgress(Math.min(100, (t / duration) * 100), elapsed);

      if (elapsed >= duration) {
        signal.removeEventListener('abort', onAbort);
        cleanup();
        setTimeout(() => {
          if (recorder.state !== 'inactive') recorder.stop();
          resolve();
        }, 120);
        return;
      }

      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);
  });

  const blob = await stopPromise;
  return { blob, ext };
}
