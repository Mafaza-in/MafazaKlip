export type EffectCategory =
  | 'semua'
  | 'light'
  | 'glitch'
  | 'retro'
  | 'party'
  | 'motion'
  | 'distortion'
  | 'frame';

export type EffectArchetype =
  | 'none'
  | 'vignette'
  | 'grain'
  | 'rgb-split'
  | 'shake'
  | 'vhs'
  | 'pixelate'
  | 'mirror'
  | 'soft-blur'
  | 'bokeh'
  | 'sparkle'
  | 'ray-burst'
  | 'prism-scan'
  | 'neon-border'
  | 'led-wave'
  | 'light-sweep'
  | 'duotone'
  | 'thermal'
  | 'ultra-glow'
  | 'fog-swirl'
  | 'purple-streaks'
  | 'glitch-wave'
  | 'glitch-bars'
  | 'scanline-static'
  | 'cyber-hud'
  | 'cmyk-pump'
  | 'slice-offset'
  | 'pixel-grid'
  | 'rgb-dissolve'
  | 'analog-frame'
  | 'film-collage'
  | 'archival-damage'
  | 'sepia-rave'
  | 'dark-fade'
  | 'print-cam'
  | 'confetti'
  | 'snow'
  | 'hearts'
  | 'autumn'
  | 'holiday-garland'
  | 'christmas-play'
  | 'clock-gears'
  | 'gold-timer'
  | 'bolts'
  | 'equations'
  | 'zoom-pulse'
  | 'bounce'
  | 'spin-orbit'
  | 'ring-pulse'
  | 'wave-distort'
  | 'stretch-warp'
  | 'chrome-flow'
  | 'eroded-hole'
  | 'fire-wave'
  | 'frame-border'
  | 'grid-tiles'
  | 'nine-grid'
  | 'shoji-doors'
  | 'paper-rip'
  | 'slanted-wipe'
  | 'close-window'
  | 'scroll-gap'
  | 'tile-shatter';

export interface EffectDef {
  id: string;
  label: string;
  category: Exclude<EffectCategory, 'semua'>;
  archetype: EffectArchetype;
  accent?: string;
  accent2?: string;
  previewBg: string;
  desc: string;
}

export const EFFECT_CATEGORIES: { id: EffectCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'light', label: 'Cahaya & Neon' },
  { id: 'glitch', label: 'Glitch & Cyber' },
  { id: 'retro', label: 'Retro & Film' },
  { id: 'party', label: 'Pesta & Musiman' },
  { id: 'motion', label: 'Gerak & 3D' },
  { id: 'distortion', label: 'Distorsi & Warp' },
  { id: 'frame', label: 'Bingkai & Grid' },
];

