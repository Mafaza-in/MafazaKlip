export interface TextStyleSwatch {
  id: string;
  label: string;
  color: string;
  backgroundColor: string;
  backgroundOpacity: number;
  backgroundPadding: number;
  borderRadius: number;
  strokeColor: string;
  strokeWidth: number;
  shadow: boolean;
  textEffectId?: string;
  previewBg?: string;
  previewText?: string;
  previewShadow?: string;
  previewBorder?: string;
}

export const TEXT_STYLE_SWATCHES: TextStyleSwatch[] = [
  { id: 'none', label: 'Polos', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#000000', strokeWidth: 0, shadow: false, previewText: '#FFFFFF' },
  { id: 'bold-black-outline', label: 'Outline Hitam', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#000000', strokeWidth: 5, shadow: true, previewShadow: '0 0 2px #000, -1px -1px 0 #000, 1px 1px 0 #000' },
  { id: 'stroke-heavy', label: 'Stroke Tebal', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#111827', strokeWidth: 7, shadow: false, previewShadow: '0 2px 0 #111827, -1px -1px 0 #111827, 1px -1px 0 #111827' },
  { id: 'white-shadow', label: 'Shadow Tajam', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#000000', strokeWidth: 2, shadow: true, previewShadow: '2px 2px 0 rgba(0,0,0,0.85)' },
  { id: 'yellow-pop', label: 'Kuning Pop', color: '#FACC15', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#000000', strokeWidth: 5, shadow: true, previewText: '#FACC15', previewShadow: '1px 1px 0 #000, -1px -1px 0 #000' },
  { id: 'red-pop', label: 'Merah Pop', color: '#EF4444', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#FFFFFF', strokeWidth: 4, shadow: true, previewText: '#EF4444', previewShadow: '1px 1px 0 #fff, -1px -1px 0 #fff' },
  { id: 'orange-pop', label: 'Oranye Pop', color: '#F97316', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#FFFFFF', strokeWidth: 3, shadow: true, previewText: '#F97316', previewShadow: '1px 1px 0 #fff, -1px -1px 0 #fff' },
  { id: 'blue-pop', label: 'Biru Langit', color: '#38BDF8', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#FFFFFF', strokeWidth: 4, shadow: true, previewText: '#38BDF8', previewShadow: '1px 1px 0 #fff, -1px -1px 0 #fff' },
  { id: 'green-pop', label: 'Hijau Neon', color: '#4ADE80', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 10, borderRadius: 6, strokeColor: '#052E16', strokeWidth: 4, shadow: true, previewText: '#4ADE80', previewShadow: '0 0 8px rgba(74,222,128,0.85)' },
  { id: 'gray-pill', label: 'Abu Pill', color: '#111827', backgroundColor: '#9CA3AF', backgroundOpacity: 0.9, backgroundPadding: 12, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: false, previewBg: '#9CA3AF', previewText: '#111827' },
  { id: 'cyan-outline-card', label: 'Kartu Sian', color: '#FFFFFF', backgroundColor: '#4B5563', backgroundOpacity: 0.88, backgroundPadding: 12, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: false, previewBg: '#4B5563', previewText: '#FFFFFF', previewBorder: '#22D3EE' },
  { id: 'yellow-card', label: 'Kartu Kuning', color: '#111827', backgroundColor: '#FACC15', backgroundOpacity: 1, backgroundPadding: 14, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: true, previewBg: '#FACC15', previewText: '#111827' },
  { id: 'purple-card', label: 'Kartu Ungu', color: '#FFFFFF', backgroundColor: '#7C3AED', backgroundOpacity: 1, backgroundPadding: 14, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: true, previewBg: '#7C3AED', previewText: '#FFFFFF' },
  { id: 'white-card-purple', label: 'Putih Ungu', color: '#6D28D9', backgroundColor: '#FFFFFF', backgroundOpacity: 1, backgroundPadding: 14, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: true, previewBg: '#FFFFFF', previewText: '#6D28D9' },
  { id: 'white-card-black', label: 'Putih Hitam', color: '#0F172A', backgroundColor: '#FFFFFF', backgroundOpacity: 1, backgroundPadding: 14, borderRadius: 10, strokeColor: '#000000', strokeWidth: 0, shadow: true, previewBg: '#FFFFFF', previewText: '#0F172A' },
  { id: 'black-card', label: 'Kotak Hitam', color: '#FFFFFF', backgroundColor: '#09090B', backgroundOpacity: 0.92, backgroundPadding: 14, borderRadius: 8, strokeColor: '#000000', strokeWidth: 0, shadow: false, previewBg: '#09090B', previewText: '#FFFFFF' },
  { id: 'matrix-green', label: 'Cyber Hijau', color: '#22C55E', backgroundColor: '#052E16', backgroundOpacity: 0.9, backgroundPadding: 12, borderRadius: 8, strokeColor: '#000000', strokeWidth: 0, shadow: true, previewBg: '#052E16', previewText: '#4ADE80' },
  { id: 'glitch-green', label: 'Retro Glitch', color: '#111827', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 8, borderRadius: 6, strokeColor: '#22C55E', strokeWidth: 3, shadow: true, textEffectId: 'cyber-green', previewText: '#111827', previewShadow: '2px 0 0 #22C55E, -2px 0 0 #10B981' },
  { id: 'sunset-orange', label: 'Sunset Pop', color: '#FBBF24', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 8, borderRadius: 6, strokeColor: '#DC2626', strokeWidth: 4, shadow: true, textEffectId: 'fire-glow', previewText: '#FBBF24', previewShadow: '2px 2px 0 #DC2626' },
  { id: 'pink-neon-style', label: 'Pink Neon', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 8, borderRadius: 6, strokeColor: '#EC4899', strokeWidth: 2, shadow: true, textEffectId: 'pink-neon', previewText: '#FCE7F3', previewShadow: '0 0 10px #EC4899, 0 0 18px #EC4899' },
  { id: 'gold-glow-style', label: 'Emas Glow', color: '#FEF08A', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 8, borderRadius: 6, strokeColor: '#CA8A04', strokeWidth: 2, shadow: true, textEffectId: 'gold-glitter', previewText: '#FEF08A', previewShadow: '0 0 10px #FACC15, 0 0 18px #CA8A04' },
  { id: 'emerald-glow-style', label: 'Emerald Glow', color: '#FFFFFF', backgroundColor: '#000000', backgroundOpacity: 0, backgroundPadding: 8, borderRadius: 6, strokeColor: '#16A34A', strokeWidth: 2, shadow: true, textEffectId: 'emerald-neon', previewText: '#DCFCE7', previewShadow: '0 0 10px #22C55E, 0 0 18px #16A34A' },
];

export type TextBubbleCategory = 'Semua' | 'Komik' | 'Label' | 'Catatan' | 'Neon' | 'Retro';

export interface TextBubblePreset {
  id: string;
  label: string;
  category: Exclude<TextBubbleCategory, 'Semua'>;
  previewBg: string;
  previewColor: string;
  previewBorder?: string;
  previewRadius?: string;
  defaultTextColor?: string;
}

export const TEXT_BUBBLE_CATEGORIES: TextBubbleCategory[] = ['Semua', 'Komik', 'Label', 'Catatan', 'Neon', 'Retro'];

export const TEXT_BUBBLE_PRESETS: TextBubblePreset[] = [
  { id: 'none', label: 'Tanpa', category: 'Label', previewBg: 'transparent', previewColor: '#94A3B8', previewBorder: '1px solid #334155', previewRadius: '8px' },
  { id: 'note-white', label: 'Kertas Putih', category: 'Catatan', previewBg: '#FFFFFF', previewColor: '#111827', previewRadius: '4px', defaultTextColor: '#111827' },
  { id: 'dot-cloud', label: 'Awan Titik', category: 'Komik', previewBg: '#F8FAFC', previewColor: '#1E293B', previewBorder: '2px dashed #475569', previewRadius: '999px', defaultTextColor: '#0F172A' },
  { id: 'speech-oval', label: 'Balon Kata', category: 'Komik', previewBg: '#FFFFFF', previewColor: '#0F172A', previewBorder: '2px solid #0F172A', previewRadius: '999px', defaultTextColor: '#0F172A' },
  { id: 'cloud-thought', label: 'Awan Pikir', category: 'Komik', previewBg: '#F1F5F9', previewColor: '#0F172A', previewBorder: '2px solid #94A3B8', previewRadius: '20px', defaultTextColor: '#0F172A' },
  { id: 'starburst-bam', label: 'BAM! Ledak', category: 'Komik', previewBg: '#FFFFFF', previewColor: '#0F172A', previewBorder: '2px solid #1E293B', previewRadius: '2px', defaultTextColor: '#0F172A' },
  { id: 'dark-cloud', label: 'Awan Gelap', category: 'Komik', previewBg: '#0F172A', previewColor: '#FFFFFF', previewBorder: '2px solid #334155', previewRadius: '18px', defaultTextColor: '#FFFFFF' },
  { id: 'dark-speech', label: 'Balon Hitam', category: 'Komik', previewBg: '#09090B', previewColor: '#F8FAFC', previewBorder: '1px solid #475569', previewRadius: '14px', defaultTextColor: '#FFFFFF' },
  { id: 'torn-paper', label: 'Kertas Sobek', category: 'Catatan', previewBg: '#E2E8F0', previewColor: '#334155', previewRadius: '4px', defaultTextColor: '#1E293B' },
  { id: 'coupon-tag', label: 'Kupon Tiket', category: 'Retro', previewBg: '#F8FAFC', previewColor: '#111827', previewBorder: '2px dashed #94A3B8', previewRadius: '6px', defaultTextColor: '#0F172A' },
  { id: 'dark-tag', label: 'Tag Hitam', category: 'Label', previewBg: '#09090B', previewColor: '#FFFFFF', previewBorder: '1px solid #475569', previewRadius: '6px', defaultTextColor: '#FFFFFF' },
  { id: 'yellow-bar', label: 'Bar Kuning', category: 'Label', previewBg: '#FDE047', previewColor: '#111827', previewRadius: '999px', defaultTextColor: '#111827' },
  { id: 'pill-white', label: 'Pill Bersih', category: 'Label', previewBg: '#FFFFFF', previewColor: '#1E293B', previewBorder: '1px solid #CBD5E1', previewRadius: '999px', defaultTextColor: '#0F172A' },
  { id: 'cream-card', label: 'Kartu Krem', category: 'Retro', previewBg: '#FEF3C7', previewColor: '#78350F', previewBorder: '2px solid #D97706', previewRadius: '8px', defaultTextColor: '#78350F' },
  { id: 'mint-box', label: 'Kotak Mint', category: 'Catatan', previewBg: '#FFFFFF', previewColor: '#0F766E', previewBorder: '2px solid #2DD4BF', previewRadius: '6px', defaultTextColor: '#0F766E' },
  { id: 'ribbon-orange', label: 'Pita Oranye', category: 'Retro', previewBg: '#F97316', previewColor: '#FFFFFF', previewRadius: '4px', defaultTextColor: '#FFFFFF' },
  { id: 'dark-pill-heart', label: 'Pill Gelap', category: 'Label', previewBg: '#F8FAFC', previewColor: '#0F172A', previewBorder: '2px solid #0F172A', previewRadius: '999px', defaultTextColor: '#0F172A' },
  { id: 'sticky-red', label: 'Note Merah', category: 'Catatan', previewBg: '#EF4444', previewColor: '#FEF08A', previewBorder: '2px solid #991B1B', previewRadius: '8px', defaultTextColor: '#FEF08A' },
  { id: 'sticky-yellow', label: 'Note Kuning', category: 'Catatan', previewBg: '#FACC15', previewColor: '#713F12', previewBorder: '2px solid #CA8A04', previewRadius: '10px', defaultTextColor: '#713F12' },
  { id: 'cloud-blue', label: 'Awan Biru', category: 'Komik', previewBg: '#93C5FD', previewColor: '#FFFFFF', previewBorder: '2px solid #3B82F6', previewRadius: '18px', defaultTextColor: '#FFFFFF' },
  { id: 'star-wow', label: 'WOW! Kilat', category: 'Komik', previewBg: '#FACC15', previewColor: '#1E293B', previewBorder: '2px solid #60A5FA', previewRadius: '4px', defaultTextColor: '#111827' },
  { id: 'retro-purple', label: 'Ungu 3D', category: 'Retro', previewBg: '#DDD6FE', previewColor: '#5B21B6', previewBorder: '2px solid #7C3AED', previewRadius: '8px', defaultTextColor: '#4C1D95' },
  { id: 'arrow-gold', label: 'Panah Emas', category: 'Neon', previewBg: '#0F172A', previewColor: '#FACC15', previewBorder: '2px solid #38BDF8', previewRadius: '4px', defaultTextColor: '#FDE047' },
  { id: 'neon-oops', label: 'Neon Ungu', category: 'Neon', previewBg: '#1E1B4B', previewColor: '#F472B6', previewBorder: '2px solid #A855F7', previewRadius: '10px', defaultTextColor: '#F9A8D4' },
  { id: 'neon-hello', label: 'Neon Pink', category: 'Neon', previewBg: '#1F1226', previewColor: '#FBCFE8', previewBorder: '2px solid #EC4899', previewRadius: '999px', defaultTextColor: '#FCE7F3' },
];

export type TextEffectCategory = 'Semua' | 'Trending' | 'Neon' | 'Retro' | 'Klasik' | 'Pesta' | '3D';

export interface TextEffectPreset {
  id: string;
  label: string;
  category: Exclude<TextEffectCategory, 'Semua'>;
  fill?: string;
  fillGrad?: [string, string];
  stroke?: string;
  strokeWidth?: number;
  outerStroke?: string;
  outerStrokeWidth?: number;
  glowColor?: string;
  glowBlur?: number;
  shadowColor?: string;
  shadowOffsetX?: number;
  shadowOffsetY?: number;
  chromaticSplit?: boolean;
  plateBg?: string;
  previewText?: string;
}

export const TEXT_EFFECT_CATEGORIES: TextEffectCategory[] = ['Semua', 'Trending', 'Neon', 'Retro', 'Klasik', 'Pesta', '3D'];

export const TEXT_EFFECT_PRESETS: TextEffectPreset[] = [
  { id: 'none', label: 'Tanpa', category: 'Klasik' },
  { id: 'gold-glitter', label: 'Emas Kilau', category: 'Trending', fillGrad: ['#FEF08A', '#D97706'], stroke: '#78350F', strokeWidth: 3, glowColor: '#FACC15', glowBlur: 18 },
  { id: 'pink-neon', label: 'Pink Neon', category: 'Neon', fill: '#FFFFFF', stroke: '#EC4899', strokeWidth: 3, glowColor: '#F472B6', glowBlur: 24 },
  { id: 'festive-red-green', label: 'Natal Pop', category: 'Pesta', fillGrad: ['#EF4444', '#16A34A'], stroke: '#FFFFFF', strokeWidth: 4, outerStroke: '#7F1D1D', outerStrokeWidth: 2 },
  { id: 'rainbow-pop', label: 'Pelangi', category: 'Pesta', fillGrad: ['#38BDF8', '#EC4899'], stroke: '#1E293B', strokeWidth: 4, glowColor: '#A855F7', glowBlur: 14 },
  { id: 'chrome-silver', label: 'Krom Perak', category: '3D', fillGrad: ['#FFFFFF', '#64748B'], stroke: '#0F172A', strokeWidth: 4, shadowColor: '#334155', shadowOffsetX: 3, shadowOffsetY: 3 },
  { id: 'orange-cobalt', label: 'Oranye Biru', category: 'Retro', fill: '#FB923C', stroke: '#1E3A8A', strokeWidth: 5, shadowColor: '#1D4ED8', shadowOffsetX: 4, shadowOffsetY: 4 },
  { id: 'violet-glow', label: 'Ungu Glow', category: 'Neon', fill: '#FFFFFF', stroke: '#6366F1', strokeWidth: 4, glowColor: '#818CF8', glowBlur: 22 },
  { id: 'ice-blue', label: 'Es Biru', category: 'Neon', fillGrad: ['#E0F2FE', '#38BDF8'], stroke: '#0369A1', strokeWidth: 3, glowColor: '#38BDF8', glowBlur: 20 },
  { id: 'magenta-sticker', label: 'Stiker Pink', category: 'Trending', fill: '#F43F5E', stroke: '#FFFFFF', strokeWidth: 6, outerStroke: '#881337', outerStrokeWidth: 2 },
  { id: 'golden-plate', label: 'Klasik Hitam', category: 'Klasik', fill: '#FFFFFF', stroke: '#000000', strokeWidth: 5, shadowColor: '#F59E0B', shadowOffsetX: 3, shadowOffsetY: 3 },
  { id: 'sky-sticker', label: 'Biru Stiker', category: 'Trending', fill: '#0EA5E9', stroke: '#FFFFFF', strokeWidth: 5, glowColor: '#38BDF8', glowBlur: 14 },
  { id: 'fire-glow', label: 'Api Panas', category: 'Trending', fillGrad: ['#FDE047', '#EF4444'], stroke: '#7F1D1D', strokeWidth: 3, glowColor: '#F97316', glowBlur: 20 },
  { id: 'spark-gold', label: 'Bintang Emas', category: 'Pesta', fill: '#FFFFFF', stroke: '#111827', strokeWidth: 4, glowColor: '#FBBF24', glowBlur: 22 },
  { id: 'emerald-neon', label: 'Hijau Neon', category: 'Neon', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 3, glowColor: '#22C55E', glowBlur: 24 },
  { id: 'red-3d-gold', label: 'Merah 3D', category: '3D', fill: '#FACC15', stroke: '#DC2626', strokeWidth: 5, shadowColor: '#991B1B', shadowOffsetX: 5, shadowOffsetY: 5 },
  { id: 'candy-stripe', label: 'Permen Warna', category: 'Pesta', fillGrad: ['#F472B6', '#60A5FA'], stroke: '#FFFFFF', strokeWidth: 4 },
  { id: 'galaxy-purple', label: 'Galaksi Ungu', category: 'Neon', fill: '#E0E7FF', stroke: '#7C3AED', strokeWidth: 4, glowColor: '#A855F7', glowBlur: 22 },
  { id: 'paper-cut-black', label: 'Potong Kertas', category: 'Klasik', fill: '#0F172A', stroke: '#0F172A', strokeWidth: 1, plateBg: '#F8FAFC' },
  { id: 'comic-burst', label: 'Komik Biru', category: 'Pesta', fill: '#38BDF8', stroke: '#0F172A', strokeWidth: 5, shadowColor: '#FACC15', shadowOffsetX: 4, shadowOffsetY: 4 },
  { id: 'ruby-sticker', label: 'Rubi Merah', category: 'Trending', fill: '#E11D48', stroke: '#FFFFFF', strokeWidth: 6, glowColor: '#FB7185', glowBlur: 12 },
  { id: 'checkered-orange', label: 'Retro Oranye', category: 'Retro', fillGrad: ['#FDBA74', '#EA580C'], stroke: '#FFFFFF', strokeWidth: 3, shadowColor: '#7C2D12', shadowOffsetX: 3, shadowOffsetY: 3 },
  { id: 'mint-quote', label: 'Mint Segar', category: 'Klasik', fill: '#99F6E4', stroke: '#0F766E', strokeWidth: 4, glowColor: '#2DD4BF', glowBlur: 10 },
  { id: 'lime-shadow', label: 'Limau Glow', category: 'Neon', fill: '#BBF7D0', stroke: '#15803D', strokeWidth: 3, glowColor: '#4ADE80', glowBlur: 18 },
  { id: 'amber-aura', label: 'Amber Aura', category: 'Trending', fill: '#FFFFFF', stroke: '#1E293B', strokeWidth: 4, glowColor: '#F59E0B', glowBlur: 24 },
  { id: 'white-red-bold', label: 'Putih Merah', category: 'Klasik', fill: '#DC2626', stroke: '#FFFFFF', strokeWidth: 6, shadowColor: 'rgba(0,0,0,0.6)', shadowOffsetX: 2, shadowOffsetY: 3 },
  { id: 'cyber-green', label: 'Glitch RGB', category: 'Retro', fill: '#FFFFFF', stroke: '#000000', strokeWidth: 3, chromaticSplit: true },
  { id: 'yellow-red-3d', label: 'Kuning Merah 3D', category: '3D', fill: '#FACC15', stroke: '#1E3A8A', strokeWidth: 4, shadowColor: '#DC2626', shadowOffsetX: 5, shadowOffsetY: 5 },
  { id: 'cyan-dark-3d', label: 'Sian Tebal', category: '3D', fill: '#FFFFFF', stroke: '#0891B2', strokeWidth: 4, shadowColor: '#0E7490', shadowOffsetX: 4, shadowOffsetY: 4 },
  { id: 'purple-block-3d', label: 'Ungu Blok 3D', category: '3D', fill: '#FFFFFF', stroke: '#4C1D95', strokeWidth: 5, shadowColor: '#6D28D9', shadowOffsetX: 5, shadowOffsetY: 5 },
];

export interface TextAnimItem {
  id: string;
  label: string;
  previewStyle?: string;
}

export const TEXT_ANIM_IN_CATALOG: TextAnimItem[] = [
  { id: 'none', label: 'None' },
  { id: 'fade', label: 'Fade In' },
  { id: 'typewriter', label: 'Typewriter' },
  { id: 'pop', label: 'Little Pop' },
  { id: 'slide-up', label: 'Slide Up' },
  { id: 'slide-down', label: 'Slide Down' },
  { id: 'slide-left', label: 'Slide Left' },
  { id: 'slide-right', label: 'Slide Right' },
  { id: 'zoom-in', label: 'Zoom In' },
  { id: 'zoom-out', label: 'Zoom Out' },
  { id: 'blur-in', label: 'Blurry Toss-I' },
  { id: 'flip-in', label: 'Flip In' },
  { id: 'bounce', label: 'Bounce In' },
  { id: 'beam-spike', label: 'Beam Spike-I' },
  { id: 'potion-float', label: 'Potion Float' },
  { id: 'magnetic-in', label: 'Magnetic In' },
  { id: 'text-fill', label: 'Text Fill' },
  { id: 'arc-reveal', label: 'Arc Reveal' },
  { id: 'magenta-line', label: 'Magenta Line' },
  { id: 'aura-spread', label: 'Aura Spread' },
  { id: 'glitch-echo', label: 'Glitch Echo' },
  { id: 'cyber-cuts', label: 'Cyber Cuts' },
  { id: 'neon-rise', label: 'Neon Rise' },
  { id: 'offset-pulse', label: 'Offset Pulse' },
  { id: 'cyber-frost', label: 'Cyber Frost' },
  { id: 'elastic-unfold', label: 'Elastic Unfold' },
  { id: 'vhs-print', label: 'VHS Print' },
  { id: 'neon-typing', label: 'Neon Typing' },
  { id: 'reject-in', label: 'Reject In' },
  { id: 'glitch-puzzle', label: 'Glitch Puzzle' },
  { id: 'hot-flicker', label: 'Hot Flicker' },
  { id: 'broaden', label: 'Broaden' },
  { id: 'micro-chroma', label: 'Micro Chroma' },
];

export const TEXT_ANIM_OUT_CATALOG: TextAnimItem[] = [
  { id: 'none', label: 'None' },
  { id: 'fade-out', label: 'Fade Out' },
  { id: 'fly-out', label: 'Fly Out' },
  { id: 'burn-off', label: 'Burn Off' },
  { id: 'gold-out', label: 'Gold Out' },
  { id: 'eject-scatter', label: 'Eject Scatter' },
  { id: 'dissipate', label: 'Dissipate' },
  { id: 'glitter-shrink', label: 'Glitter Shrink' },
  { id: 'shiny-shell', label: 'Shiny Shell' },
  { id: 'firework-exit', label: 'Firework Exit' },
  { id: 'funny-pop-out', label: 'Funny Pop-O' },
  { id: 'snow-out', label: 'Snow Out' },
  { id: 'text-fly-out', label: 'Text Fly Out' },
  { id: 'fall-off', label: 'Fall Off' },
  { id: 'crystal-shrink', label: 'Crystal Shrink' },
  { id: 'butterfly-out', label: 'Butterfly Out' },
  { id: 'shine-push-out', label: 'Shine Push-O' },
  { id: 'letter-scatter', label: 'Letter Scatter' },
  { id: 'scribble-erase', label: 'Scribble Erase' },
  { id: 'gold-dissolve', label: 'Gold Dissolve' },
  { id: 'cyber-fold-out', label: 'Cyber Fold-O' },
  { id: 'violet-flame-out', label: 'Violet Flame-O' },
  { id: 'wiggle-out', label: 'Wiggle Out' },
  { id: 'split-zoom-out', label: 'Split Zoom-O' },
  { id: 'neon-blow-out', label: 'Neon Blow-O' },
  { id: 'sparkle-out', label: 'Sparkle Out' },
];

export const TEXT_ANIM_LOOP_CATALOG: TextAnimItem[] = [
  { id: 'none', label: 'None' },
  { id: 'pulse', label: 'Pulsing Text' },
  { id: 'pulsing-sway', label: 'Pulsing Sway' },
  { id: 'chroma-swing', label: 'Chroma Swing' },
  { id: 'blue-spin', label: 'Blue Spin' },
  { id: 'font-shock', label: 'Font Shock' },
  { id: 'glow-pulse', label: 'Welding Glow' },
  { id: 'spring-press', label: 'Spring Press' },
  { id: 'letter-twirl', label: 'Letter Twirl' },
  { id: 'star-circle', label: 'Star Circle' },
  { id: 'text-reel', label: 'Text Reel' },
  { id: 'wiggle-lineup', label: 'Wiggle Lineup' },
  { id: 'split-relay', label: 'Split Relay' },
  { id: 'glitter-aura', label: 'Glitter Aura' },
  { id: 'flip-neon', label: 'Flip Neon' },
  { id: 'flicker-mirror', label: 'Flicker Mirror' },
  { id: 'panic-pov', label: 'Panic POV' },
  { id: 'sun-float', label: 'Sun Float' },
  { id: 'twister-glob', label: 'Twister Glob' },
  { id: 'realization', label: 'Realization' },
  { id: 'rising-embers', label: 'Rising Embers' },
  { id: 'wave', label: 'Wiggly Wave' },
  { id: 'neon-warp', label: 'Neon Warp' },
  { id: 'wraith-wave', label: 'Wraith Wave' },
  { id: 'crackle-echo', label: 'Crackle Echo' },
  { id: 'jingle-glitter', label: 'Jingle Glitter' },
  { id: 'star-twinkle', label: 'Star Twinkle' },
  { id: 'gold-spin', label: 'Gold Spin' },
  { id: 'pink-sparkle', label: 'Pink Sparkle' },
  { id: 'shake', label: 'Shake' },
];

export const CUSTOM_TEXT_PRESETS_KEY = 'klipstudio_custom_text_presets_v1';
