export type TrackType = 'video' | 'audio' | 'text' | 'sticker';

export type AspectRatioId =
  | 'original'
  | 'custom'
  | '16:9'
  | '4:3'
  | '2.35:1'
  | '2:1'
  | '1.85:1'
  | '9:16'
  | '3:4'
  | '5.8-inch'
  | '4:5'
  | '1:1'
  | '21:9';

export type TransitionType = string;

export type FilterPresetId =
  | 'normal'
  | 'cinematic'
  | 'warm'
  | 'cool'
  | 'noir'
  | 'vintage'
  | 'vivid'
  | 'pastel'
  | 'high-contrast'
  | 'sepia'
  | 'faded';

export type VideoEffectId = string;

export type TextAnimationId = string;

export type StickerAnimationId = 'none' | 'fade' | 'pop' | 'pulse' | 'spin' | 'bounce';

export type MediaKind = 'video' | 'image' | 'audio' | 'procedural';

export type ProceduralSceneId = 'sunset-horizon' | 'city-pulse' | 'forest-mist' | 'neon-grid';

export interface ColorAdjustments {
  brightness: number; // 0..200 (100 default)
  contrast: number;   // 0..200 (100 default)
  saturation: number; // 0..200 (100 default)
  hue: number;        // -180..180 (0 default)
  blur: number;       // 0..20 px (0 default)
  sepia: number;      // 0..100 (0 default)
  vignette: number;   // 0..100 (0 default)
  grain: number;      // 0..100 (0 default)
  temp?: number;      // -50..50 (0 default)
  tint?: number;      // -50..50 (0 default)
  exposure?: number;  // -50..50 (0 default)
  highlights?: number; // -50..50 (0 default)
  shadows?: number;   // -50..50 (0 default)
  lutIntensity?: number; // 0..100 (100 default)
  protectSkinTone?: boolean;
  colorWheelPreset?: string;
}

export type MaskShapeId = 'none' | 'circle' | 'rect' | 'linear' | 'mirror' | 'heart' | 'star';

export interface MaskSettings {
  shape: MaskShapeId;
  size: number;     // 15..100
  feather: number;  // 0..100
  rotation: number; // -180..180
  invert: boolean;
}

export interface RetouchSettings {
  smooth: number;   // 0..100
  brighten: number; // 0..100
  warmth: number;   // -50..50
  clarity: number;  // 0..100
}

export type BlendModeId =
  | 'source-over'
  | 'multiply'
  | 'screen'
  | 'overlay'
  | 'darken'
  | 'lighten'
  | 'color-dodge'
  | 'color-burn'
  | 'hard-light'
  | 'soft-light'
  | 'difference'
  | 'exclusion';

export type VoiceChangerId = 'normal' | 'chipmunk' | 'deep' | 'robot' | 'echo' | 'megaphone';

export type SpeedCurveId = 'normal' | 'montage' | 'hero' | 'bullet' | 'jump-cut' | 'flash-in' | 'flash-out';

export interface ChromaKeySettings {
  enabled: boolean;
  color: string;      // hex e.g. '#00ff00'
  tolerance: number;  // 0..150
  softness: number;   // 0..100
  spillSuppression?: number; // 0..100
}

export interface MediaAsset {
  id: string;
  name: string;
  kind: MediaKind;
  url: string;
  duration: number; // seconds
  width?: number;
  height?: number;
  thumbnailUrl?: string;
  waveform?: number[];
  proceduralScene?: ProceduralSceneId;
  mimeType?: string;
  fileSize?: number;
  isSfx?: boolean;
  blob?: Blob;
}

export interface TimelineTrack {
  id: string;
  type: TrackType;
  isMain?: boolean; // primary base video track (displays Cover button)
  name?: string;
}

export interface BaseClip {
  id: string;
  track: TrackType;
  trackId?: string;   // unified track ID for free interleaved layering
  laneIndex?: number; // legacy fallback: 0 = base layer, 1+ = overlay layers
  name: string;
  start: number;    // timeline start in seconds
  duration: number; // timeline duration in seconds
  mediaStart: number; // source trim offset in seconds
  opacity: number;  // 0..1
}

export interface VideoClip extends BaseClip {
  track: 'video';
  assetId: string;
  scale: number;       // 0.2..3
  uniformScale?: boolean;
  scaleX?: number;     // 0.2..3 (used when uniformScale is false)
  scaleY?: number;     // 0.2..3
  x: number;           // offset % of canvas width (-100..100)
  y: number;           // offset % of canvas height (-100..100)
  rotation: number;    // degrees
  flipH: boolean;
  flipV: boolean;
  blendEnabled?: boolean;
  blendMode?: BlendModeId;
  stabilize?: boolean;
  enhanceQuality?: boolean;
  reduceImageNoise?: boolean;
  speed: number;       // 0.25..4
  speedCurve?: SpeedCurveId;
  reversed?: boolean;
  changePitch?: boolean;
  smoothSlowMo?: boolean;
  volume: number;      // 0..2 (1 = 0dB, 2 = +6dB)
  muted: boolean;
  fadeIn: number;      // audio fade in seconds
  fadeOut: number;     // audio fade out seconds
  normalizeLoudness?: boolean;
  reduceNoise?: boolean;
  isolateVoice?: boolean;
  audioChannel?: 'stereo' | 'left' | 'right';
  voiceChanger?: VoiceChangerId;
  transitionIn: TransitionType;
  transitionOut: TransitionType;
  transitionDuration: number; // seconds
  comboAnimation?: string;
  filterPreset: FilterPresetId;
  effect: VideoEffectId;
  effectIntensity: number; // 0..100
  adjustments: ColorAdjustments;
  chromaKey: ChromaKeySettings;
  mask?: MaskSettings;
  retouch?: RetouchSettings;
}

