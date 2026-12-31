import {
  AspectRatioId,
  ColorAdjustments,
  FilterPresetId,
  StickerAnimationId,
  TextAnimationId,
  TransitionType,
  VideoEffectId,
} from '../types/editor';

export const DEFAULT_ADJUSTMENTS: ColorAdjustments = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hue: 0,
  blur: 0,
  sepia: 0,
  vignette: 0,
  grain: 0,
};

export const CHROMA_KEY_PRESETS: { id: string; label: string; color: string }[] = [
  { id: 'green-bright', label: 'Hijau Cerah', color: '#00FF00' },
  { id: 'green-studio', label: 'Hijau Studio', color: '#19B14C' },
  { id: 'blue-screen', label: 'Biru Layar', color: '#0047FF' },
  { id: 'magenta', label: 'Magenta', color: '#FF00FF' },
  { id: 'black', label: 'Hitam', color: '#000000' },
  { id: 'white', label: 'Putih', color: '#FFFFFF' },
];

export const ASPECT_RATIOS: {
  id: AspectRatioId;
  label: string;
  width: number;
  height: number;
  hint: string;
  group: 'auto' | 'landscape' | 'portrait';
}[] = [
  { id: '16:9', label: '16:9', width: 1280, height: 720, hint: 'YouTube', group: 'landscape' },
  { id: '4:3', label: '4:3', width: 960, height: 720, hint: 'Klasik', group: 'landscape' },
  { id: '2.35:1', label: '2.35:1', width: 1269, height: 540, hint: 'CinemaScope', group: 'landscape' },
  { id: '2:1', label: '2:1', width: 1280, height: 640, hint: 'Univisium', group: 'landscape' },
  { id: '1.85:1', label: '1.85:1', width: 1258, height: 680, hint: 'Bioskop', group: 'landscape' },
  { id: '21:9', label: '21:9', width: 1260, height: 540, hint: 'Sinematik', group: 'landscape' },
  { id: '9:16', label: '9:16', width: 720, height: 1280, hint: 'TikTok / Reels', group: 'portrait' },
  { id: '3:4', label: '3:4', width: 810, height: 1080, hint: 'Portrait', group: 'portrait' },
  { id: '5.8-inch', label: '5.8-inch', width: 592, height: 1280, hint: 'Ponsel', group: 'portrait' },
  { id: '4:5', label: '4:5', width: 864, height: 1080, hint: 'Instagram Post', group: 'portrait' },
  { id: '1:1', label: '1:1', width: 1080, height: 1080, hint: 'Persegi', group: 'portrait' },
];

export const TRANSITION_PRESETS: { id: TransitionType; label: string; desc: string }[] = [
  { id: 'none', label: 'Tidak Ada', desc: 'Potong langsung' },
  { id: 'fade', label: 'Fade Hitam', desc: 'Memudar ke gelap' },
  { id: 'dissolve', label: 'Dissolve', desc: 'Lumer halus' },
  { id: 'slide-left', label: 'Geser Kiri', desc: 'Masuk dari kanan' },
  { id: 'slide-right', label: 'Geser Kanan', desc: 'Masuk dari kiri' },
  { id: 'slide-up', label: 'Geser Atas', desc: 'Naik ke tengah' },
  { id: 'zoom-in', label: 'Zoom In', desc: 'Membesar dinamis' },
  { id: 'zoom-out', label: 'Zoom Out', desc: 'Mengecil sinematik' },
  { id: 'wipe-left', label: 'Wipe Sapu', desc: 'Tirai menyapu' },
  { id: 'blur', label: 'Blur Halus', desc: 'Fokus muncul' },
  { id: 'glitch', label: 'Glitch RGB', desc: 'Distorsi digital' },
  { id: 'flash', label: 'Flash Putih', desc: 'Kilatan cahaya' },
  { id: 'spin', label: 'Putar Zoom', desc: 'Rotasi cepat' },
];

export interface FilterPreset {
  id: FilterPresetId;
  label: string;
  cssFilter: string;
  previewGradient: string;
  adjustments: Partial<ColorAdjustments>;
}

