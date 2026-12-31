import { Clip, TimelineTrack, TrackState, TrackType } from '../types/editor';
import { makeId } from './format';

export const MAIN_VIDEO_TRACK_ID = 'trk_video_main';

export function createDefaultTracks(): TimelineTrack[] {
  return [
    { id: 'trk_text_1', type: 'text' },
    { id: 'trk_sticker_1', type: 'sticker' },
    { id: MAIN_VIDEO_TRACK_ID, type: 'video', isMain: true },
    { id: 'trk_audio_1', type: 'audio' },
    { id: 'trk_audio_2', type: 'audio' },
  ];
}

export function getDefaultTrackState(type: TrackType): TrackState {
  return {
    locked: false,
    hidden: false,
    muted: false,
    height: 'default',
    waveformSize: 'default',
    waveformPct: type === 'audio' ? 60 : 30,
  };
}

export function makeTrack(type: TrackType, isMain = false): TimelineTrack {
  return {
    id: isMain ? MAIN_VIDEO_TRACK_ID : makeId(`trk_${type}`),
    type,
    isMain: isMain || undefined,
  };
}

/**
 * Ensures visual tracks stay in the top section (free interleaved order of video/text/sticker)
 * and audio tracks stay cleanly below them in the bottom section.
 */
export function normalizeTrackOrder(tracks: TimelineTrack[]): TimelineTrack[] {
  const visuals: TimelineTrack[] = [];
  const audios: TimelineTrack[] = [];
  const seen = new Set<string>();

  for (const t of tracks) {
    if (!t || seen.has(t.id)) continue;
    seen.add(t.id);
    if (t.type === 'audio') audios.push(t);
    else visuals.push(t);
  }

  // Ensure at least one main video track exists
  const hasMainVideo = visuals.some((t) => t.type === 'video' && t.isMain);
  if (!hasMainVideo) {
    const firstVideoIdx = visuals.map((t) => t.type).lastIndexOf('video');
    if (firstVideoIdx >= 0) {
      visuals[firstVideoIdx] = { ...visuals[firstVideoIdx], isMain: true };
    } else {
      visuals.push(makeTrack('video', true));
    }
  }

  // Ensure at least one audio track exists
  if (audios.length === 0) {
    audios.push({ id: 'trk_audio_1', type: 'audio' });
  }

  return [...visuals, ...audios];
}

/**
 * Migrates older clips (that only had `laneIndex`) into unified `trackId` references
 * and ensures every clip belongs to a valid track in the returned `tracks` array.
 */
export function ensureTracksForClips(
  existingTracks: TimelineTrack[] | undefined,
  rawClips: Clip[]
): { tracks: TimelineTrack[]; clips: Clip[] } {
  const tracks = normalizeTrackOrder(
    existingTracks && existingTracks.length > 0 ? [...existingTracks] : createDefaultTracks()
  );

  const trackById = new Map<string, TimelineTrack>();
  for (const t of tracks) trackById.set(t.id, t);

  // Map (type, laneIndex) -> trackId for legacy migration
  const laneToTrackId = new Map<string, string>();
  const ensureLaneTrack = (type: TrackType, laneIndex: number): string => {
    const key = `${type}:${laneIndex}`;
    const cached = laneToTrackId.get(key);
    if (cached && trackById.has(cached)) return cached;

    if (laneIndex === 0) {
      const candidates = tracks.filter((t) => t.type === type);
      const chosen =
        (type === 'video' ? candidates.find((t) => t.isMain) : undefined) ||
        candidates[candidates.length - 1];
      if (chosen) {
        laneToTrackId.set(key, chosen.id);
        return chosen.id;
      }
    }

    const newTrk = makeTrack(type, type === 'video' && laneIndex === 0);
    trackById.set(newTrk.id, newTrk);
    if (type === 'audio') {
      tracks.push(newTrk);
    } else {
      // Insert overlays at the top of the visual stack
      tracks.unshift(newTrk);
    }
    laneToTrackId.set(key, newTrk.id);
    return newTrk.id;
  };

  // Pre-seed main tracks
  const mainVideo = tracks.find((t) => t.type === 'video' && t.isMain);
  if (mainVideo) laneToTrackId.set('video:0', mainVideo.id);
  const firstAudio = tracks.find((t) => t.type === 'audio');
  if (firstAudio) laneToTrackId.set('audio:0', firstAudio.id);

  // Sort unique lane indices so laneIndex 1+ stack cleanly upward
  const clips = rawClips.map((c) => {
    if (c.trackId && trackById.has(c.trackId) && trackById.get(c.trackId)?.type === c.track) {
      return c;
    }
    const targetTrackId = ensureLaneTrack(c.track, c.laneIndex ?? 0);
    return { ...c, trackId: targetTrackId } as Clip;
  });

  // Pack overlapping clips on the same legacy track onto separate tracks only if they came without trackId
  const normalizedTracks = normalizeTrackOrder(tracks);
  return { tracks: normalizedTracks, clips };
}

export function rangeOverlaps(aStart: number, aDur: number, bStart: number, bDur: number, eps = 0.03): boolean {
  const aEnd = aStart + aDur;
  const bEnd = bStart + bDur;
  return aStart < bEnd - eps && bStart < aEnd - eps;
}

export function doesClipOverlapOnTrack(
  clips: Clip[],
  trackId: string,
  start: number,
  duration: number,
  excludeClipId?: string
): boolean {
  return clips.some(
    (c) =>
      c.id !== excludeClipId &&
      c.trackId === trackId &&
      rangeOverlaps(start, duration, c.start, c.duration)
  );
}

