import { AudioClip, MediaAsset, VideoClip } from '../types/editor';

export interface SfxPreset {
  id: string;
  name: string;
  duration: number;
  category: 'Transisi' | 'Aksen' | 'Musik';
}

export const SFX_PRESETS: SfxPreset[] = [
  { id: 'sfx_whoosh', name: 'Whoosh Transisi', duration: 0.9, category: 'Transisi' },
  { id: 'sfx_pop', name: 'Pop Muncul', duration: 0.35, category: 'Aksen' },
  { id: 'sfx_ding', name: 'Ding Notifikasi', duration: 1.1, category: 'Aksen' },
  { id: 'sfx_bass', name: 'Bass Drop Halus', duration: 1.4, category: 'Transisi' },
  { id: 'sfx_click', name: 'Klik Kamera', duration: 0.25, category: 'Aksen' },
  { id: 'sfx_lofi', name: 'Latar Chill Beat', duration: 8.0, category: 'Musik' },
];

function audioBufferToWavBlob(buffer: AudioBuffer): Blob {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const length = buffer.length * numChannels * 2 + 44;
  const arrayBuffer = new ArrayBuffer(length);
  const view = new DataView(arrayBuffer);

  const writeString = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i++) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeString(0, 'RIFF');
  view.setUint32(4, length - 8, true);
  writeString(8, 'WAVE');
  writeString(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * numChannels * 2, true);
  view.setUint16(32, numChannels * 2, true);
  view.setUint16(34, 16, true);
  writeString(36, 'data');
  view.setUint32(40, buffer.length * numChannels * 2, true);

  let offset = 44;
  const channels: Float32Array[] = [];
  for (let c = 0; c < numChannels; c++) {
    channels.push(buffer.getChannelData(c));
  }
  for (let i = 0; i < buffer.length; i++) {
    for (let c = 0; c < numChannels; c++) {
      const s = Math.max(-1, Math.min(1, channels[c][i]));
      view.setInt16(offset, s < 0 ? s * 0x8000 : s * 0x7fff, true);
      offset += 2;
    }
  }

  return new Blob([arrayBuffer], { type: 'audio/wav' });
}

export function extractPeaks(buffer: AudioBuffer, bars = 480): number[] {
  const data = buffer.getChannelData(0);
  const blockSize = Math.max(1, Math.floor(data.length / bars));
  const peaks: number[] = [];
  let maxPeak = 0.01;
  for (let i = 0; i < bars; i++) {
    const start = i * blockSize;
    let sum = 0;
    for (let j = 0; j < blockSize && start + j < data.length; j++) {
      sum = Math.max(sum, Math.abs(data[start + j]));
    }
    peaks.push(sum);
    if (sum > maxPeak) maxPeak = sum;
  }
  return peaks.map((p) => Math.max(0.08, p / maxPeak));
}