export const FILTER_PRESETS: FilterPreset[] = [
  {
    id: 'normal',
    label: 'Normal',
    cssFilter: 'none',
    previewGradient: 'linear-gradient(135deg, #334155, #64748b)',
    adjustments: { brightness: 100, contrast: 100, saturation: 100, hue: 0, sepia: 0, vignette: 0 },
  },
  {
    id: 'cinematic',
    label: 'Sinematik',
    cssFilter: 'contrast(115%) saturate(88%) brightness(96%) hue-rotate(-6deg)',
    previewGradient: 'linear-gradient(135deg, #0f3a4a, #c27848)',
    adjustments: { brightness: 96, contrast: 115, saturation: 88, hue: -6, sepia: 8, vignette: 35 },
  },
  {
    id: 'warm',
    label: 'Hangat',
    cssFilter: 'saturate(118%) brightness(104%) sepia(18%)',
    previewGradient: 'linear-gradient(135deg, #9a3412, #f59e0b)',
    adjustments: { brightness: 104, contrast: 104, saturation: 118, sepia: 18, vignette: 10 },
  },
  {
    id: 'cool',
    label: 'Dingin',
    cssFilter: 'saturate(95%) brightness(102%) hue-rotate(14deg)',
    previewGradient: 'linear-gradient(135deg, #1e3a8a, #06b6d4)',
    adjustments: { brightness: 102, contrast: 105, saturation: 95, hue: 14, vignette: 12 },
  },
  {
    id: 'noir',
    label: 'Noir B&W',
    cssFilter: 'grayscale(100%) contrast(135%) brightness(95%)',
    previewGradient: 'linear-gradient(135deg, #09090b, #a1a1aa)',
    adjustments: { brightness: 95, contrast: 135, saturation: 0, vignette: 45 },
  },
  {
    id: 'vintage',
    label: 'Vintage',
    cssFilter: 'sepia(35%) contrast(92%) brightness(103%) saturate(85%)',
    previewGradient: 'linear-gradient(135deg, #78350f, #d6b88d)',
    adjustments: { brightness: 103, contrast: 92, saturation: 85, sepia: 35, grain: 30, vignette: 25 },
  },
  {
    id: 'vivid',
    label: 'Cerah Tajam',
    cssFilter: 'saturate(145%) contrast(112%) brightness(103%)',
    previewGradient: 'linear-gradient(135deg, #0284c7, #10b981)',
    adjustments: { brightness: 103, contrast: 112, saturation: 145 },
  },
  {
    id: 'pastel',
    label: 'Pastel',
    cssFilter: 'brightness(110%) contrast(86%) saturate(82%)',
    previewGradient: 'linear-gradient(135deg, #f9a8d4, #93c5fd)',
    adjustments: { brightness: 110, contrast: 86, saturation: 82 },
  },
  {
    id: 'high-contrast',
    label: 'Kontras Tinggi',
    cssFilter: 'contrast(145%) saturate(110%) brightness(98%)',
    previewGradient: 'linear-gradient(135deg, #111827, #14b8a6)',
    adjustments: { brightness: 98, contrast: 145, saturation: 110 },
  },
  {
    id: 'sepia',
    label: 'Sepia',
    cssFilter: 'sepia(80%) contrast(105%)',
    previewGradient: 'linear-gradient(135deg, #451a03, #b45309)',
    adjustments: { sepia: 80, contrast: 105 },
  },
  {
    id: 'faded',
    label: 'Pudar Film',
    cssFilter: 'contrast(82%) brightness(108%) saturate(75%)',
    previewGradient: 'linear-gradient(135deg, #475569, #cbd5e1)',
    adjustments: { brightness: 108, contrast: 82, saturation: 75, grain: 18 },
  },
];

export const VIDEO_EFFECTS: { id: VideoEffectId; label: string; desc: string }[] = [
  { id: 'none', label: 'Tidak Ada', desc: 'Tampilan asli' },
  { id: 'vignette', label: 'Vignette', desc: 'Tepi gelap fokus' },
  { id: 'grain', label: 'Film Grain', desc: 'Tekstur analog' },
  { id: 'rgb-split', label: 'RGB Split', desc: 'Aberasi kromatik' },
  { id: 'shake', label: 'Getar Kamera', desc: 'Efek guncangan' },
  { id: 'vhs', label: 'VHS Retro', desc: 'Garis scanline' },
  { id: 'pixelate', label: 'Pixelate', desc: 'Mozaik piksel' },
  { id: 'mirror', label: 'Cermin Ganda', desc: 'Pantulan simetris' },
  { id: 'soft-blur', label: 'Kabur Halus', desc: 'Nuansa dreamy' },
];

export const FONT_OPTIONS = [
  { value: 'Plus Jakarta Sans', label: 'Plus Jakarta Sans', category: 'Modern' },
  { value: 'Montserrat', label: 'Montserrat', category: 'Modern' },
  { value: 'Poppins', label: 'Poppins', category: 'Modern' },
  { value: 'Bricolage Grotesque', label: 'Bricolage Display', category: 'Display' },
  { value: 'Oswald', label: 'Oswald (Tebal)', category: 'Tegas' },
  { value: 'Anton', label: 'Anton (Viral)', category: 'Tegas' },
  { value: 'Bebas Neue', label: 'Bebas Neue', category: 'Tegas' },
  { value: 'Playfair Display', label: 'Playfair Editorial', category: 'Serif' },
  { value: 'Abril Fatface', label: 'Abril Fatface', category: 'Serif' },
  { value: 'Caveat', label: 'Caveat (Tulisan Tangan)', category: 'Script' },
  { value: 'Pacifico', label: 'Pacifico (Retro Script)', category: 'Script' },
  { value: 'Permanent Marker', label: 'Permanent Marker', category: 'Marker' },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', category: 'Mono' },
];

