export type TransitionCategory = 'semua' | 'dasar' | 'kamera' | 'cahaya' | 'glitch' | 'musiman';

export type TransitionArchetype =
  | 'none'
  | 'fade'
  | 'dissolve'
  | 'slide-left'
  | 'slide-right'
  | 'slide-up'
  | 'slide-down'
  | 'zoom-in'
  | 'zoom-out'
  | 'zoom-snap'
  | 'wipe-left'
  | 'wipe-right'
  | 'wipe-diag'
  | 'wipe-blob'
  | 'curtain-open'
  | 'panel-open'
  | 'accordion'
  | 'iris-circle'
  | 'iris-octa'
  | 'iris-triangle'
  | 'grid-scramble'
  | 'tile-reveal'
  | 'line-flips'
  | 'strips-slice'
  | 'clock-sweep'
  | 'spin'
  | 'flip-3d'
  | 'polaroid'
  | 'frame-swap'
  | 'blur'
  | 'radial-flash'
  | 'flash-white'
  | 'black-smoke'
  | 'glitch-rgb'
  | 'wave-warp'
  | 'elastic-warp'
  | 'shatter'
  | 'static-noise'
  | 'pixelate'
  | 'ink-bleed'
  | 'prism-strip'
  | 'rings'
  | 'snow'
  | 'firework'
  | 'glitter'
  | 'coins'
  | 'bubbles'
  | 'countdown'
  | 'gift-wrap'
  | 'shake-rotate';

export interface TransitionDef {
  id: string;
  label: string;
  category: Exclude<TransitionCategory, 'semua'>;
  archetype: TransitionArchetype;
  accent?: string; // primary overlay/tint color
  accent2?: string; // secondary gradient/particle color
  previewBg: string; // CSS gradient/art for thumbnail preview
  desc: string;
}

export const TRANSITION_CATEGORIES: { id: TransitionCategory; label: string }[] = [
  { id: 'semua', label: 'Semua' },
  { id: 'dasar', label: 'Dasar' },
  { id: 'kamera', label: 'Kamera' },
  { id: 'cahaya', label: 'Cahaya' },
  { id: 'glitch', label: 'Glitch & Grid' },
  { id: 'musiman', label: 'Musiman' },
];