export function synthesizeSfxAsset(preset: SfxPreset): MediaAsset {
  const sampleRate = 44100;
  const length = Math.floor(sampleRate * preset.duration);
  const ctx = new OfflineAudioContext(1, length, sampleRate);
  const buffer = ctx.createBuffer(1, length, sampleRate);
  const out = buffer.getChannelData(0);

  if (preset.id === 'sfx_whoosh') {
    for (let i = 0; i < length; i++) {
      const t = i / length;
      const env = Math.sin(t * Math.PI) ** 1.5;
      const noise = Math.random() * 2 - 1;
      const sweep = Math.sin(2 * Math.PI * (120 + t * 480) * (i / sampleRate));
      out[i] = (noise * 0.45 + sweep * 0.25) * env * 0.7;
    }
  } else if (preset.id === 'sfx_pop') {
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const freq = 520 * Math.exp(-t * 14) + 120;
      const env = Math.exp(-t * 18);
      out[i] = Math.sin(2 * Math.PI * freq * t) * env * 0.75;
    }
  } else if (preset.id === 'sfx_ding') {
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const env = Math.exp(-t * 4.2);
      out[i] = (Math.sin(2 * Math.PI * 1046.5 * t) * 0.55 + Math.sin(2 * Math.PI * 2093 * t) * 0.22) * env * 0.65;
    }
  } else if (preset.id === 'sfx_bass') {
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const freq = 140 * Math.exp(-t * 2.8) + 38;
      const env = Math.exp(-t * 2.4);
      out[i] = Math.tanh(Math.sin(2 * Math.PI * freq * t) * 1.8) * env * 0.6;
    }
  } else if (preset.id === 'sfx_click') {
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const env1 = Math.exp(-t * 90);
      const env2 = t > 0.05 ? Math.exp(-(t - 0.05) * 90) : 0;
      const n = Math.random() * 2 - 1;
      out[i] = n * (env1 * 0.6 + env2 * 0.45);
    }
  } else {
    // Chill ambient lo-fi chord loop (C - Am - F - G)
    const chords = [
      [261.63, 329.63, 392.0, 493.88],
      [220.0, 261.63, 329.63, 392.0],
      [174.61, 220.0, 261.63, 329.63],
      [196.0, 246.94, 293.66, 392.0],
    ];
    for (let i = 0; i < length; i++) {
      const t = i / sampleRate;
      const chordIdx = Math.floor(t / 2) % chords.length;
      const localT = t % 2;
      const padEnv = Math.sin((localT / 2) * Math.PI) ** 0.45;
      let pad = 0;
      for (const freq of chords[chordIdx]) {
        pad += Math.sin(2 * Math.PI * freq * t) * 0.09;
      }
      // Soft kick on beats
      const beatT = t % 0.5;
      const kick = Math.sin(2 * Math.PI * (90 * Math.exp(-beatT * 22) + 42) * beatT) * Math.exp(-beatT * 14) * 0.16;
      const hat = (t % 0.5 > 0.25 ? 1 : 0) * (Math.random() * 2 - 1) * Math.exp(-((t - 0.25) % 0.5) * 55) * 0.04;
      const loopFade = Math.min(1, t / 0.15) * Math.min(1, (preset.duration - t) / 0.25);
      out[i] = (pad * padEnv + kick + hat) * loopFade;
    }
  }

  const blob = audioBufferToWavBlob(buffer);
  const url = URL.createObjectURL(blob);
  return {
    id: preset.id,
    name: preset.name,
    kind: 'audio',
    url,
    duration: preset.duration,
    waveform: extractPeaks(buffer, 240),
    isSfx: true,
    mimeType: 'audio/wav',
    fileSize: blob.size,
    blob,
  };
}