export const FONT_WEIGHT_OPTIONS: { value: number; label: string }[] = [
  { value: 400, label: 'Normal' },
  { value: 500, label: 'Medium' },
  { value: 600, label: 'SemiBold' },
  { value: 700, label: 'Bold' },
  { value: 800, label: 'ExtraBold' },
];

export const TEXT_ANIMATIONS: { id: TextAnimationId; label: string; group: 'Masuk' | 'Dinamis' }[] = [
  { id: 'none', label: 'Tidak Ada', group: 'Masuk' },
  { id: 'fade', label: 'Fade Halus', group: 'Masuk' },
  { id: 'pop', label: 'Pop Muncul', group: 'Masuk' },
  { id: 'slide-up', label: 'Geser Naik', group: 'Masuk' },
  { id: 'slide-down', label: 'Geser Turun', group: 'Masuk' },
  { id: 'slide-left', label: 'Geser Kiri', group: 'Masuk' },
  { id: 'slide-right', label: 'Geser Kanan', group: 'Masuk' },
  { id: 'zoom-in', label: 'Zoom In', group: 'Masuk' },
  { id: 'zoom-out', label: 'Zoom Out', group: 'Masuk' },
  { id: 'blur-in', label: 'Fokus Blur', group: 'Masuk' },
  { id: 'flip-in', label: 'Putar Masuk', group: 'Masuk' },
  { id: 'typewriter', label: 'Ketik', group: 'Dinamis' },
  { id: 'bounce', label: 'Pantul', group: 'Dinamis' },
  { id: 'shake', label: 'Getar Energi', group: 'Dinamis' },
  { id: 'glow-pulse', label: 'Denyut Cahaya', group: 'Dinamis' },
  { id: 'wave', label: 'Gelombang', group: 'Dinamis' },
];

export const STICKER_ANIMATIONS: { id: StickerAnimationId; label: string }[] = [
  { id: 'none', label: 'Diam' },
  { id: 'fade', label: 'Fade' },
  { id: 'pop', label: 'Pop' },
  { id: 'pulse', label: 'Denyut' },
  { id: 'bounce', label: 'Pantul' },
  { id: 'spin', label: 'Putar' },
];

export interface TextStylePreset {
  id: string;
  label: string;
  sample: string;
  fontFamily: string;
  fontSize: number;
  fontWeight: number;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  backgroundPadding: number;
  borderRadius: number;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  animation: TextAnimationId;
  uppercase: boolean;
  italic?: boolean;
  underline?: boolean;
}