export const TRANSITION_CATALOG: TransitionDef[] = [
  // === DASAR ===
  { id: 'none', label: 'Tidak Ada', category: 'dasar', archetype: 'none', previewBg: 'linear-gradient(135deg,#1e293b,#334155)', desc: 'Potong langsung' },
  { id: 'fade', label: 'Fade Hitam', category: 'dasar', archetype: 'fade', accent: '#000000', previewBg: 'linear-gradient(135deg,#020617,#334155)', desc: 'Memudar gelap' },
  { id: 'dissolve', label: 'Dissolve', category: 'dasar', archetype: 'dissolve', previewBg: 'linear-gradient(135deg,#334155,#64748b)', desc: 'Lumer halus' },
  { id: 'mix', label: 'Mix', category: 'dasar', archetype: 'dissolve', accent: '#94a3b8', previewBg: 'linear-gradient(135deg,#475569,#94a3b8)', desc: 'Campur lembut' },
  { id: 'slide-left', label: 'Slide Left', category: 'dasar', archetype: 'slide-left', previewBg: 'linear-gradient(90deg,#0f172a 30%,#0ea5e9)', desc: 'Geser ke kiri' },
  { id: 'slide-right', label: 'Slide Right', category: 'dasar', archetype: 'slide-right', previewBg: 'linear-gradient(270deg,#0f172a 30%,#0ea5e9)', desc: 'Geser ke kanan' },
  { id: 'slide-up', label: 'Slide Up', category: 'dasar', archetype: 'slide-up', previewBg: 'linear-gradient(0deg,#0f172a 30%,#14b8a6)', desc: 'Geser ke atas' },
  { id: 'snappy-slide', label: 'Snappy Slide', category: 'dasar', archetype: 'slide-left', accent: '#14b8a6', previewBg: 'linear-gradient(110deg,#0f172a,#14b8a6,#e2e8f0)', desc: 'Geser cepat tegas' },
  { id: 'cherry-slide', label: 'Cherry Slide', category: 'dasar', archetype: 'slide-right', accent: '#fb7185', previewBg: 'linear-gradient(120deg,#881337,#fb7185)', desc: 'Geser nuansa cherry' },
  { id: 'zoom-in', label: 'Zoom In', category: 'dasar', archetype: 'zoom-in', previewBg: 'radial-gradient(circle,#38bdf8,#0f172a)', desc: 'Membesar halus' },
  { id: 'zoom-out', label: 'Zoom Out', category: 'dasar', archetype: 'zoom-out', previewBg: 'radial-gradient(circle,#0f172a 20%,#38bdf8)', desc: 'Mengecil sinematik' },
  { id: 'wipe-left', label: 'Wipe Left', category: 'dasar', archetype: 'wipe-left', previewBg: 'linear-gradient(90deg,#14b8a6 50%,#1e293b 50%)', desc: 'Sapu kiri' },
  { id: 'wipe-open', label: 'Wipe Open', category: 'dasar', archetype: 'curtain-open', previewBg: 'linear-gradient(90deg,#1e293b 20%,#14b8a6 50%,#1e293b 80%)', desc: 'Terbuka dari tengah' },
  { id: 'panels-open', label: 'Panels Open', category: 'dasar', archetype: 'panel-open', previewBg: 'repeating-linear-gradient(90deg,#1e293b 0 10px,#334155 10px 20px)', desc: 'Panel membuka' },
  { id: 'twin-split-open', label: 'Twin Split Open', category: 'dasar', archetype: 'curtain-open', accent: '#e2e8f0', previewBg: 'linear-gradient(90deg,#0f172a 44%,#e2e8f0 50%,#0f172a 56%)', desc: 'Belah dua terbuka' },
  { id: 'curtain-magic', label: 'Curtain Magic', category: 'dasar', archetype: 'curtain-open', accent: '#a855f7', previewBg: 'linear-gradient(90deg,#3b0764,#c084fc,#3b0764)', desc: 'Tirai ajaib' },
  { id: 'red-drapes-part', label: 'Red Drapes Part', category: 'dasar', archetype: 'curtain-open', accent: '#dc2626', previewBg: 'linear-gradient(90deg,#7f1d1d,#ef4444 50%,#7f1d1d)', desc: 'Tirai merah terbuka' },
  { id: 'blur', label: 'Blur Halus', category: 'dasar', archetype: 'blur', previewBg: 'radial-gradient(circle,#94a3b8,#1e293b)', desc: 'Fokus kabur' },
  { id: 'flash', label: 'Flash Putih', category: 'dasar', archetype: 'flash-white', accent: '#ffffff', previewBg: 'radial-gradient(circle,#ffffff,#94a3b8)', desc: 'Kilatan putih' },
  { id: 'spin', label: 'Putar Zoom', category: 'dasar', archetype: 'spin', previewBg: 'conic-gradient(#0f172a,#14b8a6,#0f172a)', desc: 'Rotasi cepat' },

  // === KAMERA & BINGKAI ===
  { id: 'zoom-snap', label: 'Zoom Snap', category: 'kamera', archetype: 'zoom-snap', accent: '#f8fafc', previewBg: 'radial-gradient(circle,#f8fafc,#1e293b 70%)', desc: 'Zoom hentak cepat' },
  { id: 'hyper-zoom', label: 'Hyper Zoom', category: 'kamera', archetype: 'zoom-snap', accent: '#38bdf8', previewBg: 'radial-gradient(circle,#e0f2fe,#0284c7,#020617)', desc: 'Zoom kecepatan tinggi' },
  { id: 'flash-zoom', label: 'Flash Zoom', category: 'kamera', archetype: 'zoom-in', accent: '#ffffff', previewBg: 'radial-gradient(circle,#fef9c3,#ffffff 40%,#334155)', desc: 'Zoom plus kilatan' },
  { id: 'camera-push-in', label: 'Camera Push In', category: 'kamera', archetype: 'zoom-in', accent: '#60a5fa', previewBg: 'linear-gradient(135deg,#0c4a6e,#38bdf8)', desc: 'Kamera maju dekat' },
  { id: 'soft-camera-zoom', label: 'Soft Camera Zoom', category: 'kamera', archetype: 'zoom-out', accent: '#cbd5e1', previewBg: 'radial-gradient(circle,#cbd5e1,#334155)', desc: 'Zoom kamera lembut' },
  { id: 'mirror-zoom-out', label: 'Mirror Zoom Out', category: 'kamera', archetype: 'zoom-out', accent: '#a78bfa', previewBg: 'linear-gradient(90deg,#312e81,#c4b5fd 50%,#312e81)', desc: 'Zoom cermin simetris' },
  { id: 'cursor-zoom', label: 'Cursor Zoom', category: 'kamera', archetype: 'zoom-snap', accent: '#22d3ee', previewBg: 'radial-gradient(circle at 35% 35%,#22d3ee,#0f172a)', desc: 'Zoom titik kursor' },
  { id: 'wide-warp', label: 'Wide Warp', category: 'kamera', archetype: 'elastic-warp', accent: '#38bdf8', previewBg: 'linear-gradient(90deg,#0f172a,#38bdf8,#0f172a)', desc: 'Lensa lebar distorsi' },
  { id: 'shake-rotate', label: 'Shake Rotate', category: 'kamera', archetype: 'shake-rotate', accent: '#f59e0b', previewBg: 'linear-gradient(135deg,#78350f,#f59e0b)', desc: 'Getar putar kamera' },
  { id: 'spin-swap', label: 'Spin Swap', category: 'kamera', archetype: 'spin', accent: '#14b8a6', previewBg: 'conic-gradient(#14b8a6,#0f172a,#38bdf8,#0f172a)', desc: 'Tukar berputar' },
  { id: 'helix-spin', label: 'Helix Spin', category: 'kamera', archetype: 'spin', accent: '#818cf8', previewBg: 'conic-gradient(#312e81,#818cf8,#0f172a,#818cf8)', desc: 'Putaran spiral helix' },
  { id: 'laptop-switch', label: 'Laptop Switch', category: 'kamera', archetype: 'frame-swap', accent: '#38bdf8', previewBg: 'linear-gradient(180deg,#0ea5e9,#1e293b 70%,#0f172a)', desc: 'Transisi layar laptop' },
  { id: 'elevator-swing', label: 'Elevator Swing', category: 'kamera', archetype: 'flip-3d', accent: '#94a3b8', previewBg: 'linear-gradient(180deg,#475569,#0f172a,#475569)', desc: 'Ayun pintu lift' },
  { id: 'turn-cover', label: 'Turn Cover', category: 'kamera', archetype: 'flip-3d', accent: '#f59e0b', previewBg: 'linear-gradient(90deg,#0f172a,#475569 50%,#f59e0b)', desc: 'Balik sampul buku' },
  { id: 'photo-turn', label: 'Photo Turn', category: 'kamera', archetype: 'flip-3d', accent: '#e2e8f0', previewBg: 'linear-gradient(120deg,#334155,#f8fafc 60%,#334155)', desc: 'Putar lembar foto' },
  { id: 'polaroid', label: 'Polaroid', category: 'kamera', archetype: 'polaroid', accent: '#f8fafc', previewBg: 'linear-gradient(180deg,#f8fafc 12%,#475569 12%,#475569 78%,#f8fafc 78%)', desc: 'Bingkai foto Polaroid' },
  { id: 'polaroid-zoom', label: 'Polaroid Zoom', category: 'kamera', archetype: 'polaroid', accent: '#e2e8f0', previewBg: 'linear-gradient(180deg,#ffffff 14%,#1e293b 14%,#1e293b 74%,#ffffff 74%)', desc: 'Zoom bingkai Polaroid' },
  { id: 'polaroid-shift', label: 'Polaroid Shift', category: 'kamera', archetype: 'polaroid', accent: '#fde68a', previewBg: 'linear-gradient(135deg,#fef3c7,#334155)', desc: 'Geser kartu Polaroid' },
  { id: 'frame-swap', label: 'Frame Swap', category: 'kamera', archetype: 'frame-swap', accent: '#14b8a6', previewBg: 'linear-gradient(135deg,#0f766e,#1e293b)', desc: 'Tukar dalam bingkai' },
  { id: 'unframed', label: 'Unframed', category: 'kamera', archetype: 'frame-swap', accent: '#f1f5f9', previewBg: 'linear-gradient(135deg,#334155,#e2e8f0)', desc: 'Keluar dari bingkai' },
  { id: 'screen-swap', label: 'Screen Swap', category: 'kamera', archetype: 'frame-swap', accent: '#60a5fa', previewBg: 'linear-gradient(135deg,#1e3a8a,#60a5fa)', desc: 'Tukar layar penuh' },
  { id: 'illusion-swap', label: 'Illusion Swap', category: 'kamera', archetype: 'flip-3d', accent: '#2dd4bf', previewBg: 'linear-gradient(45deg,#134e4a,#2dd4bf,#0f172a)', desc: 'Tukar ilusi sudut' },
  { id: 'card-strike', label: 'Card Strike', category: 'kamera', archetype: 'polaroid', accent: '#f97316', previewBg: 'linear-gradient(135deg,#431407,#f97316)', desc: 'Hantam kartu masuk' },
  { id: 'split-squeeze', label: 'Split Squeeze', category: 'kamera', archetype: 'panel-open', accent: '#94a3b8', previewBg: 'linear-gradient(90deg,#0f172a,#64748b 50%,#0f172a)', desc: 'Jepit belah tengah' },
  { id: 'stretch-block', label: 'Stretch Block', category: 'kamera', archetype: 'elastic-warp', accent: '#cbd5e1', previewBg: 'linear-gradient(90deg,#334155,#cbd5e1,#334155)', desc: 'Blok meregang' },
  { id: 'tow-truck-pull', label: 'Tow Truck Pull', category: 'kamera', archetype: 'slide-right', accent: '#f59e0b', previewBg: 'linear-gradient(90deg,#78350f,#f59e0b,#1e293b)', desc: 'Tarik klip keluar' },
  { id: 'map-light-sweep', label: 'Map Light Sweep', category: 'kamera', archetype: 'wipe-diag', accent: '#fef08a', previewBg: 'linear-gradient(135deg,#1e293b 35%,#fef08a 50%,#1e293b 65%)', desc: 'Sapu cahaya peta' },
  { id: 'background-sync', label: 'Background Sync', category: 'kamera', archetype: 'zoom-out', accent: '#38bdf8', previewBg: 'linear-gradient(135deg,#0f172a,#0284c7)', desc: 'Sinkron latar belakang' },
  { id: 'newsprint-turn', label: 'Newsprint Turn', category: 'kamera', archetype: 'flip-3d', accent: '#d6d3d1', previewBg: 'linear-gradient(135deg,#57534e,#e7e5e4)', desc: 'Balik halaman koran' },
  { id: 'calendar-turn', label: 'Calendar Turn', category: 'kamera', archetype: 'flip-3d', accent: '#ef4444', previewBg: 'linear-gradient(180deg,#dc2626 25%,#f5f5f4 25%,#78716c)', desc: 'Balik lembar kalender' },

  // === CAHAYA & WARNA ===
  { id: 'black-smoke', label: 'Black Smoke', category: 'cahaya', archetype: 'black-smoke', accent: '#09090b', accent2: '#3f3f46', previewBg: 'radial-gradient(circle,#52525b,#09090b 75%)', desc: 'Asap hitam menyapu' },
  { id: 'champagne-rise', label: 'Champagne Rise', category: 'cahaya', archetype: 'bubbles', accent: '#fde68a', accent2: '#f59e0b', previewBg: 'linear-gradient(0deg,#451a03,#f59e0b,#fef3c7)', desc: 'Gelembung emas naik' },
  { id: 'rainbow-ripple', label: 'Rainbow Ripple', category: 'cahaya', archetype: 'rings', accent: '#ec4899', accent2: '#38bdf8', previewBg: 'conic-gradient(#ef4444,#f59e0b,#10b981,#3b82f6,#a855f7,#ef4444)', desc: 'Riak pelangi' },
  { id: 'radiant-focus', label: 'Radiant Focus', category: 'cahaya', archetype: 'radial-flash', accent: '#fef08a', accent2: '#f97316', previewBg: 'radial-gradient(circle,#fef08a,#f97316 55%,#1e293b)', desc: 'Fokus sinar terpusat' },
  { id: 'prism-strip', label: 'Prism Strip', category: 'cahaya', archetype: 'prism-strip', accent: '#22d3ee', accent2: '#f472b6', previewBg: 'linear-gradient(135deg,#0f172a 20%,#10b981 45%,#f472b6 60%,#0f172a 85%)', desc: 'Garis prisma warna' },
  { id: 'blue-water-wipe', label: 'Blue Water Wipe', category: 'cahaya', archetype: 'wipe-blob', accent: '#38bdf8', accent2: '#0284c7', previewBg: 'linear-gradient(120deg,#0c4a6e,#38bdf8,#e0f2fe)', desc: 'Sapu air biru' },
  { id: 'voltage-wipe', label: 'Voltage Wipe', category: 'cahaya', archetype: 'glitch-rgb', accent: '#22d3ee', accent2: '#a855f7', previewBg: 'linear-gradient(90deg,#1e1b4b,#22d3ee 50%,#a855f7)', desc: 'Sapu kilat listrik' },
  { id: 'radial-flash', label: 'Radial Flash', category: 'cahaya', archetype: 'radial-flash', accent: '#ffffff', accent2: '#bae6fd', previewBg: 'radial-gradient(circle,#ffffff,#64748b)', desc: 'Kilatan melingkar' },
  { id: 'radial-fuzz', label: 'Radial Fuzz', category: 'cahaya', archetype: 'blur', accent: '#7dd3fc', previewBg: 'radial-gradient(circle,#e0f2fe,#0369a1)', desc: 'Kabur melingkar' },
  { id: 'glow-transform', label: 'Glow Transform', category: 'cahaya', archetype: 'radial-flash', accent: '#5eead4', accent2: '#f472b6', previewBg: 'radial-gradient(circle,#99f6e4,#0f172a 75%)', desc: 'Transformasi berpijar' },
  { id: 'glare-wave', label: 'Glare Wave', category: 'cahaya', archetype: 'radial-flash', accent: '#fed7aa', accent2: '#f59e0b', previewBg: 'radial-gradient(circle,#fff7ed,#f59e0b,#78350f)', desc: 'Gelombang silau emas' },
  { id: 'bright-flow', label: 'Bright Flow', category: 'cahaya', archetype: 'flash-white', accent: '#fef9c3', previewBg: 'linear-gradient(135deg,#fef08a,#ffffff,#64748b)', desc: 'Aliran cahaya terang' },
  { id: 'frequency-flare', label: 'Frequency Flare', category: 'cahaya', archetype: 'prism-strip', accent: '#a78bfa', accent2: '#38bdf8', previewBg: 'linear-gradient(110deg,#1e1b4b,#38bdf8,#f472b6,#1e1b4b)', desc: 'Suar frekuensi' },
  { id: 'frequency-sweep', label: 'Frequency Sweep', category: 'cahaya', archetype: 'wipe-diag', accent: '#38bdf8', previewBg: 'linear-gradient(135deg,#0f172a,#38bdf8,#0f172a)', desc: 'Sapu frekuensi' },
  { id: 'violet-nexus', label: 'Violet Nexus', category: 'cahaya', archetype: 'rings', accent: '#a855f7', accent2: '#6366f1', previewBg: 'radial-gradient(circle,#d8b4fe,#6b21a8,#0f172a)', desc: 'Pusaran ungu nexus' },
  { id: 'ultra-nexus', label: 'Ultra Nexus', category: 'cahaya', archetype: 'rings', accent: '#22d3ee', accent2: '#a855f7', previewBg: 'radial-gradient(circle,#22d3ee,#6b21a8,#09090b)', desc: 'Nexus ultra neon' },
  { id: 'gold-wipe', label: 'Gold Wipe', category: 'cahaya', archetype: 'wipe-diag', accent: '#facc15', accent2: '#b45309', previewBg: 'linear-gradient(135deg,#451a03,#facc15,#fef08a)', desc: 'Sapu kilau emas' },
  { id: 'neon-triangle', label: 'Neon Triangle', category: 'cahaya', archetype: 'iris-triangle', accent: '#14b8a6', accent2: '#ec4899', previewBg: 'linear-gradient(135deg,#0f172a,#14b8a6 50%,#ec4899)', desc: 'Segitiga neon' },
  { id: 'neon-volume', label: 'Neon Volume', category: 'cahaya', archetype: 'rings', accent: '#38bdf8', accent2: '#ec4899', previewBg: 'radial-gradient(circle,#ec4899,#1e1b4b 60%,#38bdf8)', desc: 'Volume gelombang neon' },
  { id: 'cross-prism', label: 'Cross Prism', category: 'cahaya', archetype: 'prism-strip', accent: '#f472b6', accent2: '#38bdf8', previewBg: 'linear-gradient(45deg,#38bdf8,#1e293b,#f472b6)', desc: 'Silang cahaya prisma' },
  { id: 'echo-beam', label: 'Echo Beam', category: 'cahaya', archetype: 'wipe-diag', accent: '#5eead4', previewBg: 'linear-gradient(125deg,#042f2e,#5eead4,#042f2e)', desc: 'Sorotan gema' },
  { id: 'beam-clash', label: 'Beam Clash', category: 'cahaya', archetype: 'curtain-open', accent: '#facc15', accent2: '#38bdf8', previewBg: 'linear-gradient(90deg,#0284c7,#ffffff 50%,#f59e0b)', desc: 'Tabrakan sinar' },
  { id: 'pink-swirl', label: 'Pink Swirl', category: 'cahaya', archetype: 'spin', accent: '#f472b6', accent2: '#fbcfe8', previewBg: 'conic-gradient(#831843,#f472b6,#fbcfe8,#831843)', desc: 'Pusaran merah muda' },
  { id: 'vintage-fade', label: 'Vintage Fade', category: 'cahaya', archetype: 'fade', accent: '#d6b88d', previewBg: 'linear-gradient(135deg,#451a03,#d6b88d)', desc: 'Memudar film klasik' },
  { id: 'dirty-frame', label: 'Dirty Frame', category: 'cahaya', archetype: 'static-noise', accent: '#a8a29e', previewBg: 'linear-gradient(135deg,#292524,#78716c)', desc: 'Bingkai tekstur kusam' },

  // === GLITCH, GRID & MORPH ===
  { id: 'glitch', label: 'Glitch RGB', category: 'glitch', archetype: 'glitch-rgb', accent: '#ef4444', accent2: '#22d3ee', previewBg: 'linear-gradient(90deg,#ef4444,#0f172a 50%,#22d3ee)', desc: 'Distorsi RGB digital' },
  { id: 'rgb-color-warp', label: 'RGB Color Warp', category: 'glitch', archetype: 'glitch-rgb', accent: '#ec4899', accent2: '#22d3ee', previewBg: 'linear-gradient(135deg,#ef4444,#22c55e,#3b82f6)', desc: 'Lengkungan warna RGB' },
  { id: 'red-liquid-warp', label: 'Red Liquid Warp', category: 'glitch', archetype: 'wave-warp', accent: '#ef4444', previewBg: 'linear-gradient(135deg,#450a0a,#ef4444,#7f1d1d)', desc: 'Cairan merah meliuk' },
  { id: 'grid-gradient', label: 'Grid Gradient', category: 'glitch', archetype: 'tile-reveal', accent: '#a855f7', accent2: '#14b8a6', previewBg: 'repeating-conic-gradient(#1e1b4b 0% 25%,#a855f7 0% 50%) 0/16px 16px', desc: 'Grid gradasi kotak' },
  { id: 'square-scramble', label: 'Square Scramble', category: 'glitch', archetype: 'grid-scramble', accent: '#94a3b8', previewBg: 'repeating-conic-gradient(#0f172a 0% 25%,#334155 0% 50%) 0/14px 14px', desc: 'Acak kotak cepat' },
  { id: 'grid-scramble', label: 'Grid Scramble', category: 'glitch', archetype: 'grid-scramble', accent: '#14b8a6', previewBg: 'repeating-conic-gradient(#0f172a 0% 25%,#14b8a6 0% 50%) 0/12px 12px', desc: 'Grid teracak' },
  { id: 'electro-grid', label: 'Electro Grid', category: 'glitch', archetype: 'grid-scramble', accent: '#38bdf8', accent2: '#f472b6', previewBg: 'repeating-linear-gradient(45deg,#0284c7 0 6px,#ec4899 6px 12px)', desc: 'Grid listrik warna' },
  { id: 'tile-reveal', label: 'Tile Reveal', category: 'glitch', archetype: 'tile-reveal', accent: '#2dd4bf', previewBg: 'repeating-conic-gradient(#1e293b 0% 25%,#2dd4bf 0% 50%) 0/16px 16px', desc: 'Muncul per ubin' },
  { id: 'checker-depth', label: 'Checker Depth', category: 'glitch', archetype: 'tile-reveal', accent: '#64748b', previewBg: 'repeating-conic-gradient(#0f172a 0% 25%,#cbd5e1 0% 50%) 0/18px 18px', desc: 'Papan catur kedalaman' },
  { id: 'line-flips', label: 'Line Flips', category: 'glitch', archetype: 'line-flips', accent: '#cbd5e1', previewBg: 'repeating-linear-gradient(0deg,#0f172a 0 6px,#475569 6px 12px)', desc: 'Garis berbalik' },
  { id: 'strips-slice', label: 'Image Slice', category: 'glitch', archetype: 'strips-slice', accent: '#14b8a6', previewBg: 'repeating-linear-gradient(90deg,#14b8a6 0 8px,#0f172a 8px 16px)', desc: 'Irisan vertikal' },
  { id: 'step-block-wipe', label: 'Step Block Wipe', category: 'glitch', archetype: 'strips-slice', accent: '#f59e0b', previewBg: 'linear-gradient(90deg,#78350f,#f59e0b 50%,#0f172a)', desc: 'Sapu blok bertahap' },
  { id: 'accordion-wipe', label: 'Accordion Wipe', category: 'glitch', archetype: 'accordion', accent: '#cbd5e1', previewBg: 'repeating-linear-gradient(90deg,#0f172a 0 5px,#64748b 5px 10px)', desc: 'Lipatan akordeon' },
  { id: 'window-swipe', label: 'Window Swipe', category: 'glitch', archetype: 'panel-open', accent: '#38bdf8', previewBg: 'linear-gradient(90deg,#0f172a 32%,#38bdf8 34%,#0f172a 36%,#0f172a 64%,#38bdf8 66%,#0f172a 68%)', desc: 'Sapu kisi jendela' },
  { id: 'brush-slice', label: 'Brush Slice', category: 'glitch', archetype: 'wipe-diag', accent: '#f1f5f9', previewBg: 'linear-gradient(115deg,#0f172a 30%,#e2e8f0 50%,#0f172a 70%)', desc: 'Goresan kuas menyapu' },
  { id: 'glass-shatter', label: 'Glass Shatter', category: 'glitch', archetype: 'shatter', accent: '#e0f2fe', previewBg: 'linear-gradient(135deg,#0284c7,#e0f2fe 50%,#0f172a)', desc: 'Kaca pecah terbuka' },
  { id: 'static-wipe', label: 'Static Wipe', category: 'glitch', archetype: 'static-noise', accent: '#cbd5e1', previewBg: 'repeating-linear-gradient(0deg,#1e293b 0 2px,#64748b 2px 4px)', desc: 'Gangguan statis TV' },
  { id: 'synced-pixel', label: 'Synced Pixel', category: 'glitch', archetype: 'pixelate', accent: '#38bdf8', previewBg: 'repeating-conic-gradient(#0284c7 0% 25%,#1e293b 0% 50%) 0/8px 8px', desc: 'Piksel tersinkron' },
  { id: 'pixel-scatter', label: 'Pixel Scatter', category: 'glitch', archetype: 'pixelate', accent: '#a855f7', previewBg: 'repeating-conic-gradient(#a855f7 0% 25%,#0f172a 0% 50%) 0/8px 8px', desc: 'Piksel berpencar' },
  { id: 'quantum-net', label: 'Quantum Net', category: 'glitch', archetype: 'tile-reveal', accent: '#22d3ee', previewBg: 'radial-gradient(circle,#22d3ee,#0f172a)', desc: 'Jaring kuantum' },
  { id: 'octa-zoom', label: 'Octa Zoom', category: 'glitch', archetype: 'iris-octa', accent: '#94a3b8', previewBg: 'radial-gradient(circle,#cbd5e1 30%,#0f172a 75%)', desc: 'Zoom oktagon' },
  { id: 'wacky-warp', label: 'Wacky Warp', category: 'glitch', archetype: 'wave-warp', accent: '#22d3ee', previewBg: 'linear-gradient(135deg,#06b6d4,#a855f7)', desc: 'Gelombang unik' },
  { id: 'wavy-bend', label: 'Wavy Bend', category: 'glitch', archetype: 'wave-warp', accent: '#14b8a6', previewBg: 'linear-gradient(180deg,#0f766e,#14b8a6,#0f172a)', desc: 'Lengkungan bergelombang' },
  { id: 'elastic-warp', label: 'Elastic Warp', category: 'glitch', archetype: 'elastic-warp', accent: '#f472b6', previewBg: 'linear-gradient(90deg,#831843,#f472b6,#831843)', desc: 'Elastis memantul' },
  { id: 'intersect-wave', label: 'Intersect Wave', category: 'glitch', archetype: 'wave-warp', accent: '#60a5fa', previewBg: 'linear-gradient(135deg,#1d4ed8,#38bdf8,#1e293b)', desc: 'Silang gelombang' },
  { id: 'wave-photo', label: 'Wave Photo', category: 'glitch', archetype: 'wave-warp', accent: '#93c5fd', previewBg: 'linear-gradient(0deg,#1e3a8a,#93c5fd)', desc: 'Foto bergelombang' },
  { id: 'fluid-wave', label: 'Fluid Wave', category: 'glitch', archetype: 'wipe-blob', accent: '#5eead4', previewBg: 'linear-gradient(135deg,#115e59,#5eead4)', desc: 'Ombak fluida' },
  { id: 'purl-morph', label: 'Purl Morph', category: 'glitch', archetype: 'wave-warp', accent: '#cbd5e1', previewBg: 'radial-gradient(circle,#94a3b8,#1e293b)', desc: 'Morph tekstur halus' },
  { id: 'heat-blob', label: 'Heat Blob', category: 'glitch', archetype: 'wipe-blob', accent: '#f97316', previewBg: 'radial-gradient(circle,#fde047,#f97316,#431407)', desc: 'Gelembung panas' },
  { id: 'heat-wipe', label: 'Heat Wipe', category: 'glitch', archetype: 'wipe-diag', accent: '#fb923c', previewBg: 'linear-gradient(135deg,#7c2d12,#fb923c,#fef08a)', desc: 'Sapu gelombang panas' },
  { id: 'blue-blob-wipe', label: 'Blue Blob Wipe', category: 'glitch', archetype: 'wipe-blob', accent: '#3b82f6', previewBg: 'radial-gradient(circle,#93c5fd,#1d4ed8,#0f172a)', desc: 'Gumpalan biru' },
  { id: 'melt-drip', label: 'Melt Drip', category: 'glitch', archetype: 'wipe-blob', accent: '#e2e8f0', previewBg: 'linear-gradient(180deg,#f1f5f9,#475569,#0f172a)', desc: 'Meleleh turun' },
  { id: 'ink-bleeds', label: 'Ink Bleeds', category: 'glitch', archetype: 'ink-bleed', accent: '#09090b', previewBg: 'radial-gradient(circle,#09090b 30%,#cbd5e1)', desc: 'Tinta merembes' },
  { id: 'shutter-trail', label: 'Shutter Trail', category: 'glitch', archetype: 'blur', accent: '#94a3b8', previewBg: 'linear-gradient(90deg,#1e293b,#64748b,#f8fafc,#64748b)', desc: 'Jejak rana kamera' },
  { id: 'ring-ripple', label: 'Ring Ripple', category: 'glitch', archetype: 'rings', accent: '#5eead4', previewBg: 'radial-gradient(circle,transparent 25%,#5eead4 28%,transparent 31%,#5eead4 45%,transparent 48%)', desc: 'Riak cincin' },
  { id: 'blur-ripple', label: 'Blur Ripple', category: 'glitch', archetype: 'rings', accent: '#cbd5e1', previewBg: 'radial-gradient(circle,#f1f5f9,#334155,#0f172a)', desc: 'Riak kabur' },
  { id: 'teleport-rings', label: 'Teleport Rings', category: 'glitch', archetype: 'rings', accent: '#38bdf8', accent2: '#a855f7', previewBg: 'radial-gradient(circle,#22d3ee,#a855f7,#020617)', desc: 'Cincin teleport' },
  { id: 'paper-fold-swap', label: 'Paper Fold Swap', category: 'glitch', archetype: 'accordion', accent: '#f5f5f4', previewBg: 'linear-gradient(135deg,#e7e5e4,#78716c 50%,#d6d3d1)', desc: 'Lipat kertas tukar' },
  { id: 'christmas-tear', label: 'Christmas Tear', category: 'glitch', archetype: 'wipe-diag', accent: '#dc2626', previewBg: 'linear-gradient(135deg,#991b1b,#f8fafc 50%,#14532d)', desc: 'Sobekan kertas natal' },
  { id: 'ping-pong-court', label: 'Ping-Pong Court', category: 'glitch', archetype: 'panel-open', accent: '#10b981', previewBg: 'linear-gradient(90deg,#065f46,#f8fafc 50%,#065f46)', desc: 'Garis lapangan pingpong' },

  // === MUSIMAN, PESTA & PARTIKEL ===
  { id: 'snow-drift', label: 'Snow Drift', category: 'musiman', archetype: 'snow', accent: '#ffffff', accent2: '#bae6fd', previewBg: 'linear-gradient(180deg,#1e3a5f,#93c5fd,#f8fafc)', desc: 'Hembusan salju' },
  { id: 'snow-swap', label: 'Snow Swap', category: 'musiman', archetype: 'snow', accent: '#f8fafc', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#0f172a,#bae6fd,#f8fafc)', desc: 'Tukar tirai salju' },
  { id: 'snow-pile', label: 'Snow Pile', category: 'musiman', archetype: 'snow', accent: '#e0f2fe', previewBg: 'linear-gradient(0deg,#ffffff 30%,#38bdf8,#1e293b)', desc: 'Tumpukan salju' },
  { id: 'snowfall-wash', label: 'Snowfall Wash', category: 'musiman', archetype: 'snow', accent: '#f1f5f9', previewBg: 'linear-gradient(180deg,#334155,#e2e8f0)', desc: 'Siraman salju lembut' },
  { id: 'snow-grow', label: 'Snow Grow', category: 'musiman', archetype: 'snow', accent: '#e0f2fe', previewBg: 'radial-gradient(circle,#ffffff,#64748b)', desc: 'Salju mengembang' },
  { id: 'snow-flurry', label: 'Snow Flurry', category: 'musiman', archetype: 'snow', accent: '#f8fafc', previewBg: 'linear-gradient(135deg,#1e293b,#93c5fd,#e2e8f0)', desc: 'Badai salju ringan' },
  { id: 'snowflake-drift', label: 'Snowflake Drift', category: 'musiman', archetype: 'snow', accent: '#bae6fd', previewBg: 'linear-gradient(135deg,#0c4a6e,#bae6fd)', desc: 'Keping salju melayang' },
  { id: 'snowflake-bloom', label: 'Snowflake Bloom', category: 'musiman', archetype: 'snow', accent: '#f0f9ff', previewBg: 'radial-gradient(circle,#f0f9ff,#0284c7)', desc: 'Keping salju mekar' },
  { id: 'firework-wipe', label: 'Firework Wipe', category: 'musiman', archetype: 'firework', accent: '#facc15', accent2: '#f43f5e', previewBg: 'radial-gradient(circle,#facc15,#f43f5e 45%,#0f172a)', desc: 'Sapu kembang api' },
  { id: 'firework-timer', label: 'Firework Timer', category: 'musiman', archetype: 'firework', accent: '#fb923c', accent2: '#38bdf8', previewBg: 'radial-gradient(circle,#fff7ed,#f97316,#0f172a)', desc: 'Hitung mundur api' },
  { id: 'firework-spread', label: 'Firework Spread', category: 'musiman', archetype: 'firework', accent: '#f472b6', accent2: '#facc15', previewBg: 'radial-gradient(circle,#facc15,#ec4899,#1e1b4b)', desc: 'Ledakan kembang api' },
  { id: 'firework-shower', label: 'Firework Shower', category: 'musiman', archetype: 'firework', accent: '#fde047', accent2: '#a855f7', previewBg: 'linear-gradient(180deg,#0f172a,#a855f7,#fde047)', desc: 'Hujan percikan api' },
  { id: 'glitter-scatter', label: 'Glitter Scatter', category: 'musiman', archetype: 'glitter', accent: '#fde047', accent2: '#f472b6', previewBg: 'linear-gradient(135deg,#1e1b4b,#fde047,#f472b6)', desc: 'Taburan kilau glitter' },
  { id: 'glitter-blast', label: 'Glitter Blast', category: 'musiman', archetype: 'glitter', accent: '#fef08a', accent2: '#ffffff', previewBg: 'radial-gradient(circle,#ffffff,#facc15,#312e81)', desc: 'Ledakan glitter' },
  { id: 'butterfly-dust', label: 'Butterfly Dust', category: 'musiman', archetype: 'glitter', accent: '#f0abfc', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#4c1d95,#f0abfc,#38bdf8)', desc: 'Debu kupu-kupu' },
  { id: 'silver-coins', label: 'Silver Coins', category: 'musiman', archetype: 'coins', accent: '#e2e8f0', accent2: '#94a3b8', previewBg: 'linear-gradient(135deg,#334155,#f1f5f9,#64748b)', desc: 'Hujan koin perak' },
  { id: 'money-icon', label: 'Money Icon', category: 'musiman', archetype: 'coins', accent: '#22c55e', accent2: '#fde047', previewBg: 'linear-gradient(135deg,#064e3b,#22c55e,#fde047)', desc: 'Hujan simbol uang' },
  { id: 'balloon-burst', label: 'Balloon Burst', category: 'musiman', archetype: 'bubbles', accent: '#f43f5e', accent2: '#38bdf8', previewBg: 'linear-gradient(135deg,#f43f5e,#facc15,#38bdf8)', desc: 'Balon meletus ceria' },
  { id: 'party-hat-burst', label: 'Party Hat Burst', category: 'musiman', archetype: 'firework', accent: '#facc15', accent2: '#a855f7', previewBg: 'linear-gradient(135deg,#7e22ce,#facc15,#ec4899)', desc: 'Ledakan pesta meriah' },
  { id: 'dragon-burst', label: 'Dragon Burst', category: 'musiman', archetype: 'firework', accent: '#ef4444', accent2: '#facc15', previewBg: 'linear-gradient(135deg,#7f1d1d,#ef4444,#facc15)', desc: 'Ledakan naga emas' },
  { id: 'cupid-bear-pop', label: 'Cupid Bear Pop', category: 'musiman', archetype: 'bubbles', accent: '#fb7185', accent2: '#fecdd3', previewBg: 'linear-gradient(135deg,#881337,#fb7185,#fecdd3)', desc: 'Pop cinta manis' },
  { id: 'gift-wrap', label: 'Gift Wrap', category: 'musiman', archetype: 'gift-wrap', accent: '#dc2626', accent2: '#facc15', previewBg: 'linear-gradient(45deg,#991b1b 45%,#facc15 45%,#facc15 55%,#991b1b 55%)', desc: 'Pita kado menutup' },
  { id: 'gift-wrap-split', label: 'Gift Wrap Split', category: 'musiman', archetype: 'gift-wrap', accent: '#e11d48', accent2: '#fde047', previewBg: 'linear-gradient(135deg,#be123c,#fde047,#be123c)', desc: 'Kado terbelah buka' },
  { id: 'gift-polaroid', label: 'Gift Polaroid', category: 'musiman', archetype: 'polaroid', accent: '#f43f5e', accent2: '#f8fafc', previewBg: 'linear-gradient(135deg,#f8fafc,#f43f5e,#1e293b)', desc: 'Bingkai kado Polaroid' },
  { id: 'sand-erosion', label: 'Sand Erosion', category: 'musiman', archetype: 'static-noise', accent: '#d6b88d', accent2: '#78350f', previewBg: 'linear-gradient(90deg,#78350f,#d6b88d,#fef3c7)', desc: 'Erosi butir pasir' },
  { id: 'finger-stirs', label: 'Finger Stirs', category: 'musiman', archetype: 'spin', accent: '#e2e8f0', previewBg: 'radial-gradient(circle,#cbd5e1,#334155)', desc: 'Adukan jari melingkar' },
  { id: 'print-scatter', label: 'Print Scatter', category: 'musiman', archetype: 'grid-scramble', accent: '#e7e5e4', previewBg: 'linear-gradient(135deg,#44403c,#e7e5e4)', desc: 'Sebaran cetakan foto' },
  { id: 'dog-sleigh-pull', label: 'Dog Sleigh Pull', category: 'musiman', archetype: 'slide-left', accent: '#bae6fd', previewBg: 'linear-gradient(90deg,#1e3a8a,#bae6fd,#f8fafc)', desc: 'Tarikan kereta salju' },
  { id: 'glass-countdown', label: 'Glass Countdown', category: 'musiman', archetype: 'countdown', accent: '#e0f2fe', previewBg: 'radial-gradient(circle,#e0f2fe,#0284c7,#0f172a)', desc: 'Hitung mundur kaca' },
  { id: 'digit-countdown', label: 'Digit Countdown', category: 'musiman', archetype: 'countdown', accent: '#14b8a6', previewBg: 'radial-gradient(circle,#14b8a6,#0f172a)', desc: 'Angka hitung mundur' },
  { id: 'countdown-flip', label: 'Countdown Flip', category: 'musiman', archetype: 'countdown', accent: '#f59e0b', previewBg: 'linear-gradient(180deg,#f59e0b,#1e293b 50%,#f59e0b)', desc: 'Kartu balik angka' },
  { id: 'clock-hand-swap', label: 'Clock Hand Swap', category: 'musiman', archetype: 'clock-sweep', accent: '#f8fafc', accent2: '#f59e0b', previewBg: 'conic-gradient(#f8fafc 0 40deg,#1e293b 40deg 360deg)', desc: 'Jarum jam berputar' },
  { id: 'new-year-switch', label: 'New Year Switch', category: 'musiman', archetype: 'firework', accent: '#facc15', accent2: '#ef4444', previewBg: 'radial-gradient(circle,#facc15,#ef4444,#09090b)', desc: 'Ganti tahun meriah' },
];

const TRANSITION_MAP = new Map<string, TransitionDef>(TRANSITION_CATALOG.map((t) => [t.id, t]));

export function getTransitionDef(id: string): TransitionDef {
  return TRANSITION_MAP.get(id) || TRANSITION_CATALOG[0];
}