export interface AudioClip extends BaseClip {
  track: 'audio';
  assetId: string;
  volume: number; // 0..2 (1 = 0dB, 2 = +6dB)
  muted: boolean;
  speed: number;
  fadeIn: number;
  fadeOut: number;
  normalizeLoudness?: boolean;
  reduceNoise?: boolean;
  isolateVoice?: boolean;
  audioChannel?: 'stereo' | 'left' | 'right';
  voiceChanger?: VoiceChangerId;
  changePitch?: boolean;
}

export interface TextClip extends BaseClip {
  track: 'text';
  text: string;
  fontFamily: string;
  fontSize: number;     // relative to 1080p height (px)
  fontWeight: number;   // 400..800
  color: string;
  backgroundColor: string;
  backgroundOpacity: number; // 0..1
  backgroundPadding: number; // px
  borderRadius: number;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  align: 'left' | 'center' | 'right';
  x: number;            // 0..100 (% of canvas width, 50 = center)
  y: number;            // 0..100 (% of canvas height, 82 = lower third)
  rotation: number;
  animation: TextAnimationId;
  animationDuration?: number; // seconds (default 0.45)
  animationOut?: string;
  animationOutDuration?: number;
  animationLoop?: string;
  uppercase: boolean;
  textCase?: 'none' | 'upper' | 'lower' | 'title';
  scale?: number;       // 0.3..3 (default 1)
  uniformScale?: boolean;
  vertical?: boolean;
  italic?: boolean;
  underline?: boolean;
  letterSpacing?: number; // px (default 0)
  lineHeight?: number;    // multiplier (default 1.24)
  bubbleId?: string;
  textEffectId?: string;
  tracking?: {
    enabled: boolean;
    direction: 'both' | 'horizontal' | 'vertical';
    followScale: boolean;
    followDistance: boolean;
  };
  ttsVoiceURI?: string;
  ttsRate?: number;
  ttsPitch?: number;
  isCaption?: boolean;
}

export interface StickerClip extends BaseClip {
  track: 'sticker';
  stickerId: string;
  label: string;
  emoji?: string;
  badgeText?: string;
  badgeBg?: string;
  badgeColor?: string;
  x: number;        // 0..100 (% of canvas width)
  y: number;        // 0..100 (% of canvas height)
  scale: number;    // 0.2..3
  rotation: number; // degrees
  animation: StickerAnimationId;
}

export type Clip = VideoClip | AudioClip | TextClip | StickerClip;

export interface TimelineMarker {
  id: string;
  time: number;
  label: string;
  color: string;
}

export interface ProjectSettings {
  title: string;
  aspectRatio: AspectRatioId;
  backgroundColor: string;
  fps: 24 | 30 | 60;
  width: number;
  height: number;
  coverImageUrl?: string;
}

export type AssetTabId =
  | 'media'
  | 'text'
  | 'captions'
  | 'audio'
  | 'transitions'
  | 'effects'
  | 'stickers';

export interface ExportOptions {
  resolution: '720p' | '1080p';
  fps: 24 | 30 | 60;
  quality: 'standard' | 'high';
  format: 'auto' | 'webm' | 'mp4';
}

export interface DefaultAdjustments {
  brightness: number;
  contrast: number;
  saturation: number;
  hue: number;
  blur: number;
  sepia: number;
  vignette: number;
  grain: number;
}

export type TrackHeightPreset = 'short' | 'default' | 'tall';
export type WaveformSizePreset = 'short' | 'default' | 'tall';
export type WaveformPercentPreset = 30 | 60 | 100;

export interface TrackState {
  locked: boolean;
  hidden: boolean;
  muted: boolean;
  height: TrackHeightPreset;
  waveformSize: WaveformSizePreset;
  waveformPct?: WaveformPercentPreset;
}

export type TrackStatesMap = Record<TrackType, TrackState>;

export const DEFAULT_TRACK_STATES: TrackStatesMap = {
  text: { locked: false, hidden: false, muted: false, height: 'default', waveformSize: 'default', waveformPct: 30 },
  sticker: { locked: false, hidden: false, muted: false, height: 'default', waveformSize: 'default', waveformPct: 30 },
  video: { locked: false, hidden: false, muted: false, height: 'default', waveformSize: 'default', waveformPct: 30 },
  audio: { locked: false, hidden: false, muted: false, height: 'default', waveformSize: 'default', waveformPct: 60 },
};