export const TEXT_STYLE_PRESETS: TextStylePreset[] = [
  {
    id: 'caption-yellow',
    label: 'Caption Viral',
    sample: 'Halo guys!',
    fontFamily: 'Oswald',
    fontSize: 56,
    fontWeight: 700,
    color: '#FACC15',
    backgroundColor: '#000000',
    backgroundOpacity: 0.72,
    backgroundPadding: 14,
    borderRadius: 10,
    strokeColor: '#000000',
    strokeWidth: 4,
    shadow: true,
    animation: 'pop',
    uppercase: true,
  },
  {
    id: 'caption-clean',
    label: 'Subtitle Bersih',
    sample: 'Subtitle rapi',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 40,
    fontWeight: 600,
    color: '#FFFFFF',
    backgroundColor: '#0B0D11',
    backgroundOpacity: 0.78,
    backgroundPadding: 12,
    borderRadius: 8,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadow: false,
    animation: 'fade',
    uppercase: false,
  },
  {
    id: 'headline-bold',
    label: 'Judul Tebal',
    sample: 'JUDUL UTAMA',
    fontFamily: 'Bricolage Grotesque',
    fontSize: 72,
    fontWeight: 800,
    color: '#FFFFFF',
    backgroundColor: '#000000',
    backgroundOpacity: 0,
    backgroundPadding: 8,
    borderRadius: 0,
    strokeColor: '#000000',
    strokeWidth: 6,
    shadow: true,
    animation: 'slide-up',
    uppercase: false,
  },
  {
    id: 'editorial-serif',
    label: 'Editorial',
    sample: 'Cerita Singkat',
    fontFamily: 'Playfair Display',
    fontSize: 60,
    fontWeight: 700,
    color: '#F8FAFC',
    backgroundColor: '#000000',
    backgroundOpacity: 0,
    backgroundPadding: 8,
    borderRadius: 0,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadow: true,
    animation: 'fade',
    uppercase: false,
  },
  {
    id: 'typewriter-mono',
    label: 'Mesin Ketik',
    sample: 'Catatan harian...',
    fontFamily: 'JetBrains Mono',
    fontSize: 38,
    fontWeight: 600,
    color: '#5EEAD4',
    backgroundColor: '#090D16',
    backgroundOpacity: 0.84,
    backgroundPadding: 14,
    borderRadius: 6,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadow: false,
    animation: 'typewriter',
    uppercase: false,
  },
  {
    id: 'accent-box',
    label: 'Sorot Teal',
    sample: 'PENTING',
    fontFamily: 'Plus Jakarta Sans',
    fontSize: 48,
    fontWeight: 800,
    color: '#0B0D11',
    backgroundColor: '#14B8A6',
    backgroundOpacity: 0.96,
    backgroundPadding: 16,
    borderRadius: 8,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadow: true,
    animation: 'bounce',
    uppercase: true,
  },
  {
    id: 'impact-anton',
    label: 'Dampak Viral',
    sample: 'WAJIB COBA!',
    fontFamily: 'Anton',
    fontSize: 70,
    fontWeight: 400,
    color: '#FFFFFF',
    backgroundColor: '#EF4444',
    backgroundOpacity: 0.9,
    backgroundPadding: 14,
    borderRadius: 6,
    strokeColor: '#000000',
    strokeWidth: 4,
    shadow: true,
    animation: 'zoom-out',
    uppercase: true,
  },
  {
    id: 'vlog-handwriting',
    label: 'Catatan Vlog',
    sample: 'Hari yang seru',
    fontFamily: 'Caveat',
    fontSize: 68,
    fontWeight: 700,
    color: '#FEF08A',
    backgroundColor: '#000000',
    backgroundOpacity: 0,
    backgroundPadding: 8,
    borderRadius: 0,
    strokeColor: '#000000',
    strokeWidth: 3,
    shadow: true,
    animation: 'wave',
    uppercase: false,
  },
  {
    id: 'cinematic-italic',
    label: 'Sinematik Miring',
    sample: 'Babak Baru',
    fontFamily: 'Playfair Display',
    fontSize: 58,
    fontWeight: 700,
    color: '#F8FAFC',
    backgroundColor: '#000000',
    backgroundOpacity: 0,
    backgroundPadding: 8,
    borderRadius: 0,
    strokeColor: '#000000',
    strokeWidth: 0,
    shadow: true,
    animation: 'blur-in',
    uppercase: false,
    italic: true,
    underline: true,
  },
];

export interface StickerPreset {
  id: string;
  label: string;
  emoji?: string;
  badgeText?: string;
  badgeBg?: string;
  badgeColor?: string;
}

export const STICKER_PRESETS: StickerPreset[] = [
  { id: 'badge-new', label: 'BARU', badgeText: 'BARU', badgeBg: '#14B8A6', badgeColor: '#0B0D11' },
  { id: 'badge-live', label: 'LIVE', badgeText: 'LIVE', badgeBg: '#EF4444', badgeColor: '#FFFFFF' },
  { id: 'badge-sub', label: 'SUBSCRIBE', badgeText: 'SUBSCRIBE', badgeBg: '#DC2626', badgeColor: '#FFFFFF' },
  { id: 'badge-follow', label: 'FOLLOW', badgeText: 'FOLLOW', badgeBg: '#FACC15', badgeColor: '#0B0D11' },
  { id: 'badge-tip', label: 'TIPS', badgeText: 'TIPS PRO', badgeBg: '#1E293B', badgeColor: '#5EEAD4' },
  { id: 'badge-rec', label: 'REC', badgeText: '● REC', badgeBg: '#111827', badgeColor: '#F87171' },
  { id: 'emoji-fire', label: 'Api', emoji: '🔥' },
  { id: 'emoji-spark', label: 'Kilau', emoji: '✨' },
  { id: 'emoji-star', label: 'Bintang', emoji: '⭐' },
  { id: 'emoji-heart', label: 'Suka', emoji: '❤️' },
  { id: 'emoji-clap', label: 'Tepuk', emoji: '👏' },
  { id: 'emoji-idea', label: 'Ide', emoji: '💡' },
  { id: 'emoji-camera', label: 'Kamera', emoji: '🎬' },
  { id: 'emoji-music', label: 'Musik', emoji: '🎵' },
  { id: 'emoji-arrow', label: 'Panah Kanan', emoji: '➡️' },
  { id: 'emoji-check', label: 'Ceklis', emoji: '✅' },
  { id: 'emoji-warn', label: 'Perhatian', emoji: '⚠️' },
  { id: 'emoji-rocket', label: 'Roket', emoji: '🚀' },
];