export async function extractWaveformFromUrl(url: string, bars = 480): Promise<{ duration: number; waveform: number[] }> {
  const res = await fetch(url);
  const arrayBuf = await res.arrayBuffer();
  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
    return { duration: decoded.duration, waveform: extractPeaks(decoded, bars) };
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export async function decodeAudioForWhisper(url: string, startSec = 0, durationSec?: number): Promise<Float32Array> {
  const res = await fetch(url);
  const arrayBuf = await res.arrayBuffer();
  const targetRate = 16000;
  const audioCtx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
  try {
    const decoded = await audioCtx.decodeAudioData(arrayBuf.slice(0));
    const clampedStart = Math.max(0, Math.min(decoded.duration, startSec));
    const segDur = durationSec
      ? Math.min(durationSec, Math.max(0.1, decoded.duration - clampedStart))
      : Math.max(0.1, decoded.duration - clampedStart);

    const frameCount = Math.ceil(segDur * targetRate);
    const offline = new OfflineAudioContext(1, frameCount, targetRate);
    const src = offline.createBufferSource();
    src.buffer = decoded;
    src.connect(offline.destination);
    src.start(0, clampedStart, segDur);
    const rendered = await offline.startRendering();
    return rendered.getChannelData(0);
  } finally {
    await audioCtx.close().catch(() => {});
  }
}

export class TimelineAudioMixer {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private bufferCache = new Map<string, AudioBuffer>();
  private activeNodes: AudioBufferSourceNode[] = [];
  private streamDest: MediaStreamAudioDestinationNode | null = null;

  ensureContext(): AudioContext {
    if (!this.ctx || this.ctx.state === 'closed') {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.connect(this.ctx.destination);
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  getStreamDestination(): MediaStreamAudioDestinationNode {
    const ctx = this.ensureContext();
    if (!this.streamDest) {
      this.streamDest = ctx.createMediaStreamDestination();
      this.masterGain?.connect(this.streamDest);
    }
    return this.streamDest;
  }

  setMasterMuted(muted: boolean): void {
    if (this.masterGain) {
      this.masterGain.gain.value = muted ? 0 : 1;
    }
  }

  async loadBuffer(assetId: string, url: string): Promise<AudioBuffer | null> {
    if (!url) return null;
    const cached = this.bufferCache.get(assetId);
    if (cached) return cached;
    try {
      const res = await fetch(url);
      const ab = await res.arrayBuffer();
      const ctx = this.ensureContext();
      const decoded = await ctx.decodeAudioData(ab.slice(0));
      this.bufferCache.set(assetId, decoded);
      return decoded;
    } catch {
      return null;
    }
  }

  stopAll(): void {
    for (const node of this.activeNodes) {
      try {
        node.stop();
        node.disconnect();
      } catch {
        // ignore stopped nodes
      }
    }
    this.activeNodes = [];
  }

  async schedulePlayback(
    currentTime: number,
    audioClips: AudioClip[],
    videoClips: VideoClip[],
    assets: Map<string, MediaAsset>,
    connectToSpeaker = true
  ): Promise<void> {
    this.stopAll();
    const ctx = this.ensureContext();
    if (this.masterGain) {
      try {
        this.masterGain.disconnect(ctx.destination);
      } catch {
        // ignore
      }
      if (connectToSpeaker) {
        this.masterGain.connect(ctx.destination);
      }
    }

    const now = ctx.currentTime + 0.02;
    const allPlayable: {
      assetId: string;
      start: number;
      duration: number;
      mediaStart: number;
      volume: number;
      muted: boolean;
      speed: number;
      fadeIn: number;
      fadeOut: number;
    }[] = [
      ...audioClips.map((c) => ({
        assetId: c.assetId,
        start: c.start,
        duration: c.duration,
        mediaStart: c.mediaStart,
        volume: c.volume,
        muted: c.muted,
        speed: c.speed,
        fadeIn: c.fadeIn,
        fadeOut: c.fadeOut,
      })),
      ...videoClips
        .filter((v) => !v.muted && v.volume > 0)
        .map((c) => {
          const asset = assets.get(c.assetId);
          if (!asset || asset.kind !== 'video') return null;
          return {
            assetId: c.assetId,
            start: c.start,
            duration: c.duration,
            mediaStart: c.mediaStart,
            volume: c.volume,
            muted: c.muted,
            speed: c.speed,
            fadeIn: c.fadeIn,
            fadeOut: c.fadeOut,
          };
        })
        .filter((x): x is NonNullable<typeof x> => x !== null),
    ];

    await Promise.all(
      allPlayable.map(async (item) => {
        if (item.muted || item.volume <= 0) return;
        const end = item.start + item.duration;
        if (end <= currentTime) return;
        const asset = assets.get(item.assetId);
        if (!asset || !asset.url) return;
        const buffer = await this.loadBuffer(asset.id, asset.url);
        if (!buffer || !this.masterGain) return;

        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = Math.max(0.25, Math.min(4, item.speed || 1));

        const gain = ctx.createGain();
        src.connect(gain);
        gain.connect(this.masterGain);

        const delay = Math.max(0, item.start - currentTime);
        const alreadyPlayed = Math.max(0, currentTime - item.start);
        const offsetInBuffer = Math.max(0, item.mediaStart + alreadyPlayed * (item.speed || 1));
        const remainingTimelineDur = Math.max(0.01, end - Math.max(currentTime, item.start));
        const bufferDur = Math.max(0.01, Math.min(buffer.duration - offsetInBuffer, remainingTimelineDur * (item.speed || 1)));
        if (bufferDur <= 0.01 || offsetInBuffer >= buffer.duration) return;

        const startAt = now + delay;
        const endAt = startAt + remainingTimelineDur;
        const vol = Math.max(0, Math.min(2, item.volume));

        if (item.fadeIn > 0 && alreadyPlayed < item.fadeIn) {
          gain.gain.setValueAtTime(0.001, startAt);
          gain.gain.linearRampToValueAtTime(vol, Math.min(endAt, startAt + (item.fadeIn - alreadyPlayed)));
        } else {
          gain.gain.setValueAtTime(vol, startAt);
        }

        if (item.fadeOut > 0) {
          const fadeStart = Math.max(startAt, endAt - item.fadeOut);
          gain.gain.setValueAtTime(vol, fadeStart);
          gain.gain.linearRampToValueAtTime(0.001, endAt);
        }

        try {
          src.start(startAt, offsetInBuffer, bufferDur);
          this.activeNodes.push(src);
        } catch {
          // ignore scheduling race
        }
      })
    );
  }
}

export const sharedAudioMixer = new TimelineAudioMixer();
