import { useEffect, useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Ban,
  ChevronDown,
  ChevronUp,
  Play,
  RotateCcw,
  Scan,
  Search,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';
import { FONT_OPTIONS } from '../constants/presets';
import {
  CUSTOM_TEXT_PRESETS_KEY,
  TEXT_ANIM_IN_CATALOG,
  TEXT_ANIM_LOOP_CATALOG,
  TEXT_ANIM_OUT_CATALOG,
  TEXT_BUBBLE_CATEGORIES,
  TEXT_BUBBLE_PRESETS,
  TEXT_EFFECT_CATEGORIES,
  TEXT_EFFECT_PRESETS,
  TEXT_STYLE_SWATCHES,
  TextBubbleCategory,
  TextEffectCategory,
  TextStyleSwatch,
} from '../constants/textPresets';
import { Clip, TextClip } from '../types/editor';

type TextMainTab = 'text' | 'animation' | 'tracking' | 'tts';
type TextSubTab = 'basic' | 'bubble' | 'effects';
type TextAnimTab = 'in' | 'out' | 'loop';

interface TextInspectorPanelProps {
  clip: TextClip;
  onUpdateClip: (id: string, patch: Partial<Clip>) => void;
  onApplyTextStyleToAll: (clip: TextClip) => void;
}

function MiniSlider({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  onChange: (val: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono-tabular text-slate-200">
          {Number.isInteger(step) ? Math.round(value) : value.toFixed(2)}
          {unit}
        </span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="studio-slider w-full"
      />
    </div>
  );
}

function Toggle({
  label,
  sublabel,
  checked,
  onChange,
}: {
  label: string;
  sublabel?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <div className="min-w-0">
        <p className="text-[11px] text-slate-200 truncate">{label}</p>
        {sublabel && <p className="text-[10px] text-slate-500 truncate">{sublabel}</p>}
      </div>
      <button
        type="button"
        onClick={() => onChange(!checked)}
        className={`relative w-8 h-[18px] rounded-full shrink-0 transition-colors cursor-pointer ${
          checked ? 'bg-teal-500' : 'bg-[#2C3444]'
        }`}
      >
        <span
          className={`absolute top-[2px] w-3.5 h-3.5 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[16px]' : 'left-[2px]'
          }`}
        />
      </button>
    </div>
  );
}

function loadCustomPresets(): TextStyleSwatch[] {
  try {
    const raw = localStorage.getItem(CUSTOM_TEXT_PRESETS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function TextInspectorPanel({
  clip,
  onUpdateClip,
  onApplyTextStyleToAll,
}: TextInspectorPanelProps) {
  const [mainTab, setMainTab] = useState<TextMainTab>('text');
  const [subTab, setSubTab] = useState<TextSubTab>('basic');
  const [animTab, setAnimTab] = useState<TextAnimTab>('in');
  const [showAllSwatches, setShowAllSwatches] = useState(false);
  const [transformOpen, setTransformOpen] = useState(true);
  const [bubbleCategory, setBubbleCategory] = useState<TextBubbleCategory>('Semua');
  const [effectCategory, setEffectCategory] = useState<TextEffectCategory>('Semua');
  const [effectSearch, setEffectSearch] = useState('');
  const [animSearch, setAnimSearch] = useState('');
  const [customPresets, setCustomPresets] = useState<TextStyleSwatch[]>(loadCustomPresets);
  const [presetSavedNotice, setPresetSavedNotice] = useState(false);

  // Web Speech API (100% browser-local TTS)
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsSearch, setTtsSearch] = useState('');
  const [ttsLangFilter, setTtsLangFilter] = useState<'Semua' | 'Indonesia' | 'Inggris' | 'Jepang' | 'Lainnya'>('Semua');
  const [isSpeaking, setIsSpeaking] = useState(false);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const syncVoices = () => {
      setVoices(window.speechSynthesis.getVoices());
    };
    syncVoices();
    window.speechSynthesis.onvoiceschanged = syncVoices;
    return () => {
      window.speechSynthesis.cancel();
    };
  }, []);

  const activeCase = clip.textCase ?? (clip.uppercase ? 'upper' : 'none');

  const filteredBubbles = useMemo(
    () =>
      bubbleCategory === 'Semua'
        ? TEXT_BUBBLE_PRESETS
        : TEXT_BUBBLE_PRESETS.filter((b) => b.id === 'none' || b.category === bubbleCategory),
    [bubbleCategory]
  );

  const filteredEffects = useMemo(() => {
    const q = effectSearch.trim().toLowerCase();
    return TEXT_EFFECT_PRESETS.filter((ef) => {
      if (ef.id === 'none') return !q;
      if (effectCategory !== 'Semua' && ef.category !== effectCategory) return false;
      if (q && !ef.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [effectCategory, effectSearch]);

  const activeAnimCatalog = useMemo(() => {
    const base =
      animTab === 'in'
        ? TEXT_ANIM_IN_CATALOG
        : animTab === 'out'
        ? TEXT_ANIM_OUT_CATALOG
        : TEXT_ANIM_LOOP_CATALOG;
    const q = animSearch.trim().toLowerCase();
    if (!q) return base;
    return base.filter((a) => a.label.toLowerCase().includes(q));
  }, [animTab, animSearch]);

  const filteredVoices = useMemo(() => {
    const q = ttsSearch.trim().toLowerCase();
    return voices.filter((v) => {
      const lang = (v.lang || '').toLowerCase();
      if (ttsLangFilter === 'Indonesia' && !lang.startsWith('id')) return false;
      if (ttsLangFilter === 'Inggris' && !lang.startsWith('en')) return false;
      if (ttsLangFilter === 'Jepang' && !lang.startsWith('ja')) return false;
      if (ttsLangFilter === 'Lainnya' && (lang.startsWith('id') || lang.startsWith('en') || lang.startsWith('ja'))) {
        return false;
      }
      if (q && !`${v.name} ${v.lang}`.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [voices, ttsLangFilter, ttsSearch]);

  const handleSaveCustomPreset = () => {
    const newPreset: TextStyleSwatch = {
      id: `custom_${Date.now()}`,
      label: clip.text.slice(0, 10) || 'Preset',
      color: clip.color,
      backgroundColor: clip.backgroundColor,
      backgroundOpacity: clip.backgroundOpacity,
      backgroundPadding: clip.backgroundPadding,
      borderRadius: clip.borderRadius,
      strokeColor: clip.strokeColor,
      strokeWidth: clip.strokeWidth,
      shadow: clip.shadow,
      textEffectId: clip.textEffectId,
      previewBg: clip.backgroundOpacity > 0.1 ? clip.backgroundColor : undefined,
      previewText: clip.color,
      previewShadow: clip.shadow ? '1px 1px 0 rgba(0,0,0,0.85)' : undefined,
    };
    const next = [newPreset, ...customPresets].slice(0, 12);
    setCustomPresets(next);
    try {
      localStorage.setItem(CUSTOM_TEXT_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // ignore quota error
    }
    setPresetSavedNotice(true);
    setTimeout(() => setPresetSavedNotice(false), 1600);
  };

  const handleDeleteCustomPreset = (id: string) => {
    const next = customPresets.filter((p) => p.id !== id);
    setCustomPresets(next);
    try {
      localStorage.setItem(CUSTOM_TEXT_PRESETS_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }
  };

  const handleResetBasic = () => {
    onUpdateClip(clip.id, {
      color: '#FFFFFF',
      backgroundColor: '#000000',
      backgroundOpacity: 0,
      strokeColor: '#000000',
      strokeWidth: 0,
      shadow: false,
      bubbleId: 'none',
      textEffectId: 'none',
      scale: 1,
      rotation: 0,
      opacity: 1,
      letterSpacing: 0,
      lineHeight: 1.24,
      italic: false,
      underline: false,
      vertical: false,
      textCase: 'none',
      uppercase: false,
    });
  };

  const handleSpeakPreview = () => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    if (isSpeaking) {
      window.speechSynthesis.cancel();
      setIsSpeaking(false);
      return;
    }
    const text = clip.text.trim();
    if (!text) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    const chosen = voices.find((v) => v.voiceURI === clip.ttsVoiceURI);
    if (chosen) {
      utter.voice = chosen;
      utter.lang = chosen.lang;
    } else {
      utter.lang = 'id-ID';
    }
    utter.rate = clip.ttsRate ?? 1;
    utter.pitch = clip.ttsPitch ?? 1;
    utter.onend = () => setIsSpeaking(false);
    utter.onerror = () => setIsSpeaking(false);
    setIsSpeaking(true);
    window.speechSynthesis.speak(utter);
  };

  const allSwatches = showAllSwatches ? [...customPresets, ...TEXT_STYLE_SWATCHES] : [...customPresets, ...TEXT_STYLE_SWATCHES].slice(0, 8);

  return (
    <div className="flex flex-col -mx-3.5 -my-3.5">
      {/* Main CapCut Text Tabs */}
      <div className="flex items-center border-b border-[#1E2430] bg-[#14171F] px-1 shrink-0">
        {([
          { id: 'text', label: 'Teks' },
          { id: 'animation', label: 'Animasi' },
          { id: 'tracking', label: 'Tracking' },
          { id: 'tts', label: 'TTS' },
        ] as { id: TextMainTab; label: string }[]).map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setMainTab(t.id)}
            className={`flex-1 py-2.5 text-[11px] font-medium border-b-2 transition-colors cursor-pointer ${
              mainTab === t.id
                ? 'border-teal-400 text-teal-400'
                : 'border-transparent text-slate-400 hover:text-slate-200'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      <div className="p-3.5 space-y-3.5">
        {/* ==================== TAB: TEKS ==================== */}
        {mainTab === 'text' && (
          <>
            {/* Sub Tabs: Basic | Bubble | Effects */}
            <div className="grid grid-cols-3 rounded-md bg-[#171B24] p-0.5 border border-[#232938]">
              {([
                { id: 'basic', label: 'Basic' },
                { id: 'bubble', label: 'Bubble' },
                { id: 'effects', label: 'Effects' },
              ] as { id: TextSubTab; label: string }[]).map((st) => (
                <button
                  key={st.id}
                  type="button"
                  onClick={() => setSubTab(st.id)}
                  className={`py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    subTab === st.id ? 'bg-[#2C3344] text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {st.label}
                </button>
              ))}
            </div>

            {/* -------- Sub: BASIC -------- */}
            {subTab === 'basic' && (
              <div className="space-y-3">
                <textarea
                  rows={3}
                  value={clip.text}
                  onChange={(e) => onUpdateClip(clip.id, { text: e.target.value, name: e.target.value.slice(0, 24) || 'Teks' })}
                  placeholder="Ketik teks di sini..."
                  className="w-full bg-[#171B24] border border-[#2A3140] rounded-md px-2.5 py-2 text-xs text-slate-100 outline-none focus:border-teal-500 resize-none"
                />

                {/* Font selector */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-14 shrink-0">Font</span>
                  <select
                    value={clip.fontFamily}
                    onChange={(e) => onUpdateClip(clip.id, { fontFamily: e.target.value })}
                    className="flex-1 min-w-0 bg-[#1B202C] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2 py-1.5 outline-none focus:border-teal-500"
                  >
                    {FONT_OPTIONS.map((f) => (
                      <option key={f.value} value={f.value}>{f.label}</option>
                    ))}
                  </select>
                </div>

                {/* Font size slider + number box */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Ukuran font</span>
                    <input
                      type="number"
                      min={12}
                      max={180}
                      value={Math.round(clip.fontSize)}
                      onChange={(e) => onUpdateClip(clip.id, { fontSize: Math.max(12, Math.min(180, Number(e.target.value) || 12)) })}
                      className="w-14 bg-[#1B202C] border border-[#2A3140] rounded px-1.5 py-0.5 text-[11px] font-mono-tabular text-right text-slate-100 outline-none focus:border-teal-500"
                    />
                  </div>
                  <input
                    type="range"
                    min={12}
                    max={180}
                    value={clip.fontSize}
                    onChange={(e) => onUpdateClip(clip.id, { fontSize: Number(e.target.value) })}
                    className="studio-slider w-full"
                  />
                </div>

                {/* Pattern: B / U / I */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-14 shrink-0">Pattern</span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { fontWeight: clip.fontWeight >= 700 ? 400 : 700 })}
                      className={`w-8 h-7 rounded border text-xs font-extrabold cursor-pointer ${
                        clip.fontWeight >= 700 ? 'bg-teal-500/20 border-teal-400 text-teal-300' : 'bg-[#171B24] border-[#2A3140] text-slate-300'
                      }`}
                    >
                      B
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { underline: !clip.underline })}
                      className={`w-8 h-7 rounded border text-xs underline underline-offset-2 cursor-pointer ${
                        clip.underline ? 'bg-teal-500/20 border-teal-400 text-teal-300' : 'bg-[#171B24] border-[#2A3140] text-slate-300'
                      }`}
                    >
                      U
                    </button>
                    <button
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { italic: !clip.italic })}
                      className={`w-8 h-7 rounded border text-xs italic font-serif cursor-pointer ${
                        clip.italic ? 'bg-teal-500/20 border-teal-400 text-teal-300' : 'bg-[#171B24] border-[#2A3140] text-slate-300'
                      }`}
                    >
                      I
                    </button>
                  </div>
                </div>

                {/* Case: TT / tt / Tt */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-14 shrink-0">Case</span>
                  <div className="flex rounded-md border border-[#2A3140] overflow-hidden">
                    {([
                      { id: 'upper', label: 'TT', title: 'HURUF BESAR' },
                      { id: 'lower', label: 'tt', title: 'huruf kecil' },
                      { id: 'title', label: 'Tt', title: 'Kapital Awal Kata' },
                    ] as const).map((cs) => (
                      <button
                        key={cs.id}
                        type="button"
                        title={cs.title}
                        onClick={() =>
                          onUpdateClip(clip.id, {
                            textCase: activeCase === cs.id ? 'none' : cs.id,
                            uppercase: activeCase === cs.id ? false : cs.id === 'upper',
                          })
                        }
                        className={`px-3 py-1 text-[11px] font-semibold cursor-pointer ${
                          activeCase === cs.id ? 'bg-teal-500/25 text-teal-300' : 'bg-[#171B24] text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {cs.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Picker */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-14 shrink-0">Color</span>
                  <input
                    type="color"
                    value={clip.color}
                    onChange={(e) => onUpdateClip(clip.id, { color: e.target.value })}
                    className="studio-color w-16 h-6"
                  />
                  <span className="text-[10px] font-mono-tabular text-slate-400 uppercase">{clip.color}</span>
                </div>

                {/* Character & Line Spacing */}
                <div className="grid grid-cols-2 gap-2">
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="shrink-0">Char</span>
                    <input
                      type="number"
                      min={-5}
                      max={30}
                      step={0.5}
                      value={clip.letterSpacing ?? 0}
                      onChange={(e) => onUpdateClip(clip.id, { letterSpacing: Number(e.target.value) })}
                      className="w-full min-w-0 bg-[#1B202C] border border-[#2A3140] rounded px-1.5 py-1 text-[11px] font-mono-tabular text-slate-100 outline-none focus:border-teal-500"
                    />
                  </label>
                  <label className="flex items-center gap-1.5 text-[11px] text-slate-400">
                    <span className="shrink-0">Line</span>
                    <input
                      type="number"
                      min={0.85}
                      max={2.2}
                      step={0.05}
                      value={Number((clip.lineHeight ?? 1.24).toFixed(2))}
                      onChange={(e) => onUpdateClip(clip.id, { lineHeight: Math.max(0.85, Math.min(2.2, Number(e.target.value) || 1.24)) })}
                      className="w-full min-w-0 bg-[#1B202C] border border-[#2A3140] rounded px-1.5 py-1 text-[11px] font-mono-tabular text-slate-100 outline-none focus:border-teal-500"
                    />
                  </label>
                </div>

                {/* Alignment + Vertical Toggle */}
                <div className="flex items-center gap-2">
                  <span className="text-[11px] text-slate-400 w-14 shrink-0">Align</span>
                  <div className="flex-1 flex rounded-md border border-[#2A3140] overflow-hidden">
                    {([
                      { id: 'left', icon: AlignLeft, title: 'Rata Kiri' },
                      { id: 'center', icon: AlignCenter, title: 'Rata Tengah' },
                      { id: 'right', icon: AlignRight, title: 'Rata Kanan' },
                    ] as const).map((al) => {
                      const Icon = al.icon;
                      return (
                        <button
                          key={al.id}
                          type="button"
                          title={al.title}
                          onClick={() => onUpdateClip(clip.id, { align: al.id })}
                          className={`flex-1 flex items-center justify-center py-1.5 cursor-pointer ${
                            clip.align === al.id ? 'bg-teal-500/20 text-teal-400' : 'bg-[#171B24] text-slate-400 hover:text-slate-200'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </button>
                      );
                    })}
                    <button
                      type="button"
                      title="Teks Vertikal"
                      onClick={() => onUpdateClip(clip.id, { vertical: !clip.vertical })}
                      className={`px-2.5 text-[10px] font-bold border-l border-[#2A3140] cursor-pointer ${
                        clip.vertical ? 'bg-teal-500/20 text-teal-300' : 'bg-[#171B24] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      ↕
                    </button>
                  </div>
                </div>

                {/* Preset Style "Aa" Grid */}
                <div className="pt-2 border-t border-[#1E2430] space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-slate-300">Preset style</span>
                    <button
                      type="button"
                      onClick={() => setShowAllSwatches((v) => !v)}
                      className="text-[10px] text-teal-400 hover:text-teal-300 flex items-center gap-0.5 cursor-pointer"
                    >
                      {showAllSwatches ? 'Ringkas' : 'Semua'}
                      {showAllSwatches ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                    </button>
                  </div>
                  <div className="grid grid-cols-4 gap-1.5">
                    {allSwatches.map((sw) => {
                      const isCustom = sw.id.startsWith('custom_');
                      return (
                        <div key={sw.id} className="relative group">
                          <button
                            type="button"
                            title={sw.label}
                            onClick={() =>
                              onUpdateClip(clip.id, {
                                color: sw.color,
                                backgroundColor: sw.backgroundColor,
                                backgroundOpacity: sw.backgroundOpacity,
                                backgroundPadding: sw.backgroundPadding,
                                borderRadius: sw.borderRadius,
                                strokeColor: sw.strokeColor,
                                strokeWidth: sw.strokeWidth,
                                shadow: sw.shadow,
                                textEffectId: sw.textEffectId || 'none',
                              })
                            }
                            className="w-full h-9 rounded-md border border-[#2C3344] hover:border-teal-400 bg-[#1B202C] flex items-center justify-center transition-colors cursor-pointer"
                            style={{
                              backgroundColor: sw.previewBg || '#1B202C',
                              borderColor: sw.previewBorder || undefined,
                            }}
                          >
                            {sw.id === 'none' ? (
                              <Ban className="w-4 h-4 text-slate-500" />
                            ) : (
                              <span
                                className="text-sm font-extrabold leading-none"
                                style={{
                                  color: sw.previewText || sw.color,
                                  textShadow: sw.previewShadow,
                                }}
                              >
                                Aa
                              </span>
                            )}
                          </button>
                          {isCustom && (
                            <button
                              type="button"
                              title="Hapus preset"
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDeleteCustomPreset(sw.id);
                              }}
                              className="absolute -top-1 -right-1 hidden group-hover:flex w-4 h-4 rounded-full bg-rose-500 text-white items-center justify-center cursor-pointer"
                            >
                              <Trash2 className="w-2.5 h-2.5" />
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Transform Section */}
                <div className="pt-2 border-t border-[#1E2430] space-y-2.5">
                  <button
                    type="button"
                    onClick={() => setTransformOpen((v) => !v)}
                    className="w-full flex items-center justify-between text-[11px] font-semibold text-slate-300 cursor-pointer"
                  >
                    <span>Transform</span>
                    {transformOpen ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
                  </button>

                  {transformOpen && (
                    <div className="space-y-2.5">
                      <MiniSlider
                        label="Scale"
                        value={(clip.scale ?? 1) * 100}
                        min={30}
                        max={250}
                        unit="%"
                        onChange={(v) => onUpdateClip(clip.id, { scale: v / 100 })}
                      />
                      <div className="grid grid-cols-2 gap-2">
                        <MiniSlider label="Posisi X" value={clip.x} min={5} max={95} unit="%" onChange={(v) => onUpdateClip(clip.id, { x: v })} />
                        <MiniSlider label="Posisi Y" value={clip.y} min={5} max={95} unit="%" onChange={(v) => onUpdateClip(clip.id, { y: v })} />
                      </div>
                      <MiniSlider label="Rotasi" value={clip.rotation} min={-90} max={90} unit="°" onChange={(v) => onUpdateClip(clip.id, { rotation: v })} />
                      <MiniSlider label="Opasitas" value={clip.opacity * 100} min={10} max={100} unit="%" onChange={(v) => onUpdateClip(clip.id, { opacity: v / 100 })} />
                    </div>
                  )}
                </div>

                {/* Quick Background & Outline */}
                <div className="pt-2 border-t border-[#1E2430] space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400 block">Warna Latar</span>
                      <input type="color" value={clip.backgroundColor} onChange={(e) => onUpdateClip(clip.id, { backgroundColor: e.target.value })} className="studio-color w-full h-6" />
                    </label>
                    <label className="space-y-1">
                      <span className="text-[10px] text-slate-400 block">Warna Garis</span>
                      <input type="color" value={clip.strokeColor} onChange={(e) => onUpdateClip(clip.id, { strokeColor: e.target.value })} className="studio-color w-full h-6" />
                    </label>
                  </div>
                  <MiniSlider label="Opasitas Latar" value={clip.backgroundOpacity * 100} min={0} max={100} unit="%" onChange={(v) => onUpdateClip(clip.id, { backgroundOpacity: v / 100 })} />
                  <MiniSlider label="Tebal Outline" value={clip.strokeWidth} min={0} max={12} unit="px" onChange={(v) => onUpdateClip(clip.id, { strokeWidth: v })} />
                  <Toggle label="Bayangan Teks" checked={clip.shadow} onChange={(shadow) => onUpdateClip(clip.id, { shadow })} />
                </div>

                {/* Footer actions */}
                <div className="pt-2 border-t border-[#1E2430] space-y-2">
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={handleSaveCustomPreset}
                      className="flex-1 py-1.5 rounded-md bg-teal-500 hover:bg-teal-400 text-[#071316] text-[11px] font-semibold transition-colors cursor-pointer"
                    >
                      {presetSavedNotice ? 'Tersimpan!' : 'Simpan Preset'}
                    </button>
                    <button
                      type="button"
                      onClick={handleResetBasic}
                      className="px-3 py-1.5 rounded-md border border-[#2C3344] hover:bg-[#1E2432] text-slate-300 text-[11px] flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      Reset
                    </button>
                  </div>
                  <button
                    type="button"
                    onClick={() => onApplyTextStyleToAll(clip)}
                    className="w-full py-1.5 px-3 rounded-md border border-[#2A3140] hover:bg-[#1A1E28] text-[11px] font-medium text-teal-400 transition-colors cursor-pointer"
                  >
                    Terapkan Gaya ke Semua Caption
                  </button>
                </div>
              </div>
            )}

            {/* -------- Sub: BUBBLE -------- */}
            {subTab === 'bubble' && (
              <div className="space-y-3">
                <div className="flex gap-1 overflow-x-auto pb-1">
                  {TEXT_BUBBLE_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setBubbleCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                        bubbleCategory === cat
                          ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                          : 'bg-[#171B24] border-[#252D3D] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {filteredBubbles.map((b) => {
                    const active = (clip.bubbleId ?? 'none') === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() =>
                          onUpdateClip(clip.id, {
                            bubbleId: b.id,
                            ...(b.defaultTextColor && b.id !== 'none' ? { color: b.defaultTextColor } : {}),
                          })
                        }
                        className={`rounded-md border p-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                          active
                            ? 'border-teal-400 bg-teal-500/15 ring-1 ring-teal-400'
                            : 'border-[#262D3B] bg-[#181C26] hover:border-[#3A455C]'
                        }`}
                      >
                        <div className="w-full h-11 flex items-center justify-center">
                          {b.id === 'none' ? (
                            <Ban className="w-5 h-5 text-slate-500" />
                          ) : (
                            <div
                              className="w-full h-8 flex items-center justify-center px-1 text-[9px] font-bold truncate"
                              style={{
                                background: b.previewBg,
                                color: b.previewColor,
                                border: b.previewBorder,
                                borderRadius: b.previewRadius || '6px',
                              }}
                            >
                              {b.label.split(' ')[0]}
                            </div>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-400 truncate w-full text-center">{b.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* -------- Sub: EFFECTS ("ART" Text Effects) -------- */}
            {subTab === 'effects' && (
              <div className="space-y-3">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={effectSearch}
                    onChange={(e) => setEffectSearch(e.target.value)}
                    placeholder="Cari efek teks..."
                    className="w-full bg-[#171B24] border border-[#252D3D] rounded-md pl-8 pr-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-teal-500"
                  />
                </div>

                <div className="flex gap-1 overflow-x-auto pb-1">
                  {TEXT_EFFECT_CATEGORIES.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setEffectCategory(cat)}
                      className={`px-2.5 py-1 rounded-full text-[10px] font-medium whitespace-nowrap shrink-0 border transition-colors cursor-pointer ${
                        effectCategory === cat
                          ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                          : 'bg-[#171B24] border-[#252D3D] text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-2">
                  {filteredEffects.map((ef) => {
                    const active = (clip.textEffectId ?? 'none') === ef.id;
                    const grad = ef.fillGrad ? `linear-gradient(180deg, ${ef.fillGrad[0]}, ${ef.fillGrad[1]})` : undefined;
                    return (
                      <button
                        key={ef.id}
                        type="button"
                        onClick={() => onUpdateClip(clip.id, { textEffectId: ef.id })}
                        className={`rounded-md border p-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                          active
                            ? 'border-teal-400 bg-teal-500/15 ring-1 ring-teal-400'
                            : 'border-[#262D3B] bg-[#181C26] hover:border-[#3A455C]'
                        }`}
                      >
                        <div className="w-full h-11 rounded bg-[#10131A] flex items-center justify-center overflow-hidden">
                          {ef.id === 'none' ? (
                            <Ban className="w-5 h-5 text-slate-500" />
                          ) : (
                            <span
                              className="text-base font-black tracking-tight px-1 rounded"
                              style={{
                                color: grad ? 'transparent' : ef.fill || '#FFFFFF',
                                backgroundImage: grad,
                                WebkitBackgroundClip: grad ? 'text' : undefined,
                                backgroundColor: ef.plateBg || undefined,
                                textShadow: ef.chromaticSplit
                                  ? '-2px 0 0 #EF4444, 2px 0 0 #22C55E'
                                  : ef.glowColor
                                  ? `0 0 8px ${ef.glowColor}, 0 0 14px ${ef.glowColor}`
                                  : ef.shadowColor
                                  ? `${ef.shadowOffsetX ?? 2}px ${ef.shadowOffsetY ?? 2}px 0 ${ef.shadowColor}`
                                  : ef.stroke
                                  ? `0 0 2px ${ef.stroke}`
                                  : undefined,
                              }}
                            >
                              ART
                            </span>
                          )}
                        </div>
                        <span className="text-[9px] text-slate-400 truncate w-full text-center">{ef.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </>
        )}

        {/* ==================== TAB: ANIMASI (In / Out / Loop) ==================== */}
        {mainTab === 'animation' && (
          <div className="space-y-3">
            <div className="grid grid-cols-3 rounded-md bg-[#171B24] p-0.5 border border-[#232938]">
              {([
                { id: 'in', label: 'In' },
                { id: 'out', label: 'Out' },
                { id: 'loop', label: 'Loop' },
              ] as { id: TextAnimTab; label: string }[]).map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => {
                    setAnimTab(t.id);
                    setAnimSearch('');
                  }}
                  className={`py-1.5 rounded text-[11px] font-medium transition-colors cursor-pointer ${
                    animTab === t.id ? 'bg-[#2C3344] text-white' : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={animSearch}
                onChange={(e) => setAnimSearch(e.target.value)}
                placeholder={`Cari animasi ${animTab}...`}
                className="w-full bg-[#171B24] border border-[#252D3D] rounded-md pl-8 pr-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-teal-500"
              />
            </div>

            {animTab === 'in' && clip.animation !== 'none' && (
              <MiniSlider
                label="Durasi Masuk"
                value={clip.animationDuration ?? 0.45}
                min={0.15}
                max={1.5}
                step={0.05}
                unit="s"
                onChange={(v) => onUpdateClip(clip.id, { animationDuration: v })}
              />
            )}

            {animTab === 'out' && (clip.animationOut ?? 'none') !== 'none' && (
              <MiniSlider
                label="Durasi Keluar"
                value={clip.animationOutDuration ?? 0.4}
                min={0.15}
                max={1.5}
                step={0.05}
                unit="s"
                onChange={(v) => onUpdateClip(clip.id, { animationOutDuration: v })}
              />
            )}

            <div className="grid grid-cols-3 gap-1.5">
              {activeAnimCatalog.map((item) => {
                const activeId =
                  animTab === 'in'
                    ? clip.animation
                    : animTab === 'out'
                    ? clip.animationOut ?? 'none'
                    : clip.animationLoop ?? 'none';
                const active = activeId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      if (animTab === 'in') onUpdateClip(clip.id, { animation: item.id });
                      else if (animTab === 'out') onUpdateClip(clip.id, { animationOut: item.id });
                      else onUpdateClip(clip.id, { animationLoop: item.id });
                    }}
                    className={`rounded-md border p-1.5 flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                      active
                        ? 'border-teal-400 bg-teal-500/15 ring-1 ring-teal-400'
                        : 'border-[#262D3B] bg-[#181C26] hover:border-[#3A455C]'
                    }`}
                  >
                    <div className="w-full h-10 rounded bg-[#10131A] flex items-center justify-center">
                      {item.id === 'none' ? (
                        <Ban className="w-4 h-4 text-slate-500" />
                      ) : (
                        <span
                          className={`text-[10px] font-bold tracking-tight ${
                            animTab === 'in'
                              ? 'text-cyan-300'
                              : animTab === 'out'
                              ? 'text-amber-300'
                              : 'text-violet-300'
                          }`}
                        >
                          ABC123
                        </span>
                      )}
                    </div>
                    <span className="text-[9px] text-slate-300 truncate w-full text-center">{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* ==================== TAB: TRACKING ==================== */}
        {mainTab === 'tracking' && (() => {
          const tr = clip.tracking ?? {
            enabled: false,
            direction: 'both' as const,
            followScale: true,
            followDistance: true,
          };
          return (
            <div className="space-y-3.5">
              <Toggle
                label="Motion Tracking Lokal"
                sublabel="Efek gerak halus mengikuti jalur"
                checked={tr.enabled}
                onChange={(enabled) => onUpdateClip(clip.id, { tracking: { ...tr, enabled } })}
              />

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => onUpdateClip(clip.id, { tracking: { ...tr, enabled: false } })}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-1.5 cursor-pointer ${
                    !tr.enabled ? 'border-teal-400 bg-teal-500/15 text-teal-300' : 'border-[#262D3B] bg-[#181C26] text-slate-400'
                  }`}
                >
                  <Ban className="w-5 h-5" />
                  <span className="text-[11px]">None</span>
                </button>
                <button
                  type="button"
                  onClick={() => onUpdateClip(clip.id, { tracking: { ...tr, enabled: true } })}
                  className={`p-3 rounded-lg border flex flex-col items-center gap-1.5 cursor-pointer ${
                    tr.enabled ? 'border-teal-400 bg-teal-500/15 text-teal-300' : 'border-[#262D3B] bg-[#181C26] text-slate-400'
                  }`}
                >
                  <Scan className="w-5 h-5" />
                  <span className="text-[11px]">Motion tracking</span>
                </button>
              </div>

              <div className="space-y-1.5">
                <span className="text-[11px] text-slate-400 block">Direction</span>
                <select
                  value={tr.direction}
                  onChange={(e) =>
                    onUpdateClip(clip.id, {
                      tracking: { ...tr, direction: e.target.value as 'both' | 'horizontal' | 'vertical' },
                    })
                  }
                  className="w-full bg-[#1B202C] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none focus:border-teal-500"
                >
                  <option value="both">Both (X &amp; Y)</option>
                  <option value="horizontal">Horizontal saja</option>
                  <option value="vertical">Vertical saja</option>
                </select>
              </div>

              <Toggle
                label="Scale"
                sublabel="Ikuti skala objek secara halus"
                checked={tr.followScale}
                onChange={(followScale) => onUpdateClip(clip.id, { tracking: { ...tr, followScale } })}
              />
              <Toggle
                label="Distance"
                sublabel="Ikuti jarak vertikal"
                checked={tr.followDistance}
                onChange={(followDistance) => onUpdateClip(clip.id, { tracking: { ...tr, followDistance } })}
              />

              <button
                type="button"
                onClick={() => onUpdateClip(clip.id, { tracking: { ...tr, enabled: !tr.enabled } })}
                className={`w-full py-2 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                  tr.enabled
                    ? 'bg-rose-500/20 border border-rose-500/50 text-rose-300 hover:bg-rose-500/30'
                    : 'bg-teal-500 hover:bg-teal-400 text-[#071316]'
                }`}
              >
                {tr.enabled ? 'Hentikan Tracking' : 'Start Tracking'}
              </button>
            </div>
          );
        })()}

        {/* ==================== TAB: TTS (100% Browser Web Speech API) ==================== */}
        {mainTab === 'tts' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={ttsSearch}
                onChange={(e) => setTtsSearch(e.target.value)}
                placeholder="Cari suara browser..."
                className="w-full bg-[#171B24] border border-[#252D3D] rounded-md pl-8 pr-2.5 py-1.5 text-[11px] text-slate-200 placeholder:text-slate-500 outline-none focus:border-teal-500"
              />
            </div>

            <div className="flex gap-1 overflow-x-auto pb-1">
              {(['Semua', 'Indonesia', 'Inggris', 'Jepang', 'Lainnya'] as const).map((lf) => (
                <button
                  key={lf}
                  type="button"
                  onClick={() => setTtsLangFilter(lf)}
                  className={`px-2.5 py-1 rounded-full text-[10px] font-medium whitespace-nowrap shrink-0 border cursor-pointer ${
                    ttsLangFilter === lf
                      ? 'bg-teal-500/20 border-teal-400 text-teal-300'
                      : 'bg-[#171B24] border-[#252D3D] text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {lf}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              <MiniSlider
                label="Kecepatan Bicara"
                value={clip.ttsRate ?? 1}
                min={0.5}
                max={2}
                step={0.1}
                unit="x"
                onChange={(v) => onUpdateClip(clip.id, { ttsRate: v })}
              />
              <MiniSlider
                label="Nada (Pitch)"
                value={clip.ttsPitch ?? 1}
                min={0.5}
                max={2}
                step={0.1}
                unit="x"
                onChange={(v) => onUpdateClip(clip.id, { ttsPitch: v })}
              />
            </div>

            <div className="max-h-56 overflow-y-auto space-y-1.5 pr-1">
              {filteredVoices.length === 0 ? (
                <div className="rounded-md bg-[#171B24] border border-[#252D3D] p-3 text-center text-[11px] text-slate-400">
                  Tidak ada suara tersedia untuk filter ini di browser Anda.
                </div>
              ) : (
                filteredVoices.slice(0, 30).map((v) => {
                  const active = clip.ttsVoiceURI === v.voiceURI;
                  return (
                    <button
                      key={v.voiceURI}
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { ttsVoiceURI: v.voiceURI })}
                      className={`w-full px-2.5 py-2 rounded-md border flex items-center justify-between gap-2 text-left cursor-pointer transition-colors ${
                        active
                          ? 'border-teal-400 bg-teal-500/15 text-teal-200'
                          : 'border-[#252D3D] bg-[#171B24] text-slate-300 hover:border-[#3A455C]'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-[11px] font-medium truncate">{v.name}</p>
                        <p className="text-[9px] text-slate-500">{v.lang}</p>
                      </div>
                      <Volume2 className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </button>
                  );
                })
              )}
            </div>

            <button
              type="button"
              onClick={handleSpeakPreview}
              className={`w-full py-2 rounded-md text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                isSpeaking
                  ? 'bg-rose-500/20 border border-rose-500/60 text-rose-300'
                  : 'bg-teal-500 hover:bg-teal-400 text-[#071316]'
              }`}
            >
              {isSpeaking ? <Square className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              {isSpeaking ? 'Hentikan Suara' : 'Bacakan Teks Sekarang'}
            </button>

            <p className="text-[10px] text-slate-500 leading-relaxed">
              Menggunakan mesin suara bawaan browser (100% gratis, lokal, tanpa API key).
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