/**
 * Inserts a new track into the stack:
 * - Visual overlay (video/text/sticker): inserted at the top (index 0) or immediately above/below an anchor track.
 * - Audio: appended at the bottom.
 */
export function insertTrack(
  tracks: TimelineTrack[],
  type: TrackType,
  position: 'top' | 'bottom' | { aboveId: string } | { belowId: string } = type === 'audio' ? 'bottom' : 'top'
): { tracks: TimelineTrack[]; track: TimelineTrack } {
  const newTrack = makeTrack(type, false);
  const next = [...tracks];

  if (type === 'audio') {
    if (typeof position === 'object' && 'aboveId' in position) {
      const idx = next.findIndex((t) => t.id === position.aboveId && t.type === 'audio');
      if (idx >= 0) next.splice(idx, 0, newTrack);
      else next.push(newTrack);
    } else if (typeof position === 'object' && 'belowId' in position) {
      const idx = next.findIndex((t) => t.id === position.belowId && t.type === 'audio');
      if (idx >= 0) next.splice(idx + 1, 0, newTrack);
      else next.push(newTrack);
    } else {
      next.push(newTrack);
    }
    return { tracks: normalizeTrackOrder(next), track: newTrack };
  }

  // Visual tracks (video, text, sticker) can be freely interleaved anywhere above audio
  if (position === 'top') {
    next.unshift(newTrack);
  } else if (position === 'bottom') {
    const firstAudioIdx = next.findIndex((t) => t.type === 'audio');
    if (firstAudioIdx >= 0) next.splice(firstAudioIdx, 0, newTrack);
    else next.push(newTrack);
  } else if ('aboveId' in position) {
    const idx = next.findIndex((t) => t.id === position.aboveId && t.type !== 'audio');
    if (idx >= 0) next.splice(idx, 0, newTrack);
    else next.unshift(newTrack);
  } else {
    const idx = next.findIndex((t) => t.id === position.belowId && t.type !== 'audio');
    if (idx >= 0) next.splice(idx + 1, 0, newTrack);
    else {
      const firstAudioIdx = next.findIndex((t) => t.type === 'audio');
      if (firstAudioIdx >= 0) next.splice(firstAudioIdx, 0, newTrack);
      else next.push(newTrack);
    }
  }

  return { tracks: normalizeTrackOrder(next), track: newTrack };
}

/**
 * Finds an existing non-overlapping track of `type` at `[start, start + duration)`.
 * If all existing tracks of `type` overlap at that time range (or if `forceNew` is true),
 * automatically creates a new stacked track so multiple Video / Audio / Text / Sticker
 * objects can layer cleanly just like CapCut.
 */
export function resolveTrackForPlacement(
  tracks: TimelineTrack[],
  clips: Clip[],
  type: TrackType,
  start: number,
  duration: number,
  opts?: { forceNew?: boolean; preferOverlay?: boolean; preferredTrackId?: string }
): { tracks: TimelineTrack[]; trackId: string; created: boolean } {
  if (!opts?.forceNew && opts?.preferredTrackId) {
    const exists = tracks.find((t) => t.id === opts.preferredTrackId && t.type === type);
    if (exists && !doesClipOverlapOnTrack(clips, exists.id, start, duration)) {
      return { tracks, trackId: exists.id, created: false };
    }
  }

  if (!opts?.forceNew) {
    const candidates = tracks.filter((t) => {
      if (t.type !== type) return false;
      if (type === 'video' && opts?.preferOverlay && t.isMain) return false;
      return true;
    });
    // Check from bottom-most available track upward so clips fill compactly before spawning new rows
    const ordered = type === 'audio' ? candidates : [...candidates].reverse();
    for (const trk of ordered) {
      if (!doesClipOverlapOnTrack(clips, trk.id, start, duration)) {
        return { tracks, trackId: trk.id, created: false };
      }
    }
  }

  // All matching tracks overlap (or forceNew): spawn a new stacked track!
  const inserted = insertTrack(tracks, type, type === 'audio' ? 'bottom' : 'top');
  return { tracks: inserted.tracks, trackId: inserted.track.id, created: true };
}

/**
 * Reorders `sourceTrackId` to sit at `targetTrackId`'s slot.
 * Keeps visual tracks (video/text/sticker) freely interleaved above audio tracks.
 */
export function reorderTrackList(
  tracks: TimelineTrack[],
  sourceTrackId: string,
  targetTrackId: string
): TimelineTrack[] {
  if (sourceTrackId === targetTrackId) return tracks;
  const srcIdx = tracks.findIndex((t) => t.id === sourceTrackId);
  const dstIdx = tracks.findIndex((t) => t.id === targetTrackId);
  if (srcIdx < 0 || dstIdx < 0) return tracks;
  const src = tracks[srcIdx];
  const dst = tracks[dstIdx];
  // Keep visual tracks in the visual stack and audio tracks in the audio stack
  if ((src.type === 'audio') !== (dst.type === 'audio')) return tracks;

  const next = [...tracks];
  const [moved] = next.splice(srcIdx, 1);
  next.splice(dstIdx, 0, moved);
  return normalizeTrackOrder(next);
}

export function moveTrackByDelta(
  tracks: TimelineTrack[],
  trackId: string,
  delta: -1 | 1
): TimelineTrack[] {
  const idx = tracks.findIndex((t) => t.id === trackId);
  if (idx < 0) return tracks;
  const targetIdx = idx + delta;
  if (targetIdx < 0 || targetIdx >= tracks.length) return tracks;
  return reorderTrackList(tracks, trackId, tracks[targetIdx].id);
}
