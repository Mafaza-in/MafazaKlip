import { BlendModeId, SpeedCurveId, VoiceChangerId } from '../types/editor';

export type ClipAnimTab = 'in' | 'out' | 'combo';
export type ClipAnimCategory = 'Trending' | 'Basic' | 'Light' | 'Glitch' | 'Mask' | '3D' | 'Cam Motion';

export interface ClipAnimItem {
  id: string;
  label: string;
  mode: ClipAnimTab;
  category: Exclude<ClipAnimCategory, 'Trending'>;
  trending?: boolean;
  previewBg: string;
}

export const CLIP_ANIM_CATEGORIES_IN_OUT: ClipAnimCategory[] = [
  'Trending',
  'Basic',
  'Light',
  'Glitch',
  'Mask',
  '3D',
];

export const CLIP_ANIM_CATEGORIES_COMBO: ClipAnimCategory[] = [
  'Trending',
  'Basic',
  '3D',
  'Cam Motion',
];

export const BLEND_MODES: { id: BlendModeId; label: string }[] = [
  { id: 'source-over', label: 'Normal' },
  { id: 'multiply', label: 'Multiply' },
  { id: 'screen', label: 'Screen' },
  { id: 'overlay', label: 'Overlay' },
  { id: 'darken', label: 'Darken' },
  { id: 'lighten', label: 'Lighten' },
  { id: 'color-dodge', label: 'Color Dodge' },
  { id: 'color-burn', label: 'Color Burn' },
  { id: 'hard-light', label: 'Hard Light' },
  { id: 'soft-light', label: 'Soft Light' },
  { id: 'difference', label: 'Difference' },
  { id: 'exclusion', label: 'Exclusion' },
];

export const VOICE_CHANGER_PRESETS: { id: VoiceChangerId; label: string; desc: string }[] = [
  { id: 'normal', label: 'Normal', desc: 'Suara asli' },
  { id: 'chipmunk', label: 'Chipmunk', desc: 'Tinggi & ceria' },
  { id: 'deep', label: 'Deep', desc: 'Berat & dalam' },
  { id: 'robot', label: 'Robot', desc: 'Efek mekanis' },
  { id: 'echo', label: 'Echo', desc: 'Gema ruang' },
  { id: 'megaphone', label: 'Megaphone', desc: 'Radio/pengeras' },
];

export const SPEED_CURVE_PRESETS: { id: SpeedCurveId; label: string; points: string }[] = [
  { id: 'normal', label: 'Normal', points: '0,22 25,22 50,22 75,22 100,22' },
  { id: 'montage', label: 'Montage', points: '0,28 20,10 45,28 70,8 100,24' },
  { id: 'hero', label: 'Hero', points: '0,10 30,32 60,32 100,10' },
  { id: 'bullet', label: 'Bullet', points: '0,6 35,34 65,34 100,8' },
  { id: 'jump-cut', label: 'Jump Cut', points: '0,30 22,6 45,30 72,6 100,30' },
  { id: 'flash-in', label: 'Flash In', points: '0,6 35,28 100,28' },
  { id: 'flash-out', label: 'Flash Out', points: '0,28 65,28 100,6' },
];

export const COLOR_WHEEL_PRESETS: {
  id: string;
  label: string;
  temp: number;
  tint: number;
  contrast: number;
  saturation: number;
  hue: number;
  swatch: string;
}[] = [
  { id: 'neutral', label: 'Netral', temp: 0, tint: 0, contrast: 100, saturation: 100, hue: 0, swatch: 'linear-gradient(135deg,#64748b,#cbd5e1)' },
  { id: 'teal-orange', label: 'Teal & Orange', temp: 16, tint: -6, contrast: 118, saturation: 112, hue: -8, swatch: 'linear-gradient(135deg,#0f766e,#fb923c)' },
  { id: 'warm-sunset', label: 'Warm Sunset', temp: 28, tint: 10, contrast: 108, saturation: 118, hue: 0, swatch: 'linear-gradient(135deg,#ea580c,#fde047)' },
  { id: 'cold-night', label: 'Cold Night', temp: -26, tint: -4, contrast: 116, saturation: 90, hue: 10, swatch: 'linear-gradient(135deg,#1e3a8a,#38bdf8)' },
  { id: 'vintage-film', label: 'Vintage Film', temp: 18, tint: 6, contrast: 96, saturation: 80, hue: 0, swatch: 'linear-gradient(135deg,#78350f,#d6b88d)' },
  { id: 'cyber-neon', label: 'Neon Cyber', temp: -12, tint: 24, contrast: 124, saturation: 135, hue: -14, swatch: 'linear-gradient(135deg,#7e22ce,#22d3ee)' },
];