export const EFFECT_CATALOG: EffectDef[] = [
  // === DEFAULT / KLASIK ===
  { id: 'none', label: 'Tidak Ada', category: 'retro', archetype: 'none', previewBg: 'linear-gradient(135deg,#1e293b,#334155)', desc: 'Tampilan normal' },

  // === CAHAYA & NEON (LIGHT) ===
  { id: 'super-bokeh-spot', label: 'Super Bokeh Spot', category: 'light', archetype: 'bokeh', accent: '#fde68a', accent2: '#f472b6', previewBg: 'radial-gradient(circle at 25% 35%,#fde68a 0%,transparent 32%),radial-gradient(circle at 75% 65%,#f472b6 0%,transparent 35%),linear-gradient(135deg,#1e293b,#475569)', desc: 'Bulatan bokeh berkilau' },
  { id: 'bokeh-pink', label: 'Bokeh Pink', category: 'light', archetype: 'bokeh', accent: '#f472b6', accent2: '#a855f7', previewBg: 'radial-gradient(circle at 30% 40%,#f472b6,transparent 40%),radial-gradient(circle at 72% 60%,#c084fc,transparent 42%),linear-gradient(135deg,#3b0764,#831843)', desc: 'Bokeh lembut merah muda' },
  { id: 'xmas-bokeh-glow', label: 'Xmas Bokeh Glow', category: 'light', archetype: 'bokeh', accent: '#6ee7b7', accent2: '#fef08a', previewBg: 'radial-gradient(circle at 30% 35%,#fef08a,transparent 35%),radial-gradient(circle at 70% 60%,#34d399,transparent 40%),linear-gradient(135deg,#064e3b,#1e3a8a)', desc: 'Pendar bokeh hijau emas' },
  { id: 'center-spot-light', label: 'Center Spot Light', category: 'light', archetype: 'light-sweep', accent: '#ffffff', accent2: '#38bdf8', previewBg: 'radial-gradient(circle,#fef9c3 0%,#38bdf8 38%,#0f172a 85%)', desc: 'Sorotan lampu tengah' },
  { id: 'prism-scanlines', label: 'Prism Scanlines', category: 'light', archetype: 'prism-scan', accent: '#22d3ee', accent2: '#f472b6', previewBg: 'repeating-linear-gradient(0deg,#0f172a 0 4px,#22d3ee 4px 6px,#f472b6 6px 8px)', desc: 'Garis prisma berkilau' },
  { id: 'led-borders', label: 'LED Borders', category: 'light', archetype: 'neon-border', accent: '#a855f7', accent2: '#22d3ee', previewBg: 'linear-gradient(135deg,#a855f7,#ec4899,#22d3ee)', desc: 'Bingkai lampu LED neon' },
  { id: 'led-run', label: 'LED Run', category: 'light', archetype: 'neon-border', accent: '#38bdf8', accent2: '#f472b6', previewBg: 'linear-gradient(90deg,#0f172a,#38bdf8 50%,#ec4899)', desc: 'Lampu LED berjalan' },
  { id: 'gold-led-wave', label: 'Gold LED Wave', category: 'light', archetype: 'led-wave', accent: '#facc15', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#0369a1,#facc15,#0f172a)', desc: 'Gelombang LED emas' },
  { id: 'rainbow-glare', label: 'Rainbow Glare', category: 'light', archetype: 'prism-scan', accent: '#ec4899', accent2: '#38bdf8', previewBg: 'linear-gradient(120deg,#ef4444,#f59e0b,#10b981,#38bdf8,#a855f7)', desc: 'Silau spektrum pelangi' },
  { id: 'rgb-neon-flash', label: 'RGB Neon Flash', category: 'light', archetype: 'light-sweep', accent: '#22d3ee', accent2: '#e879f9', previewBg: 'linear-gradient(135deg,#312e81,#22d3ee,#f0abfc)', desc: 'Kilatan neon RGB' },
  { id: 'gold-ray-flash', label: 'Gold Ray Flash', category: 'light', archetype: 'ray-burst', accent: '#fde047', accent2: '#fb923c', previewBg: 'conic-gradient(from 45deg,#78350f,#fde047,#fb923c,#78350f)', desc: 'Sorotan sinar emas' },
  { id: 'neon-ray-fan', label: 'Neon Ray Fan', category: 'light', archetype: 'ray-burst', accent: '#3b82f6', accent2: '#ec4899', previewBg: 'conic-gradient(#1d4ed8,#09090b 20%,#ec4899 40%,#38bdf8 60%,#09090b 80%)', desc: 'Kipas sinar neon biru' },
  { id: 'sunburst-lines', label: 'Sunburst Lines', category: 'light', archetype: 'ray-burst', accent: '#facc15', accent2: '#f97316', previewBg: 'repeating-conic-gradient(#f59e0b 0 15deg,#fde68a 15deg 30deg)', desc: 'Garis sinar matahari' },
  { id: 'rotated-beam', label: 'Rotated Beam', category: 'light', archetype: 'light-sweep', accent: '#f97316', accent2: '#fef08a', previewBg: 'linear-gradient(125deg,#1e293b 30%,#f97316 50%,#fef08a 58%,#1e293b 78%)', desc: 'Sinar putar hangat' },
  { id: 'drifting-beam', label: 'Drifting Beam', category: 'light', archetype: 'light-sweep', accent: '#38bdf8', accent2: '#e0f2fe', previewBg: 'linear-gradient(110deg,#0c4a6e,#7dd3fc 50%,#0c4a6e)', desc: 'Cahaya melayang halus' },
  { id: 'ethereal-light', label: 'Ethereal Light', category: 'light', archetype: 'bokeh', accent: '#e0f2fe', accent2: '#7dd3fc', previewBg: 'radial-gradient(circle,#e0f2fe,#38bdf8 55%,#0c4a6e)', desc: 'Pendar cahaya lembut' },
  { id: 'golden-glints', label: 'Golden Glints', category: 'light', archetype: 'sparkle', accent: '#fef08a', accent2: '#f59e0b', previewBg: 'radial-gradient(circle at 60% 35%,#fef9c3,#78350f 70%,#1e1b4b)', desc: 'Kilauan bintang emas' },
  { id: 'purple-streaks', label: 'Purple Streaks', category: 'light', archetype: 'purple-streaks', accent: '#a855f7', accent2: '#38bdf8', previewBg: 'repeating-linear-gradient(90deg,#1e1b4b 0 12px,#a855f7 12px 18px,#38bdf8 18px 22px)', desc: 'Goresan cahaya ungu' },
  { id: 'sparkle-burst', label: 'Sparkle Burst', category: 'light', archetype: 'sparkle', accent: '#ffffff', accent2: '#fde047', previewBg: 'radial-gradient(circle,#ffffff,#38bdf8 45%,#0f172a)', desc: 'Ledakan kilau bintang' },
  { id: 'golden-flies', label: 'Golden Flies', category: 'light', archetype: 'sparkle', accent: '#facc15', accent2: '#fef9c3', previewBg: 'radial-gradient(circle at 30% 60%,#fde047,transparent 25%),radial-gradient(circle at 75% 30%,#fef08a,transparent 25%),#1e293b', desc: 'Kunang-kunang emas' },
  { id: 'fuzzy-star', label: 'Fuzzy Star', category: 'light', archetype: 'sparkle', accent: '#e0f2fe', accent2: '#c084fc', previewBg: 'radial-gradient(circle,#f8fafc,#64748b 50%,#1e293b)', desc: 'Bintang berpendar kabur' },
  { id: 'ultra-glow', label: 'Ultra Glow', category: 'light', archetype: 'ultra-glow', accent: '#fef08a', accent2: '#14b8a6', previewBg: 'radial-gradient(circle,#fef08a,#14b8a6 55%,#0f172a)', desc: 'Pendar cahaya ultra' },
  { id: 'green-rage', label: 'Green Rage', category: 'light', archetype: 'duotone', accent: '#22c55e', accent2: '#052e16', previewBg: 'linear-gradient(135deg,#052e16,#22c55e,#052e16)', desc: 'Nuansa hijau intens' },
  { id: 'thermal-beats', label: 'Thermal Beats', category: 'light', archetype: 'thermal', accent: '#f43f5e', accent2: '#a855f7', previewBg: 'linear-gradient(135deg,#3b0764,#ec4899,#fb923c,#fde047)', desc: 'Kamera termal berdenyut' },
  { id: 'mask-pulse', label: 'Mask Pulse', category: 'light', archetype: 'ring-pulse', accent: '#f43f5e', accent2: '#6366f1', previewBg: 'radial-gradient(circle,#fb7185,#4338ca)', desc: 'Masker warna berdenyut' },
  { id: 'neon-spiral', label: 'Neon Spiral', category: 'light', archetype: 'spin-orbit', accent: '#22d3ee', accent2: '#a855f7', previewBg: 'conic-gradient(#0f172a,#22d3ee,#a855f7,#0f172a)', desc: 'Spiral cahaya neon' },
  { id: 'glow-ring-swirl', label: 'Glow Ring Swirl', category: 'light', archetype: 'ring-pulse', accent: '#38bdf8', accent2: '#facc15', previewBg: 'radial-gradient(circle,transparent 25%,#38bdf8 32%,#0f172a 70%)', desc: 'Cincin pendar berputar' },
  { id: 'neon-ring-spin', label: 'Neon Ring Spin', category: 'light', archetype: 'ring-pulse', accent: '#ec4899', accent2: '#38bdf8', previewBg: 'conic-gradient(#ec4899,#38bdf8,#1e1b4b,#ec4899)', desc: 'Putaran cincin neon' },
  { id: 'soft-blur', label: 'Blur Halus', category: 'light', archetype: 'soft-blur', accent: '#cbd5e1', previewBg: 'radial-gradient(circle,#cbd5e1,#334155)', desc: 'Fokus lembut mimpi' },
  { id: 'pov-clarity', label: 'POV Clarity', category: 'light', archetype: 'light-sweep', accent: '#e2e8f0', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#cbd5e1,#334155)', desc: 'Kejernihan fokus tajam' },

  // === GLITCH & CYBER ===
  { id: 'rgb-split', label: 'RGB Split', category: 'glitch', archetype: 'rgb-split', accent: '#ef4444', accent2: '#22d3ee', previewBg: 'linear-gradient(90deg,#ef4444,#0f172a 50%,#22d3ee)', desc: 'Pisah kanal warna RGB' },
  { id: 'cyan-red-split', label: 'Cyan Red Split', category: 'glitch', archetype: 'rgb-split', accent: '#06b6d4', accent2: '#f43f5e', previewBg: 'linear-gradient(90deg,#06b6d4,#1e293b 50%,#f43f5e)', desc: 'Pisah warna cyan & merah' },
  { id: 'vhs-color-split', label: 'VHS Color Split', category: 'glitch', archetype: 'vhs', accent: '#22d3ee', accent2: '#ec4899', previewBg: 'repeating-linear-gradient(0deg,#1e293b 0 4px,#22d3ee 4px 5px,#ec4899 5px 6px)', desc: 'Pisah warna pita VHS' },
  { id: 'cmyk-pump', label: 'CMYK Pump', category: 'glitch', archetype: 'cmyk-pump', accent: '#06b6d4', accent2: '#ec4899', previewBg: 'linear-gradient(135deg,#06b6d4,#ec4899,#facc15)', desc: 'Dentuman kanal CMYK' },
  { id: 'scanline-static', label: 'Scanline Static', category: 'glitch', archetype: 'scanline-static', accent: '#38bdf8', accent2: '#0f172a', previewBg: 'repeating-linear-gradient(0deg,#0f172a 0 3px,#38bdf8 3px 4px)', desc: 'Garis statis layar TV' },
  { id: 'glitch-wave', label: 'Glitch Wave', category: 'glitch', archetype: 'glitch-wave', accent: '#22d3ee', accent2: '#a855f7', previewBg: 'linear-gradient(90deg,#0e7490,#a855f7,#0f172a)', desc: 'Gelombang distorsi glitch' },
  { id: 'glitch-bar-rush', label: 'Glitch Bar Rush', category: 'glitch', archetype: 'glitch-bars', accent: '#ef4444', accent2: '#22d3ee', previewBg: 'repeating-linear-gradient(0deg,#0f172a 0 8px,#ef4444 8px 12px,#22d3ee 12px 15px)', desc: 'Balok glitch cepat' },
  { id: 'glitch-beats', label: 'Glitch Beats', category: 'glitch', archetype: 'glitch-bars', accent: '#38bdf8', accent2: '#ec4899', previewBg: 'linear-gradient(135deg,#1e293b,#38bdf8 40%,#ec4899 70%,#0f172a)', desc: 'Glitch mengikuti ritme' },
  { id: 'woozy-glitch', label: 'Woozy Glitch', category: 'glitch', archetype: 'glitch-wave', accent: '#818cf8', accent2: '#2dd4bf', previewBg: 'linear-gradient(120deg,#312e81,#2dd4bf,#1e293b)', desc: 'Glitch goyang halus' },
  { id: 'slice-offset', label: 'Slice Offset', category: 'glitch', archetype: 'slice-offset', accent: '#38bdf8', accent2: '#f472b6', previewBg: 'repeating-linear-gradient(0deg,#1e293b 0 10px,#475569 10px 18px,#38bdf8 18px 20px)', desc: 'Irisan frame bergeser' },
  { id: 'quake-slice', label: 'Quake Slice', category: 'glitch', archetype: 'slice-offset', accent: '#f59e0b', accent2: '#38bdf8', previewBg: 'repeating-linear-gradient(0deg,#0f172a 0 8px,#f59e0b 8px 10px,#334155 10px 20px)', desc: 'Getaran irisan layar' },
  { id: 'cyber-scan', label: 'Cyber Scan', category: 'glitch', archetype: 'cyber-hud', accent: '#14b8a6', accent2: '#38bdf8', previewBg: 'linear-gradient(180deg,#0f172a 30%,#14b8a6 50%,#0f172a 70%)', desc: 'Garis pemindai siber' },
  { id: 'doorbell-scan', label: 'Doorbell Scan', category: 'glitch', archetype: 'cyber-hud', accent: '#ef4444', accent2: '#cbd5e1', previewBg: 'radial-gradient(circle,#64748b,#09090b 75%)', desc: 'Kamera bel pintu HUD' },
  { id: 'glitch-hud-cam', label: 'Glitch HUD Cam', category: 'glitch', archetype: 'cyber-hud', accent: '#e879f9', accent2: '#22d3ee', previewBg: 'linear-gradient(135deg,#0f172a,#c084fc 45%,#22d3ee)', desc: 'Kamera HUD glitch' },
  { id: 'neon-circuit', label: 'Neon Circuit', category: 'glitch', archetype: 'pixel-grid', accent: '#10b981', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#064e3b,#10b981,#0c4a6e)', desc: 'Jalur sirkuit neon' },
  { id: 'pixelate', label: 'Pikselasi', category: 'glitch', archetype: 'pixelate', accent: '#64748b', previewBg: 'repeating-conic-gradient(#1e293b 0% 25%,#475569 0% 50%) 0/12px 12px', desc: 'Efek mozaik retro' },
  { id: 'pixel-grid-glow', label: 'Pixel Grid Glow', category: 'glitch', archetype: 'pixel-grid', accent: '#38bdf8', accent2: '#a855f7', previewBg: 'repeating-conic-gradient(#0c4a6e 0% 25%,#38bdf8 0% 50%) 0/10px 10px', desc: 'Grid piksel berpijar' },
  { id: 'rgb-pixel-dissolve', label: 'RGB Pixel Dissolve', category: 'glitch', archetype: 'rgb-dissolve', accent: '#22d3ee', accent2: '#f43f5e', previewBg: 'repeating-conic-gradient(#0f172a 0% 25%,#22d3ee 0% 50%) 0/8px 8px', desc: 'Larut piksel RGB' },
  { id: 'loading-error', label: 'Loading Error', category: 'glitch', archetype: 'cyber-hud', accent: '#f43f5e', accent2: '#fde047', previewBg: 'linear-gradient(135deg,#0f172a,#475569,#f43f5e)', desc: 'Gangguan sinyal error' },
  { id: 'grid-panic', label: 'Grid Panic', category: 'glitch', archetype: 'pixel-grid', accent: '#ef4444', accent2: '#22d3ee', previewBg: 'repeating-conic-gradient(#1e293b 0% 25%,#ef4444 0% 50%) 0/14px 14px', desc: 'Grid acak panik' },
  { id: 'equation-spam', label: 'Equation Spam', category: 'glitch', archetype: 'equations', accent: '#e2e8f0', accent2: '#14b8a6', previewBg: 'linear-gradient(135deg,#0f172a,#334155)', desc: 'Rumus matematika melayang' },

  // === RETRO & FILM ===
  { id: 'vignette', label: 'Vignette', category: 'retro', archetype: 'vignette', accent: '#000000', previewBg: 'radial-gradient(circle,#475569,#020617)', desc: 'Sudut gelap sinematik' },
  { id: 'grain', label: 'Film Grain', category: 'retro', archetype: 'grain', accent: '#e2e8f0', previewBg: 'linear-gradient(135deg,#334155,#64748b)', desc: 'Bintik noise analog' },
  { id: 'vhs', label: 'Retro VHS', category: 'retro', archetype: 'vhs', accent: '#94a3b8', previewBg: 'repeating-linear-gradient(0deg,#1e293b 0 4px,#475569 4px 6px)', desc: 'Garis pita kaset lama' },
  { id: 'analog-frame', label: 'Analog Frame', category: 'retro', archetype: 'analog-frame', accent: '#facc15', accent2: '#0f172a', previewBg: 'linear-gradient(180deg,#0284c7,#38bdf8 70%,#0f172a)', desc: 'Bingkai roll film 35mm' },
  { id: 'film-collage', label: 'Film Collage', category: 'retro', archetype: 'film-collage', accent: '#f8fafc', accent2: '#0f172a', previewBg: 'linear-gradient(180deg,#1e293b 48%,#e2e8f0 48%,#e2e8f0 52%,#334155 52%)', desc: 'Kolase beberapa frame' },
  { id: 'film-frame-pop', label: 'Film Frame Pop', category: 'retro', archetype: 'analog-frame', accent: '#f8fafc', accent2: '#334155', previewBg: 'linear-gradient(135deg,#64748b,#0f172a)', desc: 'Strip film muncul pop' },
  { id: 'film-grain-fade', label: 'Film Grain Fade', category: 'retro', archetype: 'grain', accent: '#d6d3d1', previewBg: 'linear-gradient(135deg,#57534e,#d6d3d1)', desc: 'Bintik film memudar' },
  { id: 'dark-film-fade', label: 'Dark Film Fade', category: 'retro', archetype: 'dark-fade', accent: '#09090b', accent2: '#475569', previewBg: 'linear-gradient(135deg,#09090b,#334155)', desc: 'Gelap pudar film lama' },
  { id: 'archival-damage', label: 'Archival Damage', category: 'retro', archetype: 'archival-damage', accent: '#fef3c7', accent2: '#09090b', previewBg: 'linear-gradient(135deg,#1e293b,#475569,#78716c)', desc: 'Goresan pita arsip' },
  { id: 'sepia-rave', label: 'Sepia Rave', category: 'retro', archetype: 'sepia-rave', accent: '#d6b88d', accent2: '#78350f', previewBg: 'linear-gradient(135deg,#451a03,#a16207,#fde68a)', desc: 'Sepia berdenyut retro' },
  { id: 'sooty-time', label: 'Sooty Time', category: 'retro', archetype: 'archival-damage', accent: '#57534e', accent2: '#09090b', previewBg: 'linear-gradient(135deg,#292524,#57534e,#a8a29e)', desc: 'Noda jelaga waktu' },
  { id: 'print-cam', label: 'Print Cam', category: 'retro', archetype: 'print-cam', accent: '#f8fafc', accent2: '#991b1b', previewBg: 'linear-gradient(135deg,#e7e5e4,#78716c 60%,#44403c)', desc: 'Cetak foto instan' },
  { id: 'duotone-shift', label: 'Duotone Shift', category: 'retro', archetype: 'duotone', accent: '#14b8a6', accent2: '#f43f5e', previewBg: 'linear-gradient(135deg,#0f766e,#f43f5e)', desc: 'Pergeseran dua warna' },
  { id: 'fog-swirl', label: 'Fog Swirl', category: 'retro', archetype: 'fog-swirl', accent: '#cbd5e1', accent2: '#475569', previewBg: 'radial-gradient(circle,#e2e8f0,#64748b,#0f172a)', desc: 'Kabut putih berputar' },
  { id: 'camouflage-waft', label: 'Camouflage Waft', category: 'retro', archetype: 'fog-swirl', accent: '#fb923c', accent2: '#475569', previewBg: 'linear-gradient(135deg,#9a3412,#fdba74,#334155)', desc: 'Kabut warna kamuflase' },
  { id: 'dark-detach', label: 'Dark Detach', category: 'retro', archetype: 'dark-fade', accent: '#1e1b4b', accent2: '#06b6d4', previewBg: 'radial-gradient(circle,#0ea5e9,#09090b 75%)', desc: 'Latar gelap terpisah' },

  // === PESTA & MUSIMAN (PARTY & SEASONAL) ===
  { id: 'christmas-play', label: 'Christmas Play', category: 'party', archetype: 'christmas-play', accent: '#dc2626', accent2: '#7f1d1d', previewBg: 'repeating-linear-gradient(90deg,#7f1d1d 0 8px,#dc2626 8px 16px)', desc: 'Tirai merah panggung natal' },
  { id: 'festive-decors', label: 'Festive Decors', category: 'party', archetype: 'holiday-garland', accent: '#fde047', accent2: '#fb923c', previewBg: 'radial-gradient(circle at 50% 0%,#fef08a,#ea580c 60%,#431407)', desc: 'Lampu hias pesta hangat' },
  { id: 'holiday-garland', label: 'Holiday Garland', category: 'party', archetype: 'holiday-garland', accent: '#ef4444', accent2: '#22c55e', previewBg: 'linear-gradient(180deg,#15803d,#ef4444 35%,#f8fafc 75%)', desc: 'Untaian hiasan liburan' },
  { id: 'gold-confetti', label: 'Gold Confetti', category: 'party', archetype: 'confetti', accent: '#facc15', accent2: '#fef08a', previewBg: 'linear-gradient(135deg,#451a03,#facc15,#fef9c3)', desc: 'Hujan konfeti emas' },
  { id: 'confetti-bloom', label: 'Confetti Bloom', category: 'party', archetype: 'confetti', accent: '#f43f5e', accent2: '#facc15', previewBg: 'radial-gradient(circle,#fde047,#f43f5e,#312e81)', desc: 'Ledakan konfeti warna' },
  { id: 'celebration-glow', label: 'Celebration Glow', category: 'party', archetype: 'sparkle', accent: '#fde68a', accent2: '#fb7185', previewBg: 'radial-gradient(circle,#fef3c7,#fb7185,#4c1d95)', desc: 'Pendar cahaya perayaan' },
  { id: 'snow-shower', label: 'Snow Shower', category: 'party', archetype: 'snow', accent: '#ffffff', accent2: '#bae6fd', previewBg: 'linear-gradient(180deg,#334155,#93c5fd,#f8fafc)', desc: 'Hujan salju turun' },
  { id: 'snowy-glow', label: 'Snowy Glow', category: 'party', archetype: 'snow', accent: '#e0f2fe', accent2: '#a855f7', previewBg: 'radial-gradient(circle,#e0f2fe,#6366f1,#0f172a)', desc: 'Kilau salju lembut' },
  { id: 'jelly-heart', label: 'Jelly Heart', category: 'party', archetype: 'hearts', accent: '#f472b6', accent2: '#fb7185', previewBg: 'radial-gradient(circle,#fbcfe8,#ec4899,#4c1d95)', desc: 'Hati kenyal melayang' },
  { id: 'peach-inflate', label: 'Peach Inflate', category: 'party', archetype: 'hearts', accent: '#fb7185', accent2: '#fdba74', previewBg: 'linear-gradient(135deg,#9a3412,#fb7185,#fed7aa)', desc: 'Gelembung hati persik' },
  { id: 'heart-halo', label: 'Heart Halo', category: 'party', archetype: 'hearts', accent: '#f43f5e', accent2: '#fde68a', previewBg: 'radial-gradient(circle,#fda4af,#be123c,#1e293b)', desc: 'Lingkaran hati di atas' },
  { id: 'love-photo-fall', label: 'Love Photo Fall', category: 'party', archetype: 'hearts', accent: '#ec4899', accent2: '#f8fafc', previewBg: 'linear-gradient(180deg,#831843,#ec4899,#334155)', desc: 'Foto & hati berguguran' },
  { id: 'autumn-emoji', label: 'Autumn Emoji', category: 'party', archetype: 'autumn', accent: '#f97316', accent2: '#eab308', previewBg: 'linear-gradient(135deg,#7c2d12,#f97316,#fde047)', desc: 'Daun musim gugur' },
  { id: 'gear-clock-wipe', label: 'Gear Clock Wipe', category: 'party', archetype: 'clock-gears', accent: '#facc15', accent2: '#581c87', previewBg: 'radial-gradient(circle,#f8fafc 28%,#581c87 35%,#facc15)', desc: 'Roda gigi jam tahun baru' },
  { id: 'gold-timer', label: 'Gold Timer', category: 'party', archetype: 'gold-timer', accent: '#facc15', accent2: '#0f172a', previewBg: 'radial-gradient(circle,#facc15,#451a03,#0f172a)', desc: 'Timer hitung mundur emas' },
  { id: 'bolts', label: 'Bolts', category: 'party', archetype: 'bolts', accent: '#facc15', accent2: '#fb923c', previewBg: 'linear-gradient(135deg,#ea580c,#facc15,#431407)', desc: 'Kilatan petir & energi' },
  { id: 'emerging-particles', label: 'Emerging Particles', category: 'party', archetype: 'sparkle', accent: '#38bdf8', accent2: '#f8fafc', previewBg: 'radial-gradient(circle,#e0f2fe,#0369a1,#0f172a)', desc: 'Partikel muncul menyebar' },
  { id: 'cobweb-motion', label: 'Cobweb Motion', category: 'party', archetype: 'neon-border', accent: '#ef4444', accent2: '#3b82f6', previewBg: 'radial-gradient(circle,#1e293b,#1d4ed8 70%,#ef4444)', desc: 'Jaring laba-laba bergerak' },

  // === GERAK & 3D (MOTION & 3D) ===
  { id: 'shake', label: 'Guncangan', category: 'motion', archetype: 'shake', accent: '#f59e0b', previewBg: 'linear-gradient(135deg,#334155,#f59e0b)', desc: 'Efek getar kamera' },
  { id: 'squash-bounce', label: 'Squash Bounce', category: 'motion', archetype: 'bounce', accent: '#94a3b8', previewBg: 'linear-gradient(180deg,#cbd5e1,#334155)', desc: 'Pantul lentur vertikal' },
  { id: 'stretch-jump', label: 'Stretch Jump', category: 'motion', archetype: 'bounce', accent: '#38bdf8', previewBg: 'linear-gradient(0deg,#0f172a,#38bdf8)', desc: 'Lompat meregang ritmis' },
  { id: 'stretch-spam', label: 'Stretch Spam', category: 'motion', archetype: 'stretch-warp', accent: '#cbd5e1', previewBg: 'linear-gradient(90deg,#334155,#cbd5e1,#334155)', desc: 'Regangan cepat berulang' },
  { id: 'prism-spin', label: 'Prism Spin', category: 'motion', archetype: 'spin-orbit', accent: '#38bdf8', accent2: '#f472b6', previewBg: 'conic-gradient(#38bdf8,#f472b6,#1e293b,#38bdf8)', desc: 'Putaran prisma 3D' },
  { id: 'cube-glow', label: 'Cube Glow', category: 'motion', archetype: 'spin-orbit', accent: '#22d3ee', accent2: '#64748b', previewBg: 'linear-gradient(135deg,#0c4a6e,#e2e8f0,#0f172a)', desc: 'Kubus 3D berpijar' },
  { id: 'pixel-cube-rise', label: 'Pixel Cube Rise', category: 'motion', archetype: 'pixel-grid', accent: '#60a5fa', accent2: '#e2e8f0', previewBg: 'linear-gradient(135deg,#1d4ed8,#93c5fd,#0f172a)', desc: 'Kubus piksel naik' },
  { id: 'hologram-orbit', label: 'Hologram Orbit', category: 'motion', archetype: 'spin-orbit', accent: '#a78bfa', accent2: '#22d3ee', previewBg: 'radial-gradient(circle,#f8fafc,#6366f1 45%,#020617)', desc: 'Orbit hologram 3D' },
  { id: 'hoops-converge', label: 'Hoops Converge', category: 'motion', archetype: 'ring-pulse', accent: '#f59e0b', accent2: '#38bdf8', previewBg: 'radial-gradient(circle,transparent 20%,#f59e0b 28%,transparent 35%,#38bdf8 55%,#0f172a)', desc: 'Cincin menyatu ke tengah' },
  { id: 'ribbon-surge', label: 'Ribbon Surge', category: 'motion', archetype: 'light-sweep', accent: '#cbd5e1', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#1e293b,#e2e8f0,#334155)', desc: 'Gelombang pita bergerak' },
  { id: 'red-vortex-fade', label: 'Red Vortex Fade', category: 'motion', archetype: 'ring-pulse', accent: '#ef4444', accent2: '#0f172a', previewBg: 'conic-gradient(#7f1d1d,#ef4444,#0f172a,#ef4444)', desc: 'Pusaran merah memudar' },
  { id: 'rgb-ring-expand', label: 'RGB Ring Expand', category: 'motion', archetype: 'ring-pulse', accent: '#22d3ee', accent2: '#f43f5e', previewBg: 'radial-gradient(circle,#22d3ee,#f43f5e 48%,#0f172a)', desc: 'Cincin RGB mengembang' },
  { id: 'ring-spark-burst', label: 'Ring Spark Burst', category: 'motion', archetype: 'ring-pulse', accent: '#facc15', accent2: '#38bdf8', previewBg: 'radial-gradient(circle,#fde047,#0ea5e9 55%,#0f172a)', desc: 'Ledakan percikan cincin' },
  { id: 'green-ring-grow', label: 'Green Ring Grow', category: 'motion', archetype: 'ring-pulse', accent: '#22c55e', accent2: '#0f172a', previewBg: 'radial-gradient(circle,#22c55e,#064e3b,#0f172a)', desc: 'Cincin hijau membesar' },
  { id: 'signal-spin', label: 'Signal Spin', category: 'motion', archetype: 'spin-orbit', accent: '#94a3b8', accent2: '#38bdf8', previewBg: 'conic-gradient(#0f172a,#94a3b8,#0f172a)', desc: 'Putaran radar sinyal' },
  { id: 'layer-expand', label: 'Layer Expand', category: 'motion', archetype: 'zoom-pulse', accent: '#cbd5e1', previewBg: 'radial-gradient(circle,#f8fafc,#475569,#0f172a)', desc: 'Lapisan frame mengembang' },
  { id: 'neon-tile-pop', label: 'Neon Tile Pop', category: 'motion', archetype: 'zoom-pulse', accent: '#ec4899', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#831843,#ec4899,#38bdf8)', desc: 'Ubin neon memantul' },
  { id: 'edge-snap', label: 'Edge Snap', category: 'motion', archetype: 'zoom-pulse', accent: '#f8fafc', previewBg: 'linear-gradient(180deg,#64748b,#0f172a)', desc: 'Hentakan sudut tajam' },
  { id: 'ripple-circles', label: 'Ripple Circles', category: 'motion', archetype: 'ring-pulse', accent: '#e2e8f0', accent2: '#64748b', previewBg: 'radial-gradient(circle,transparent 20%,#cbd5e1 25%,transparent 35%,#94a3b8 48%,#1e293b)', desc: 'Riak lingkaran konsentris' },
  { id: 'kinetic-dots', label: 'Kinetic Dots', category: 'motion', archetype: 'bokeh', accent: '#fb923c', accent2: '#fde68a', previewBg: 'radial-gradient(circle,#fdba74,#9a3412)', desc: 'Titik gerak kinetik' },

  // === DISTORSI & WARP ===
  { id: 'mirror', label: 'Cermin', category: 'distortion', archetype: 'mirror', accent: '#38bdf8', previewBg: 'linear-gradient(90deg,#0284c7 49%,#f8fafc 50%,#0284c7 51%)', desc: 'Simetri kiri & kanan' },
  { id: 'wave-distortion', label: 'Wave Distortion', category: 'distortion', archetype: 'wave-distort', accent: '#cbd5e1', previewBg: 'linear-gradient(135deg,#475569,#cbd5e1,#1e293b)', desc: 'Distorsi gelombang meliuk' },
  { id: 'burning-wave', label: 'Burning Wave', category: 'distortion', archetype: 'fire-wave', accent: '#f97316', accent2: '#facc15', previewBg: 'linear-gradient(0deg,#7c2d12,#f97316,#fde047)', desc: 'Gelombang api berkobar' },
  { id: 'blue-ring-warp', label: 'Blue Ring Warp', category: 'distortion', archetype: 'wave-distort', accent: '#38bdf8', accent2: '#0f172a', previewBg: 'radial-gradient(circle,#0284c7,#1e293b,#0f172a)', desc: 'Warp cincin biru' },
  { id: 'prism-ripple', label: 'Prism Ripple', category: 'distortion', archetype: 'prism-scan', accent: '#22d3ee', accent2: '#facc15', previewBg: 'linear-gradient(135deg,#334155,#22d3ee,#facc15,#334155)', desc: 'Riak prisma melengkung' },
  { id: 'chrome-flow', label: 'Chrome Flow', category: 'distortion', archetype: 'chrome-flow', accent: '#e2e8f0', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#1e293b,#e2e8f0,#0ea5e9,#334155)', desc: 'Aliran logam krom' },
  { id: 'compound-eye', label: 'Compound Eye', category: 'distortion', archetype: 'grid-tiles', accent: '#94a3b8', previewBg: 'repeating-conic-gradient(#334155 0% 25%,#94a3b8 0% 50%) 0/18px 18px', desc: 'Lensa mata majemuk' },
  { id: 'eroded-hole', label: 'Eroded Hole', category: 'distortion', archetype: 'eroded-hole', accent: '#09090b', accent2: '#64748b', previewBg: 'radial-gradient(circle,#020617 30%,#475569 55%,#94a3b8)', desc: 'Lubang erosi tengah' },
  { id: 'blue-noise-wipe', label: 'Blue Noise Wipe', category: 'distortion', archetype: 'scanline-static', accent: '#38bdf8', accent2: '#0284c7', previewBg: 'linear-gradient(135deg,#0c4a6e,#38bdf8)', desc: 'Noise biru menyapu' },
  { id: 'blue-slash-wipe', label: 'Blue Slash Wipe', category: 'distortion', archetype: 'slanted-wipe', accent: '#38bdf8', accent2: '#0f172a', previewBg: 'linear-gradient(120deg,#0f172a 42%,#38bdf8 50%,#0f172a 58%)', desc: 'Sabetan biru miring' },
  { id: 'cross-wave-wipe', label: 'Cross Wave Wipe', category: 'distortion', archetype: 'wave-distort', accent: '#38bdf8', accent2: '#f472b6', previewBg: 'linear-gradient(45deg,#0284c7,#1e293b,#ec4899)', desc: 'Gelombang silang' },
  { id: 'tile-shatter', label: 'Tile Shatter', category: 'distortion', archetype: 'tile-shatter', accent: '#e2e8f0', accent2: '#334155', previewBg: 'linear-gradient(135deg,#cbd5e1 25%,#334155 50%,#94a3b8 75%)', desc: 'Pecahan ubin kaca' },
  { id: 'quarter-peel', label: 'Quarter Peel', category: 'distortion', archetype: 'slanted-wipe', accent: '#94a3b8', accent2: '#0f172a', previewBg: 'linear-gradient(225deg,#cbd5e1 28%,#0f172a 29%)', desc: 'Sudut mengelupas' },

  // === BINGKAI & GRID (FRAME & GRID) ===
  { id: 'gothic-frame', label: 'Gothic Frame', category: 'frame', archetype: 'frame-border', accent: '#d6d3d1', accent2: '#44403c', previewBg: 'radial-gradient(circle,#fed7aa,#7c2d12 75%,#1c1917)', desc: 'Bingkai ornamen klasik' },
  { id: 'beaded-frame', label: 'Beaded Frame', category: 'frame', archetype: 'frame-border', accent: '#fde68a', accent2: '#fb923c', previewBg: 'radial-gradient(circle,#fef3c7,#9a3412 85%)', desc: 'Bingkai manik dekoratif' },
  { id: 'scanning-frame', label: 'Scanning Frame', category: 'frame', archetype: 'cyber-hud', accent: '#cbd5e1', accent2: '#38bdf8', previewBg: 'linear-gradient(180deg,#1e293b,#64748b,#1e293b)', desc: 'Bingkai pemindai retro' },
  { id: 'rgb-panel-turn', label: 'Rgb Panel Turn', category: 'frame', archetype: 'grid-tiles', accent: '#ef4444', accent2: '#38bdf8', previewBg: 'linear-gradient(90deg,#ef4444,#22c55e,#38bdf8)', desc: 'Panel warna berputar' },
  { id: 'neon-frame-open', label: 'Neon Frame Open', category: 'frame', archetype: 'neon-border', accent: '#22d3ee', accent2: '#a855f7', previewBg: 'linear-gradient(135deg,#0f172a,#22d3ee 50%,#a855f7)', desc: 'Bingkai neon membuka' },
  { id: 'window-tiling', label: 'Window Tiling', category: 'frame', archetype: 'grid-tiles', accent: '#38bdf8', accent2: '#0f172a', previewBg: 'repeating-conic-gradient(#0284c7 0% 25%,#1e293b 0% 50%) 0/20px 20px', desc: 'Tata letak ubin jendela' },
  { id: 'nine-frame-grid', label: 'Nine Frame Grid', category: 'frame', archetype: 'nine-grid', accent: '#cbd5e1', accent2: '#0f172a', previewBg: 'repeating-conic-gradient(#334155 0% 25%,#0f172a 0% 50%) 0/14px 14px', desc: 'Split 9 layar serentak' },
  { id: 'floating-tiles', label: 'Floating Tiles', category: 'frame', archetype: 'grid-tiles', accent: '#93c5fd', accent2: '#1e293b', previewBg: 'linear-gradient(135deg,#334155,#60a5fa,#1e293b)', desc: 'Ubin melayang bergerak' },
  { id: 'gap-scroll', label: 'Gap Scroll', category: 'frame', archetype: 'scroll-gap', accent: '#cbd5e1', accent2: '#0f172a', previewBg: 'repeating-linear-gradient(90deg,#1e293b 0 18px,#09090b 18px 22px)', desc: 'Celah geser vertikal' },
  { id: 'vertical-section', label: 'Vertical Section', category: 'frame', archetype: 'scroll-gap', accent: '#38bdf8', accent2: '#0f172a', previewBg: 'repeating-linear-gradient(90deg,#334155 0 12px,#09090b 12px 15px)', desc: 'Bagian panel vertikal' },
  { id: 'close-window', label: 'Close Window', category: 'frame', archetype: 'close-window', accent: '#e2e8f0', accent2: '#ef4444', previewBg: 'linear-gradient(180deg,#cbd5e1 18%,#334155 18%,#1e293b)', desc: 'Popup jendela desktop' },
  { id: 'screen-unfolds', label: 'Screen Unfolds', category: 'frame', archetype: 'shoji-doors', accent: '#f8fafc', accent2: '#09090b', previewBg: 'linear-gradient(90deg,#09090b 25%,#475569 50%,#09090b 75%)', desc: 'Layar lipat membuka' },
  { id: 'shoji-opens', label: 'Shoji Opens', category: 'frame', archetype: 'shoji-doors', accent: '#fef3c7', accent2: '#78350f', previewBg: 'repeating-linear-gradient(0deg,#fef3c7 0 10px,#78350f 10px 12px)', desc: 'Pintu kayu shoji terbuka' },
  { id: 'paper-rip', label: 'Paper Rip', category: 'frame', archetype: 'paper-rip', accent: '#f5f5f4', accent2: '#78716c', previewBg: 'linear-gradient(90deg,#334155 42%,#f5f5f4 46%,#f5f5f4 54%,#334155 58%)', desc: 'Sobekan kertas vertikal' },
  { id: 'fabric-tear', label: 'Fabric Tear', category: 'frame', archetype: 'paper-rip', accent: '#e2e8f0', accent2: '#475569', previewBg: 'linear-gradient(135deg,#cbd5e1,#64748b,#f8fafc)', desc: 'Sobekan kain bertekstur' },
  { id: 'slanted-wipe', label: 'Slanted Wipe', category: 'frame', archetype: 'slanted-wipe', accent: '#cbd5e1', accent2: '#0f172a', previewBg: 'linear-gradient(125deg,#0f172a 40%,#cbd5e1 50%,#334155 60%)', desc: 'Batas sapu miring' },
];

const EFFECT_MAP = new Map<string, EffectDef>(EFFECT_CATALOG.map((e) => [e.id, e]));

export function getEffectDef(id: string): EffectDef {
  return EFFECT_MAP.get(id) || EFFECT_CATALOG[0];
}