export const CLIP_ANIMATION_CATALOG: ClipAnimItem[] = [
  // === IN (from screenshot 4) ===
  { id: 'none', label: 'None', mode: 'in', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#1e293b,#334155)' },
  { id: 'fade', label: 'Fade In', mode: 'in', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#64748b)' },
  { id: 'paper-fold-swap', label: 'Sticky Note', mode: 'in', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#0f172a,#94a3b8,#e2e8f0)' },
  { id: 'zoom-snap', label: 'Quirk Expansion', mode: 'in', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#94a3b8,#09090b)' },
  { id: 'zoom-out', label: 'Endless Fall', mode: 'in', category: '3D', trending: true, previewBg: 'radial-gradient(circle,#22c55e,#1e293b 70%)' },
  { id: 'strips-slice', label: 'Tetris Tears', mode: 'in', category: 'Glitch', trending: true, previewBg: 'linear-gradient(90deg,#09090b 40%,#f8fafc 50%,#f59e0b)' },
  { id: 'glitch', label: 'Ghost Aches', mode: 'in', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#3b0764,#ef4444,#09090b)' },
  { id: 'hyper-zoom', label: 'Pulsing Zooms', mode: 'in', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#e2e8f0,#38bdf8,#0f172a)' },
  { id: 'butterfly-dust', label: 'Butterfly Expand', mode: 'in', category: 'Light', trending: true, previewBg: 'linear-gradient(135deg,#c084fc,#f9a8d4)' },
  { id: 'iris-circle', label: 'Flower Splay', mode: 'in', category: 'Mask', trending: true, previewBg: 'radial-gradient(circle,#64748b,#ffffff 65%)' },
  { id: 'black-smoke', label: 'Spooky Zoom', mode: 'in', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#64748b,#09090b)' },
  { id: 'slide-right', label: 'Suitcase Roll', mode: 'in', category: '3D', trending: true, previewBg: 'linear-gradient(90deg,#09090b 48%,#64748b 70%,#38bdf8)' },
  { id: 'grid-scramble', label: 'Dudu Open', mode: 'in', category: 'Mask', trending: true, previewBg: 'repeating-conic-gradient(#6366f1 0% 25%,#14b8a6 0% 50%) 0/14px 14px' },
  { id: 'elastic-warp', label: 'Cartoon Pop', mode: 'in', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#fde047,#f97316,#14b8a6)' },
  { id: 'spin', label: 'Rotate', mode: 'in', category: '3D', trending: true, previewBg: 'conic-gradient(#09090b,#94a3b8,#09090b)' },
  { id: 'glitter-scatter', label: 'Square Sparkler', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle at 60% 30%,#f8fafc,#09090b 45%)' },
  { id: 'polaroid-zoom', label: 'Giant Back Past', mode: 'in', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#fef3c7,#fb7185,#cbd5e1)' },
  { id: 'firework-wipe', label: 'Comic Burst', mode: 'in', category: 'Light', trending: true, previewBg: 'linear-gradient(135deg,#4338ca,#fde047,#1e1b4b)' },
  { id: 'snow-pile', label: 'Garden Drop', mode: 'in', category: 'Mask', trending: true, previewBg: 'linear-gradient(180deg,#09090b 25%,#a78bfa 60%,#4ade80)' },
  { id: 'radiant-focus', label: 'Sparkle Beast', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#fef08a,#ea580c 45%,#09090b)' },
  { id: 'teleport-rings', label: 'Electro Portal', mode: 'in', category: 'Glitch', trending: true, previewBg: 'radial-gradient(circle,#f8fafc,#a855f7 45%,#3b0764)' },
  { id: 'static-wipe', label: '90s TV Ad', mode: 'in', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#f8fafc,#64748b,#0f172a)' },
  { id: 'glow-transform', label: 'Glowing Polybox', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle at 70% 50%,#fef9c3,#84cc16 30%,#09090b 70%)' },
  { id: 'shake-rotate', label: 'Shake Slide', mode: 'in', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#475569,#94a3b8,#1e293b)' },
  { id: 'turn-cover', label: 'Pagefold Reveal', mode: 'in', category: '3D', trending: true, previewBg: 'linear-gradient(110deg,#09090b 20%,#f8fafc 45%,#e2e8f0)' },
  { id: 'glitter-blast', label: 'Wizard Dust', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#38bdf8,#09090b 55%)' },
  { id: 'violet-nexus', label: 'Strange Portal', mode: 'in', category: 'Mask', trending: true, previewBg: 'radial-gradient(circle,#94a3b8,#1e293b)' },
  { id: 'prism-strip', label: 'Demo Back', mode: 'in', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#334155,#6366f1,#0f172a)' },
  { id: 'calendar-turn', label: '2026 Calendar', mode: 'in', category: '3D', trending: true, previewBg: 'linear-gradient(180deg,#0284c7 25%,#f8fafc 25%)' },
  { id: 'tile-reveal', label: 'Space Cross', mode: 'in', category: '3D', trending: true, previewBg: 'repeating-conic-gradient(#09090b 0% 25%,#475569 0% 50%) 0/14px 14px' },
  { id: 'radial-flash', label: 'Twinkle Zoom', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#ffffff,#0f172a 70%)' },
  { id: 'flash', label: 'Cam Flash', mode: 'in', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#f59e0b,#475569,#0f172a)' },
  { id: 'voltage-wipe', label: 'Laser Gate', mode: 'in', category: 'Light', trending: true, previewBg: 'linear-gradient(180deg,#09090b 45%,#f97316 50%,#09090b 55%)' },
  { id: 'shatter', label: 'Dimension Puzzle', mode: 'in', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#64748b,#020617)' },
  { id: 'rainbow-ripple', label: 'Ultra Beams', mode: 'in', category: 'Light', trending: true, previewBg: 'linear-gradient(180deg,#38bdf8,#a855f7 50%,#ec4899)' },
  { id: 'slide-left', label: 'Slide Left', mode: 'in', category: 'Basic', previewBg: 'linear-gradient(90deg,#0f172a,#38bdf8)' },
  { id: 'slide-up', label: 'Slide Up', mode: 'in', category: 'Basic', previewBg: 'linear-gradient(0deg,#0f172a,#14b8a6)' },
  { id: 'zoom-in', label: 'Zoom In', mode: 'in', category: 'Basic', previewBg: 'radial-gradient(circle,#38bdf8,#0f172a)' },
  { id: 'wipe-left', label: 'Wipe Left', mode: 'in', category: 'Mask', previewBg: 'linear-gradient(90deg,#14b8a6 50%,#1e293b 50%)' },
  { id: 'blur', label: 'Blur In', mode: 'in', category: 'Basic', previewBg: 'radial-gradient(circle,#94a3b8,#1e293b)' },

  // === OUT (from screenshot 6) ===
  { id: 'none', label: 'None', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#1e293b,#334155)' },
  { id: 'fade', label: 'Fade Out', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#451a03,#09090b)' },
  { id: 'black-smoke', label: 'Smoke Hours', mode: 'out', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#fb923c,#7c2d12,#09090b)' },
  { id: 'dissolve', label: 'Happy Ending', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#f97316,#7c2d12)' },
  { id: 'rings', label: 'Magic Ring Out', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#fde047,#ea580c,#431407)' },
  { id: 'flash', label: 'Color Flashes', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#ffffff,#fb923c)' },
  { id: 'blur', label: 'Blur Out', mode: 'out', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#fdba74,#9a3412)' },
  { id: 'polaroid-shift', label: 'Fallen Gallery', mode: 'out', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#fb923c,#431407)' },
  { id: 'wipe-diag', label: 'Woven Sweep', mode: 'out', category: 'Mask', trending: true, previewBg: 'linear-gradient(135deg,#f97316,#09090b)' },
  { id: 'wipe-blob', label: 'Screen Wipe', mode: 'out', category: 'Mask', trending: true, previewBg: 'radial-gradient(circle,#fb923c 45%,#09090b 65%)' },
  { id: 'panel-open', label: 'Kinetic Tunneling', mode: 'out', category: '3D', trending: true, previewBg: 'repeating-linear-gradient(90deg,#09090b 0 8px,#ea580c 8px 16px)' },
  { id: 'wipe-left', label: 'Plane Wipe', mode: 'out', category: 'Mask', trending: true, previewBg: 'linear-gradient(90deg,#f97316 55%,#1e293b 55%)' },
  { id: 'shake-rotate', label: 'Spider Grab', mode: 'out', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#ea580c,#09090b)' },
  { id: 'accordion', label: 'Envelope Fold', mode: 'out', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#fdba74,#7c2d12)' },
  { id: 'ink-bleeds', label: 'Paint Mess', mode: 'out', category: 'Mask', trending: true, previewBg: 'radial-gradient(circle,#f97316,#7c2d12)' },
  { id: 'frame-swap', label: 'Suspend Cards', mode: 'out', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#fb923c,#1e293b)' },
  { id: 'elastic-warp', label: 'Cartoon Crunch', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#ea580c,#fde047)' },
  { id: 'firework-spread', label: 'Gas Burst', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#fef08a,#f97316,#09090b)' },
  { id: 'flip-3d', label: 'Portrait Throw', mode: 'out', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#f97316,#334155)' },
  { id: 'pixel-scatter', label: 'Disperse', mode: 'out', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#fb923c,#78350f)' },
  { id: 'slide-right', label: 'Side Slide', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(90deg,#f97316,#ea580c)' },
  { id: 'shatter', label: 'Smash Out', mode: 'out', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#22d3ee,#a855f7,#4ade80)' },
  { id: 'wave-warp', label: 'Space Warp', mode: 'out', category: 'Glitch', trending: true, previewBg: 'radial-gradient(circle,#fde047,#ec4899)' },
  { id: 'silver-coins', label: 'Cash Out', mode: 'out', category: 'Light', trending: true, previewBg: 'linear-gradient(135deg,#78350f,#fb923c,#fde68a)' },
  { id: 'radial-flash', label: 'Negative Flash', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#f8fafc,#f97316)' },
  { id: 'glitter-scatter', label: 'Twinkle Ashes', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#fef08a,#fb923c,#7c2d12)' },
  { id: 'iris-octa', label: 'Whole Again', mode: 'out', category: 'Mask', trending: true, previewBg: 'conic-gradient(#09090b,#ea580c,#09090b)' },
  { id: 'slide-left', label: 'Slide Left', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(90deg,#f97316 55%,#09090b 55%)' },
  { id: 'window-swipe', label: 'Xmas Window', mode: 'out', category: 'Mask', trending: true, previewBg: 'linear-gradient(135deg,#fb923c,#431407)' },
  { id: 'zoom-out', label: 'Insert Film', mode: 'out', category: 'Basic', trending: true, previewBg: 'linear-gradient(90deg,#7c2d12,#fb923c,#7c2d12)' },
  { id: 'cupid-bear-pop', label: 'Heart Out', mode: 'out', category: 'Light', trending: true, previewBg: 'radial-gradient(circle,#fb7185,#ea580c)' },
  { id: 'line-flips', label: 'Stagger Out', mode: 'out', category: 'Glitch', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#22d3ee,#f97316)' },
  { id: 'snow-drift', label: 'Frozen Over', mode: 'out', category: 'Light', trending: true, previewBg: 'linear-gradient(135deg,#bae6fd,#fb923c)' },
  { id: 'spin', label: 'Tornado Off', mode: 'out', category: '3D', trending: true, previewBg: 'conic-gradient(#fb923c,#431407,#fb923c)' },

  // === COMBO (from screenshot 7) ===
  { id: 'none', label: 'None', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#1e293b,#334155)' },
  { id: 'dynamic-shake-2', label: 'Dynamic Shake II', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(135deg,#78350f,#d6b88d,#1c1917)' },
  { id: 'roll-in-out-2', label: 'Roll In&Out 2', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(120deg,#facc15,#475569,#f8fafc)' },
  { id: 'flip-4', label: 'Flip 4', mode: 'combo', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#facc15,#334155)' },
  { id: 'pendulum-2', label: 'Pendulum 2', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#eab308,#1e293b)' },
  { id: 'sway-in', label: 'Sway In', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#facc15,#334155)' },
  { id: 'sway-out', label: 'Sway Out', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#fde047,#475569)' },
  { id: 'zoom-2', label: 'Zoom 2', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'radial-gradient(circle,#facc15,#475569)' },
  { id: 'poppy-candy', label: 'Poppy Candy', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#9a3412,#fef3c7,#1c1917)' },
  { id: 'wobble', label: 'Wobble', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#eab308,#64748b)' },
  { id: 'spin', label: 'Spin', mode: 'combo', category: '3D', trending: true, previewBg: 'conic-gradient(#facc15,#1e293b,#fde047,#1e293b)' },
  { id: 'bounce-1', label: 'Bounce 1', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(180deg,#facc15,#334155)' },
  { id: 'pan-right', label: 'Pan Right', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(90deg,#334155,#facc15)' },
  { id: 'pan-left', label: 'Pan Left', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(270deg,#334155,#facc15)' },
  { id: 'zoom-1', label: 'Zoom 1', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'radial-gradient(circle,#fde047,#1e293b)' },
  { id: 'wave-option', label: 'Wave Motion', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(135deg,#ef4444,#1e293b)' },
  { id: 'distort-left', label: 'Distort Left', mode: 'combo', category: '3D', trending: true, previewBg: 'linear-gradient(90deg,#0f172a,#facc15,#334155)' },
  { id: 'fall-right', label: 'Fall Right', mode: 'combo', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#facc15,#78350f)' },
  { id: 'bouncy-rush', label: 'Bouncy Rush', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(135deg,#d6d3d1,#78350f)' },
  { id: 'spin-rise', label: 'Spin Rise', mode: 'combo', category: '3D', trending: true, previewBg: 'conic-gradient(#334155,#facc15,#334155)' },
  { id: 'dynamic-shake-1', label: 'Dynamic Shake I', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#fb923c,#09090b)' },
  { id: 'bend-zoom', label: 'Bend-Zoom', mode: 'combo', category: '3D', trending: true, previewBg: 'radial-gradient(circle,#facc15,#0f172a)' },
  { id: 'spinning-top-1', label: 'Spinning Top 1', mode: 'combo', category: '3D', trending: true, previewBg: 'conic-gradient(#facc15,#09090b,#fde047,#09090b)' },
  { id: 'left-zoom', label: 'Left Zoom', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(90deg,#facc15,#334155)' },
  { id: 'train-1', label: 'Train 1', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(90deg,#1e293b,#facc15 50%,#1e293b)' },
  { id: 'zoom-spin', label: 'Zoom Spin', mode: 'combo', category: '3D', trending: true, previewBg: 'conic-gradient(#fde047,#334155,#facc15)' },
  { id: 'stirring', label: 'Stirring', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'radial-gradient(circle,#fde68a,#78350f)' },
  { id: 'slide-wave', label: 'Slide Wave', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(90deg,#44403c,#d6d3d1,#44403c)' },
  { id: 'fall-bounce-right', label: 'Fall Bounce Right', mode: 'combo', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#f8fafc,#facc15,#1e293b)' },
  { id: 'smartphone-1', label: 'Smartphone 1', mode: 'combo', category: '3D', trending: true, previewBg: 'linear-gradient(135deg,#09090b,#312e81)' },
  { id: 'smaller', label: 'Smaller', mode: 'combo', category: 'Basic', trending: true, previewBg: 'radial-gradient(circle,#facc15 35%,#09090b 75%)' },
  { id: 'flash-movement-1', label: 'Flash Movement I', mode: 'combo', category: 'Cam Motion', trending: true, previewBg: 'linear-gradient(135deg,#f8fafc,#78350f,#09090b)' },
  { id: 'pendulum-1', label: 'Pendulum 1', mode: 'combo', category: 'Basic', trending: true, previewBg: 'linear-gradient(135deg,#facc15,#475569)' },
];
