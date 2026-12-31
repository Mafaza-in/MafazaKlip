import { useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Copy,
  FlipHorizontal2,
  FlipVertical2,
  Pipette,
  RotateCcw,
  Search,
  Trash2,
} from 'lucide-react';
import {
  BLEND_MODES,
  CLIP_ANIM_CATEGORIES_COMBO,
  CLIP_ANIM_CATEGORIES_IN_OUT,
  CLIP_ANIMATION_CATALOG,
  ClipAnimCategory,
  ClipAnimTab,
  COLOR_WHEEL_PRESETS,
  SPEED_CURVE_PRESETS,
  VOICE_CHANGER_PRESETS,
} from '../constants/clipAnimations';
import {
  ASPECT_RATIOS,
  CHROMA_KEY_PRESETS,
  DEFAULT_ADJUSTMENTS,
  FILTER_PRESETS,
  STICKER_ANIMATIONS,
} from '../constants/presets';
import { TextInspectorPanel } from './TextInspectorPanel';
import {
  AspectRatioId,
  AudioClip,
  BlendModeId,
  Clip,
  FilterPresetId,
  MaskShapeId,
  ProjectSettings,
  SpeedCurveId,
  StickerAnimationId,
  StickerClip,
  TextClip,
  VideoClip,
  VoiceChangerId,
} from '../types/editor';

type InspectorMainTab = 'video' | 'audio' | 'speed' | 'animation' | 'adjust';
type VideoSubTab = 'basic' | 'removebg' | 'mask' | 'retouch';
type AudioSubTab = 'basic' | 'voice';
type SpeedSubTab = 'standard' | 'curve' | 'velocity';
type AdjustSubTab = 'basic' | 'hsl' | 'curves' | 'wheel' | 'mask';

const MASK_SHAPES: { id: MaskShapeId; label: string }[] = [
  { id: 'none', label: 'Tidak Ada' },
  { id: 'circle', label: 'Lingkaran' },
  { id: 'rect', label: 'Kotak' },
  { id: 'linear', label: 'Garis' },
  { id: 'mirror', label: 'Cermin' },
  { id: 'heart', label: 'Hati' },
  { id: 'star', label: 'Bintang' },
];

interface InspectorPanelProps {
  selectedClip: Clip | null;
  settings: ProjectSettings;
  eyedropperActive: boolean;
  onToggleEyedropper: () => void;
  onUpdateClip: (id: string, patch: Partial<Clip>) => void;
  onDuplicateClip: (id: string) => void;
  onDeleteClip: (id: string) => void;
  onApplyTextStyleToAll: (source: TextClip) => void;
  onApplyColorToAll?: (source: VideoClip) => void;
  onUpdateSettings: (patch: Partial<ProjectSettings>) => void;
  onLoadDemo: () => void;
  onClearProject: () => void;
}

function SliderRow({
  label,
  value,
  min,
  max,
  step = 1,
  unit = '',
  trackStyle,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  unit?: string;
  trackStyle?: string;
  onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1">
      <div className="flex items-center justify-between text-[11px]">
        <span className="text-slate-400">{label}</span>
        <span className="font-mono-tabular text-slate-200 bg-[#1A1E28] border border-[#252D3D] rounded px-1.5 py-0.5 text-[10px]">
          {Number.isInteger(step) ? Math.round(value) : value.toFixed(2).replace(/\.00$/, '')}
          {unit}
        </span>
      </div>
      <div className="relative flex items-center h-4">
        {trackStyle && (
          <div
            className="absolute inset-x-0 h-[3px] rounded-full pointer-events-none"
            style={{ background: trackStyle }}
          />
        )}
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className={`studio-slider relative z-10 ${trackStyle ? '!bg-transparent' : ''}`}
        />
      </div>
    </div>
  );
}

function ToggleRow({
  label,
  checked,
  desc,
  onChange,
}: {
  label: string;
  checked: boolean;
  desc?: string;
  onChange: (next: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-2 py-0.5">
      <div className="min-w-0">
        <span className="text-[11px] text-slate-200 block truncate">{label}</span>
        {desc && <span className="text-[10px] text-slate-500 block leading-tight">{desc}</span>}
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-4 w-8 shrink-0 items-center rounded-full transition-colors cursor-pointer ${
          checked ? 'bg-teal-500' : 'bg-[#2A3140]'
        }`}
      >
        <span
          className={`inline-block h-3 w-3 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-[18px]' : 'translate-x-0.5'
          }`}
        />
      </button>
    </div>
  );
}

function dbLabelFromVolume(vol: number): string {
  if (vol <= 0.005) return '-∞ dB';
  const db = 20 * Math.log10(vol);
  return `${db > 0 ? '+' : ''}${db.toFixed(1)}dB`;
}

export function InspectorPanel({
  selectedClip,
  settings,
  eyedropperActive,
  onToggleEyedropper,
  onUpdateClip,
  onDuplicateClip,
  onDeleteClip,
  onApplyTextStyleToAll,
  onApplyColorToAll,
  onUpdateSettings,
  onLoadDemo,
  onClearProject,
}: InspectorPanelProps) {
  const [videoTab, setVideoTab] = useState<InspectorMainTab>('video');
  const [videoSub, setVideoSub] = useState<VideoSubTab>('basic');
  const [audioSub, setAudioSub] = useState<AudioSubTab>('basic');
  const [speedSub, setSpeedSub] = useState<SpeedSubTab>('standard');
  const [adjustSub, setAdjustSub] = useState<AdjustSubTab>('basic');
  const [animTab, setAnimTab] = useState<ClipAnimTab>('in');
  const [animCategory, setAnimCategory] = useState<ClipAnimCategory>('Trending');
  const [animQuery, setAnimQuery] = useState('');
  const [audioClipTab, setAudioClipTab] = useState<'basic' | 'voice' | 'speed'>('basic');

  const renderMaskControls = (clip: VideoClip) => {
    const mask = clip.mask ?? { shape: 'none' as MaskShapeId, size: 75, feather: 10, rotation: 0, invert: false };
    return (
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-[11px] font-semibold text-slate-300">Bentuk Masker</h3>
          <button
            type="button"
            onClick={() => onUpdateClip(clip.id, { mask: { shape: 'none', size: 75, feather: 10, rotation: 0, invert: false } })}
            title="Reset masker"
            className="text-slate-500 hover:text-slate-200 cursor-pointer"
          >
            <RotateCcw className="w-3 h-3" />
          </button>
        </div>
        <div className="grid grid-cols-3 gap-1.5">
          {MASK_SHAPES.map((ms) => {
            const active = mask.shape === ms.id;
            return (
              <button
                key={ms.id}
                type="button"
                onClick={() => onUpdateClip(clip.id, { mask: { ...mask, shape: ms.id } })}
                className={`py-2 px-1.5 rounded-md border text-[10px] font-medium transition-colors cursor-pointer truncate ${
                  active
                    ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                    : 'bg-[#171B24] border-[#252D3D] text-slate-300 hover:border-[#39455D]'
                }`}
              >
                {ms.label}
              </button>
            );
          })}
        </div>
        {mask.shape !== 'none' && (
          <div className="space-y-2.5 pt-1">
            <SliderRow
              label="Ukuran Masker"
              value={mask.size}
              min={15}
              max={120}
              unit="%"
              onChange={(v) => onUpdateClip(clip.id, { mask: { ...mask, size: v } })}
            />
            <SliderRow
              label="Rotasi Masker"
              value={mask.rotation}
              min={-180}
              max={180}
              unit="°"
              onChange={(v) => onUpdateClip(clip.id, { mask: { ...mask, rotation: v } })}
            />
            <ToggleRow
              label="Balik Masker (Invert)"
              checked={mask.invert}
              onChange={(invert) => onUpdateClip(clip.id, { mask: { ...mask, invert } })}
            />
          </div>
        )}
      </div>
    );
  };

  const renderChromaKeyControls = (clip: VideoClip) => (
    <div className="space-y-3">
      <div className="flex items-center justify-between gap-2">
        <ToggleRow
          label="Green Screen (Chroma Key)"
          checked={clip.chromaKey.enabled}
          onChange={(enabled) => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, enabled } })}
        />
        <button
          type="button"
          onClick={() =>
            onUpdateClip(clip.id, {
              chromaKey: { enabled: false, color: '#00FF00', tolerance: 65, softness: 25, spillSuppression: 35 },
            })
          }
          className="text-slate-500 hover:text-slate-200 cursor-pointer shrink-0"
          title="Reset green screen"
        >
          <RotateCcw className="w-3 h-3" />
        </button>
      </div>

      {clip.chromaKey.enabled && (
        <div className="space-y-3">
          <div className="space-y-1.5">
            <span className="text-[10px] text-slate-400 block">Preset Warna Screen</span>
            <div className="grid grid-cols-6 gap-1.5">
              {CHROMA_KEY_PRESETS.map((preset) => {
                const isSelected = clip.chromaKey.color.toLowerCase() === preset.color.toLowerCase();
                return (
                  <button
                    key={preset.id}
                    type="button"
                    title={preset.label}
                    onClick={() => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, color: preset.color } })}
                    className={`h-6 rounded border transition-transform cursor-pointer ${
                      isSelected ? 'border-teal-400 ring-1 ring-teal-400 scale-105' : 'border-white/20 hover:border-white/50'
                    }`}
                    style={{ backgroundColor: preset.color }}
                  />
                );
              })}
            </div>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="color"
              aria-label="Pilih warna screen kustom"
              value={clip.chromaKey.color}
              onChange={(e) => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, color: e.target.value.toUpperCase() } })}
              className="studio-color w-9 h-7 shrink-0"
            />
            <span className="font-mono-tabular text-[11px] text-slate-300 flex-1 truncate">
              {clip.chromaKey.color.toUpperCase()}
            </span>
            <button
              type="button"
              onClick={onToggleEyedropper}
              title="Ambil warna langsung dari preview video"
              className={`flex items-center gap-1 px-2.5 py-1.5 rounded-md border text-[11px] font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                eyedropperActive
                  ? 'bg-teal-500 border-teal-400 text-[#0B0D11]'
                  : 'bg-[#171B24] border-[#2A3140] text-slate-200 hover:border-teal-500/70'
              }`}
            >
              <Pipette className="w-3 h-3" />
              <span>{eyedropperActive ? 'Aktif' : 'Pipet'}</span>
            </button>
          </div>

          <SliderRow
            label="Toleransi"
            value={clip.chromaKey.tolerance}
            min={10}
            max={150}
            onChange={(v) => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, tolerance: v } })}
          />
          <SliderRow
            label="Kehalusan Tepi"
            value={clip.chromaKey.softness}
            min={1}
            max={100}
            onChange={(v) => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, softness: v } })}
          />
          <SliderRow
            label="Redam Pantulan (Spill)"
            value={clip.chromaKey.spillSuppression ?? 0}
            min={0}
            max={100}
            unit="%"
            onChange={(v) => onUpdateClip(clip.id, { chromaKey: { ...clip.chromaKey, spillSuppression: v } })}
          />

          <div className="pt-1 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-400">Latar Kanvas</span>
            <div className="flex items-center gap-1.5">
              {['#000000', '#FFFFFF', '#0F172A', '#0D9488'].map((bg) => (
                <button
                  key={bg}
                  type="button"
                  title={`Ganti latar kanvas ke ${bg}`}
                  onClick={() => onUpdateSettings({ backgroundColor: bg })}
                  className={`w-5 h-5 rounded border cursor-pointer ${
                    settings.backgroundColor.toLowerCase() === bg.toLowerCase() ? 'border-teal-400 ring-1 ring-teal-400' : 'border-white/25'
                  }`}
                  style={{ backgroundColor: bg }}
                />
              ))}
              <input
                type="color"
                aria-label="Warna latar pengganti kustom"
                value={settings.backgroundColor}
                onChange={(e) => onUpdateSettings({ backgroundColor: e.target.value })}
                className="studio-color w-6 h-5"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <aside className="flex w-full h-full min-w-0 flex-col border-l border-[#222733] bg-[#12151C] min-h-0 select-none">
      {/* Header */}
      <div className="px-3.5 py-2.5 border-b border-[#1E2430] flex items-center justify-between shrink-0">
        <h2 className="text-xs font-semibold text-slate-100 truncate">
          {selectedClip ? selectedClip.name : 'Pengaturan Proyek'}
        </h2>
        {selectedClip && (
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={() => onDuplicateClip(selectedClip.id)}
              title="Duplikat klip"
              className="p-1 rounded text-slate-400 hover:text-slate-100 hover:bg-[#1E2430] cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onDeleteClip(selectedClip.id)}
              title="Hapus klip"
              className="p-1 rounded text-slate-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Main Category Tabs for VIDEO clips (matching screenshots 1-7) */}
      {selectedClip?.track === 'video' && (
        <div className="flex border-b border-[#1E2430] bg-[#0F1218] shrink-0">
          {([
            { id: 'video', label: 'Video' },
            { id: 'audio', label: 'Audio' },
            { id: 'speed', label: 'Speed' },
            { id: 'animation', label: 'Animasi' },
            { id: 'adjust', label: 'Adjust' },
          ] as const).map((t) => {
            const active = videoTab === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setVideoTab(t.id)}
                className={`flex-1 py-2 text-[11px] font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                  active
                    ? 'text-teal-400 border-teal-400 bg-[#12151C]'
                    : 'text-slate-400 border-transparent hover:text-slate-200'
                }`}
              >
                {t.label}
              </button>
            );
          })}
        </div>
      )}

      {/* Main Tabs for AUDIO clips */}
      {selectedClip?.track === 'audio' && (
        <div className="flex border-b border-[#1E2430] bg-[#0F1218] shrink-0">
          {([
            { id: 'basic', label: 'Basic' },
            { id: 'voice', label: 'Voice Changer' },
            { id: 'speed', label: 'Speed' },
          ] as const).map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setAudioClipTab(t.id)}
              className={`flex-1 py-2 text-[11px] font-medium whitespace-nowrap border-b-2 cursor-pointer ${
                audioClipTab === t.id
                  ? 'text-teal-400 border-teal-400 bg-[#12151C]'
                  : 'text-slate-400 border-transparent hover:text-slate-200'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      {/* Scrollable Inspector Body */}
      <div className="flex-1 min-h-0 overflow-y-auto p-3.5 space-y-4">
        {/* NO CLIP SELECTED: PROJECT SETTINGS */}
        {!selectedClip && (
          <>
            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold text-slate-300">Rasio Kanvas</h3>
              <div className="grid grid-cols-3 gap-1.5">
                {ASPECT_RATIOS.map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() =>
                      onUpdateSettings({ aspectRatio: r.id as AspectRatioId, width: r.width, height: r.height })
                    }
                    className={`py-1.5 px-2 rounded-md border text-[11px] font-medium transition-colors cursor-pointer ${
                      settings.aspectRatio === r.id
                        ? 'bg-teal-500/15 border-teal-500 text-teal-300'
                        : 'bg-[#171B24] border-[#252D3D] text-slate-300 hover:border-[#39455D]'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5">
              <h3 className="text-[11px] font-semibold text-slate-300">Latar Belakang & FPS</h3>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">Warna Latar</span>
                <input
                  type="color"
                  value={settings.backgroundColor}
                  onChange={(e) => onUpdateSettings({ backgroundColor: e.target.value })}
                  className="studio-color w-8 h-6"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-400">FPS Proyek</span>
                <select
                  value={settings.fps}
                  onChange={(e) => onUpdateSettings({ fps: Number(e.target.value) as 24 | 30 | 60 })}
                  className="bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded px-2 py-1 outline-none"
                >
                  <option value={24}>24 fps</option>
                  <option value={30}>30 fps</option>
                  <option value={60}>60 fps</option>
                </select>
              </div>
            </div>

            <div className="pt-3 border-t border-[#1E2430] space-y-2">
              <h3 className="text-[11px] font-semibold text-slate-300">Proyek Lokal</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">
                Klik klip di timeline untuk membuka pengaturan Video, Audio, Speed, Animasi, dan Adjust.
              </p>
              <button
                type="button"
                onClick={onLoadDemo}
                className="w-full py-2 px-3 rounded-md bg-[#1A1F2B] hover:bg-[#222938] border border-[#2A3244] text-xs font-medium text-slate-200 transition-colors cursor-pointer"
              >
                Muat Ulang Proyek Contoh
              </button>
              <button
                type="button"
                onClick={onClearProject}
                className="w-full py-2 px-3 rounded-md border border-[#2A3244] hover:bg-rose-500/10 hover:border-rose-500/40 text-xs text-slate-400 hover:text-rose-300 transition-colors cursor-pointer"
              >
                Kosongkan Timeline
              </button>
            </div>
          </>
        )}

        {/* ==================== VIDEO CLIP INSPECTOR ==================== */}
        {selectedClip?.track === 'video' && (() => {
          const clip = selectedClip as VideoClip;
          const adj = clip.adjustments;
          const retouch = clip.retouch ?? { smooth: 0, brighten: 0, warmth: 0, clarity: 0 };
          const uniform = clip.uniformScale !== false;
          const blendEnabled = clip.blendEnabled !== false;

          // --- TAB 1: VIDEO ---
          if (videoTab === 'video') {
            return (
              <>
                <div className="grid grid-cols-4 gap-1 p-0.5 rounded-lg bg-[#0E1117] border border-[#1E2430]">
                  {([
                    { id: 'basic', label: 'Basic' },
                    { id: 'removebg', label: 'Hapus BG' },
                    { id: 'mask', label: 'Masker' },
                    { id: 'retouch', label: 'Retouch' },
                  ] as const).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setVideoSub(sub.id)}
                      className={`py-1.5 rounded-md text-[10px] font-medium whitespace-nowrap cursor-pointer transition-colors ${
                        videoSub === sub.id ? 'bg-[#222938] text-slate-100' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {videoSub === 'basic' && (
                  <>
                    <div className="space-y-2.5">
                      <div className="flex items-center justify-between">
                        <h3 className="text-[11px] font-semibold text-slate-200">Transform</h3>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateClip(clip.id, {
                              scale: 1,
                              uniformScale: true,
                              scaleX: 1,
                              scaleY: 1,
                              x: 0,
                              y: 0,
                              rotation: 0,
                              flipH: false,
                              flipV: false,
                            })
                          }
                          title="Reset transformasi"
                          className="text-slate-500 hover:text-slate-200 cursor-pointer"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>

                      {uniform ? (
                        <SliderRow
                          label="Scale"
                          value={clip.scale * 100}
                          min={20}
                          max={250}
                          unit="%"
                          onChange={(v) => onUpdateClip(clip.id, { scale: v / 100, scaleX: v / 100, scaleY: v / 100 })}
                        />
                      ) : (
                        <div className="space-y-2">
                          <SliderRow
                            label="Scale X"
                            value={(clip.scaleX ?? clip.scale) * 100}
                            min={20}
                            max={250}
                            unit="%"
                            onChange={(v) => onUpdateClip(clip.id, { scaleX: v / 100 })}
                          />
                          <SliderRow
                            label="Scale Y"
                            value={(clip.scaleY ?? clip.scale) * 100}
                            min={20}
                            max={250}
                            unit="%"
                            onChange={(v) => onUpdateClip(clip.id, { scaleY: v / 100 })}
                          />
                        </div>
                      )}

                      <ToggleRow
                        label="Uniform scale"
                        checked={uniform}
                        onChange={(next) =>
                          onUpdateClip(clip.id, {
                            uniformScale: next,
                            scaleX: clip.scale,
                            scaleY: clip.scale,
                          })
                        }
                      />

                      <div className="grid grid-cols-2 gap-2">
                        <label className="flex items-center gap-1.5 bg-[#171B24] border border-[#252D3D] rounded-md px-2 py-1">
                          <span className="text-[10px] text-slate-400">X</span>
                          <input
                            type="number"
                            value={Math.round(clip.x)}
                            onChange={(e) => onUpdateClip(clip.id, { x: Number(e.target.value) })}
                            className="w-full bg-transparent text-xs font-mono-tabular text-slate-100 outline-none text-right"
                          />
                        </label>
                        <label className="flex items-center gap-1.5 bg-[#171B24] border border-[#252D3D] rounded-md px-2 py-1">
                          <span className="text-[10px] text-slate-400">Y</span>
                          <input
                            type="number"
                            value={Math.round(clip.y)}
                            onChange={(e) => onUpdateClip(clip.id, { y: Number(e.target.value) })}
                            className="w-full bg-transparent text-xs font-mono-tabular text-slate-100 outline-none text-right"
                          />
                        </label>
                      </div>

                      <SliderRow
                        label="Rotate"
                        value={clip.rotation}
                        min={-180}
                        max={180}
                        unit="°"
                        onChange={(v) => onUpdateClip(clip.id, { rotation: v })}
                      />

                      {/* Align & Flip Toolbar (matching screenshot 1) */}
                      <div className="flex items-center justify-between gap-0.5 p-1 rounded-md bg-[#171B24] border border-[#252D3D]">
                        {[
                          { icon: AlignStartVertical, title: 'Rata Kiri', onClick: () => onUpdateClip(clip.id, { x: -20 }) },
                          { icon: AlignCenterVertical, title: 'Tengah Horizontal', onClick: () => onUpdateClip(clip.id, { x: 0 }) },
                          { icon: AlignEndVertical, title: 'Rata Kanan', onClick: () => onUpdateClip(clip.id, { x: 20 }) },
                          { icon: AlignStartHorizontal, title: 'Rata Atas', onClick: () => onUpdateClip(clip.id, { y: -20 }) },
                          { icon: AlignCenterHorizontal, title: 'Tengah Vertikal', onClick: () => onUpdateClip(clip.id, { y: 0 }) },
                          { icon: AlignEndHorizontal, title: 'Rata Bawah', onClick: () => onUpdateClip(clip.id, { y: 20 }) },
                        ].map((btn, i) => {
                          const Icon = btn.icon;
                          return (
                            <button
                              key={i}
                              type="button"
                              title={btn.title}
                              onClick={btn.onClick}
                              className="p-1.5 rounded text-slate-300 hover:bg-[#252D3D] hover:text-white cursor-pointer"
                            >
                              <Icon className="w-3.5 h-3.5" />
                            </button>
                          );
                        })}
                        <div className="w-px h-4 bg-[#2E3646] mx-0.5" />
                        <button
                          type="button"
                          title="Balik Horizontal"
                          onClick={() => onUpdateClip(clip.id, { flipH: !clip.flipH })}
                          className={`p-1.5 rounded cursor-pointer ${
                            clip.flipH ? 'bg-teal-500/25 text-teal-300' : 'text-slate-300 hover:bg-[#252D3D]'
                          }`}
                        >
                          <FlipHorizontal2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          title="Balik Vertikal"
                          onClick={() => onUpdateClip(clip.id, { flipV: !clip.flipV })}
                          className={`p-1.5 rounded cursor-pointer ${
                            clip.flipV ? 'bg-teal-500/25 text-teal-300' : 'text-slate-300 hover:bg-[#252D3D]'
                          }`}
                        >
                          <FlipVertical2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Blend section */}
                    <div className="pt-3 border-t border-[#1E2430] space-y-2.5">
                      <div className="flex items-center justify-between">
                        <ToggleRow
                          label="Blend"
                          checked={blendEnabled}
                          onChange={(next) => onUpdateClip(clip.id, { blendEnabled: next })}
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateClip(clip.id, { blendEnabled: true, blendMode: 'source-over', opacity: 1 })}
                          className="text-slate-500 hover:text-slate-200 cursor-pointer"
                          title="Reset blend"
                        >
                          <RotateCcw className="w-3 h-3" />
                        </button>
                      </div>
                      {blendEnabled && (
                        <>
                          <select
                            aria-label="Mode Blend"
                            value={clip.blendMode ?? 'source-over'}
                            onChange={(e) => onUpdateClip(clip.id, { blendMode: e.target.value as BlendModeId })}
                            className="w-full bg-[#171B24] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none focus:border-teal-500"
                          >
                            {BLEND_MODES.map((bm) => (
                              <option key={bm.id} value={bm.id}>{bm.label}</option>
                            ))}
                          </select>
                          <SliderRow
                            label="Opacity"
                            value={clip.opacity * 100}
                            min={0}
                            max={100}
                            unit="%"
                            onChange={(v) => onUpdateClip(clip.id, { opacity: v / 100 })}
                          />
                        </>
                      )}
                    </div>

                    {/* Enhancement toggles */}
                    <div className="pt-3 border-t border-[#1E2430] space-y-2">
                      <ToggleRow
                        label="Stabilize"
                        desc="Crop stabil halus untuk tepi frame"
                        checked={Boolean(clip.stabilize)}
                        onChange={(stabilize) => onUpdateClip(clip.id, { stabilize })}
                      />
                      <ToggleRow
                        label="Enhance quality"
                        desc="Tingkatkan ketajaman kontras & warna"
                        checked={Boolean(clip.enhanceQuality)}
                        onChange={(enhanceQuality) => onUpdateClip(clip.id, { enhanceQuality })}
                      />
                      <ToggleRow
                        label="Reduce image noise"
                        desc="Haluskan bintik noise video"
                        checked={Boolean(clip.reduceImageNoise)}
                        onChange={(reduceImageNoise) => onUpdateClip(clip.id, { reduceImageNoise })}
                      />
                    </div>
                  </>
                )}

                {videoSub === 'removebg' && renderChromaKeyControls(clip)}
                {videoSub === 'mask' && renderMaskControls(clip)}

                {videoSub === 'retouch' && (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold text-slate-300">Retouch Wajah & Warna</h3>
                      <button
                        type="button"
                        onClick={() => onUpdateClip(clip.id, { retouch: { smooth: 0, brighten: 0, warmth: 0, clarity: 0 } })}
                        className="text-slate-500 hover:text-slate-200 cursor-pointer"
                        title="Reset retouch"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                    <SliderRow
                      label="Smooth (Haluskan)"
                      value={retouch.smooth}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => onUpdateClip(clip.id, { retouch: { ...retouch, smooth: v } })}
                    />
                    <SliderRow
                      label="Brighten (Cerahkan)"
                      value={retouch.brighten}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => onUpdateClip(clip.id, { retouch: { ...retouch, brighten: v } })}
                    />
                    <SliderRow
                      label="Warmth (Hangat)"
                      value={retouch.warmth}
                      min={-50}
                      max={50}
                      onChange={(v) => onUpdateClip(clip.id, { retouch: { ...retouch, warmth: v } })}
                    />
                    <SliderRow
                      label="Clarity (Ketajaman)"
                      value={retouch.clarity}
                      min={0}
                      max={100}
                      unit="%"
                      onChange={(v) => onUpdateClip(clip.id, { retouch: { ...retouch, clarity: v } })}
                    />
                  </div>
                )}
              </>
            );
          }

          // --- TAB 2: AUDIO (matching screenshot 2) ---
          if (videoTab === 'audio') {
            return (
              <>
                <div className="grid grid-cols-2 gap-1 p-0.5 rounded-lg bg-[#0E1117] border border-[#1E2430]">
                  {([
                    { id: 'basic', label: 'Basic' },
                    { id: 'voice', label: 'Voice changer' },
                  ] as const).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setAudioSub(sub.id)}
                      className={`py-1.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                        audioSub === sub.id ? 'bg-[#222938] text-slate-100' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {audioSub === 'basic' ? (
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold text-slate-200">Basic Audio</h3>
                      <button
                        type="button"
                        onClick={() =>
                          onUpdateClip(clip.id, {
                            volume: 1,
                            fadeIn: 0,
                            fadeOut: 0,
                            muted: false,
                            normalizeLoudness: false,
                            reduceNoise: false,
                            isolateVoice: false,
                            audioChannel: 'stereo',
                          })
                        }
                        className="text-slate-500 hover:text-slate-200 cursor-pointer"
                        title="Reset audio"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                    <SliderRow
                      label={`Volume (${dbLabelFromVolume(clip.volume)})`}
                      value={clip.volume * 100}
                      min={0}
                      max={200}
                      unit="%"
                      onChange={(v) => onUpdateClip(clip.id, { volume: v / 100 })}
                    />
                    <SliderRow label="Fade in" value={clip.fadeIn} min={0} max={3} step={0.1} unit="s" onChange={(v) => onUpdateClip(clip.id, { fadeIn: v })} />
                    <SliderRow label="Fade out" value={clip.fadeOut} min={0} max={3} step={0.1} unit="s" onChange={(v) => onUpdateClip(clip.id, { fadeOut: v })} />

                    <div className="pt-2 border-t border-[#1E2430] space-y-2.5">
                      <ToggleRow label="Bisukan Klip" checked={clip.muted} onChange={(muted) => onUpdateClip(clip.id, { muted })} />
                      <ToggleRow
                        label="Normalize loudness"
                        desc="Ratakan tingkat kekerasan suara"
                        checked={Boolean(clip.normalizeLoudness)}
                        onChange={(normalizeLoudness) => onUpdateClip(clip.id, { normalizeLoudness })}
                      />
                      <ToggleRow
                        label="Reduce noise"
                        desc="Kurangi suara latar bising"
                        checked={Boolean(clip.reduceNoise)}
                        onChange={(reduceNoise) => onUpdateClip(clip.id, { reduceNoise })}
                      />
                      <ToggleRow
                        label="Isolate voice"
                        desc="Fokuskan frekuensi vokal manusia"
                        checked={Boolean(clip.isolateVoice)}
                        onChange={(isolateVoice) => onUpdateClip(clip.id, { isolateVoice })}
                      />
                      <label className="block space-y-1">
                        <span className="text-[11px] text-slate-400">Fill channel</span>
                        <select
                          value={clip.audioChannel ?? 'stereo'}
                          onChange={(e) => onUpdateClip(clip.id, { audioChannel: e.target.value as 'stereo' | 'left' | 'right' })}
                          className="w-full bg-[#171B24] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none"
                        >
                          <option value="stereo">Stereo</option>
                          <option value="left">Kiri ke Stereo</option>
                          <option value="right">Kanan ke Stereo</option>
                        </select>
                      </label>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    <h3 className="text-[11px] font-semibold text-slate-200">Voice Changer</h3>
                    <div className="grid grid-cols-2 gap-1.5">
                      {VOICE_CHANGER_PRESETS.map((vc) => {
                        const active = (clip.voiceChanger ?? 'normal') === vc.id;
                        return (
                          <button
                            key={vc.id}
                            type="button"
                            onClick={() => onUpdateClip(clip.id, { voiceChanger: vc.id as VoiceChangerId })}
                            className={`p-2 rounded-md border text-left transition-colors cursor-pointer ${
                              active
                                ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                                : 'bg-[#171B24] border-[#252D3D] text-slate-200 hover:border-[#39455D]'
                            }`}
                          >
                            <p className="text-[11px] font-medium truncate">{vc.label}</p>
                            <p className="text-[10px] text-slate-500 truncate">{vc.desc}</p>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}
              </>
            );
          }

          // --- TAB 3: SPEED (matching screenshot 3) ---
          if (videoTab === 'speed') {
            return (
              <>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#0E1117] border border-[#1E2430]">
                  {([
                    { id: 'standard', label: 'Standard' },
                    { id: 'curve', label: 'Curve' },
                    { id: 'velocity', label: 'Velocity' },
                  ] as const).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setSpeedSub(sub.id)}
                      className={`py-1.5 rounded-md text-[10px] font-medium cursor-pointer transition-colors ${
                        speedSub === sub.id ? 'bg-[#222938] text-slate-100' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {speedSub === 'standard' && (
                  <div className="space-y-3">
                    <SliderRow
                      label="Speed"
                      value={clip.speed}
                      min={0.25}
                      max={4}
                      step={0.05}
                      unit="x"
                      onChange={(v) => onUpdateClip(clip.id, { speed: v })}
                    />
                    <div className="grid grid-cols-5 gap-1">
                      {[0.5, 1, 1.5, 2, 4].map((sp) => (
                        <button
                          key={sp}
                          type="button"
                          onClick={() => onUpdateClip(clip.id, { speed: sp })}
                          className={`py-1 rounded border text-[10px] font-mono-tabular cursor-pointer ${
                            Math.abs(clip.speed - sp) < 0.02
                              ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                              : 'bg-[#171B24] border-[#252D3D] text-slate-300 hover:border-[#39455D]'
                          }`}
                        >
                          {sp}x
                        </button>
                      ))}
                    </div>

                    <div className="flex items-center justify-between text-[11px] bg-[#171B24] border border-[#252D3D] rounded-md px-2.5 py-2">
                      <span className="text-slate-400">Durasi Klip</span>
                      <span className="font-mono-tabular text-slate-100">{clip.duration.toFixed(1)}s</span>
                    </div>

                    <ToggleRow
                      label="Change audio pitch"
                      checked={Boolean(clip.changePitch)}
                      onChange={(changePitch) => onUpdateClip(clip.id, { changePitch })}
                    />
                    <ToggleRow
                      label="Smooth slow-mo"
                      desc="Optimalkan frame untuk kecepatan lambat"
                      checked={Boolean(clip.smoothSlowMo)}
                      onChange={(smoothSlowMo) => onUpdateClip(clip.id, { smoothSlowMo })}
                    />
                    <button
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { speed: 1, speedCurve: 'normal', changePitch: false, smoothSlowMo: false })}
                      className="w-full py-1.5 rounded-md border border-[#2A3140] text-[11px] text-slate-300 hover:bg-[#1A1E28] cursor-pointer"
                    >
                      Reset Speed
                    </button>
                  </div>
                )}

                {speedSub === 'curve' && (
                  <div className="grid grid-cols-2 gap-2">
                    {SPEED_CURVE_PRESETS.map((cv) => {
                      const active = (clip.speedCurve ?? 'normal') === cv.id;
                      return (
                        <button
                          key={cv.id}
                          type="button"
                          onClick={() => onUpdateClip(clip.id, { speedCurve: cv.id as SpeedCurveId })}
                          className={`p-2 rounded-md border text-left space-y-1.5 cursor-pointer ${
                            active
                              ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                              : 'bg-[#171B24] border-[#252D3D] text-slate-200 hover:border-[#39455D]'
                          }`}
                        >
                          <svg viewBox="0 0 100 38" className="w-full h-7">
                            <polyline
                              fill="none"
                              stroke={active ? '#2dd4bf' : '#64748b'}
                              strokeWidth="2.5"
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              points={cv.points}
                            />
                          </svg>
                          <p className="text-[11px] font-medium truncate">{cv.label}</p>
                        </button>
                      );
                    })}
                  </div>
                )}

                {speedSub === 'velocity' && (
                  <div className="grid grid-cols-2 gap-2">
                    {[
                      { label: 'Slow → Fast', speed: 1.8, curve: 'flash-in' as SpeedCurveId },
                      { label: 'Fast → Slow', speed: 0.6, curve: 'flash-out' as SpeedCurveId },
                      { label: 'Ramp Beat', speed: 1.2, curve: 'montage' as SpeedCurveId },
                      { label: 'Bullet Time', speed: 0.45, curve: 'bullet' as SpeedCurveId },
                    ].map((vp) => (
                      <button
                        key={vp.label}
                        type="button"
                        onClick={() => onUpdateClip(clip.id, { speed: vp.speed, speedCurve: vp.curve })}
                        className="p-2.5 rounded-md bg-[#171B24] border border-[#252D3D] hover:border-teal-500/70 text-left cursor-pointer"
                      >
                        <p className="text-[11px] font-medium text-slate-200">{vp.label}</p>
                        <p className="text-[10px] font-mono-tabular text-teal-400 mt-0.5">{vp.speed}x</p>
                      </button>
                    ))}
                  </div>
                )}
              </>
            );
          }

          // --- TAB 4: ANIMATION (In / Out / Combo matching screenshots 4, 6, 7) ---
          if (videoTab === 'animation') {
            const cats = animTab === 'combo' ? CLIP_ANIM_CATEGORIES_COMBO : CLIP_ANIM_CATEGORIES_IN_OUT;
            const currentCat = cats.includes(animCategory) ? animCategory : 'Trending';
            const filtered = CLIP_ANIMATION_CATALOG.filter((item) => {
              if (item.mode !== animTab) return false;
              if (currentCat === 'Trending' ? !item.trending : item.category !== currentCat) return false;
              const q = animQuery.trim().toLowerCase();
              return !q || item.label.toLowerCase().includes(q);
            });
            const activeId =
              animTab === 'in'
                ? clip.transitionIn
                : animTab === 'out'
                ? clip.transitionOut
                : clip.comboAnimation ?? 'none';

            return (
              <>
                <div className="grid grid-cols-3 gap-1 p-0.5 rounded-lg bg-[#0E1117] border border-[#1E2430]">
                  {([
                    { id: 'in', label: 'In' },
                    { id: 'out', label: 'Out' },
                    { id: 'combo', label: 'Combo' },
                  ] as const).map((sub) => (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => {
                        setAnimTab(sub.id);
                        setAnimCategory('Trending');
                      }}
                      className={`py-1.5 rounded-md text-[11px] font-medium cursor-pointer transition-colors ${
                        animTab === sub.id ? 'bg-[#222938] text-slate-100' : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {sub.label}
                    </button>
                  ))}
                </div>

                {animTab !== 'combo' && (
                  <SliderRow
                    label="Durasi Animasi"
                    value={clip.transitionDuration}
                    min={0.2}
                    max={2.5}
                    step={0.1}
                    unit="s"
                    onChange={(v) => onUpdateClip(clip.id, { transitionDuration: v })}
                  />
                )}

                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={animQuery}
                    onChange={(e) => setAnimQuery(e.target.value)}
                    placeholder="Cari animasi klip..."
                    className="w-full bg-[#171B24] border border-[#252D3D] focus:border-teal-500 rounded-md pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                  />
                </div>

                <div className="flex flex-wrap gap-1">
                  {cats.map((cat) => (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => setAnimCategory(cat)}
                      className={`px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap cursor-pointer ${
                        currentCat === cat
                          ? 'bg-teal-500/20 text-teal-300 border border-teal-500/60'
                          : 'bg-[#171B24] text-slate-400 border border-[#252D3D] hover:text-slate-200'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                  {filtered.map((item) => {
                    const isSelected = activeId === item.id;
                    return (
                      <button
                        key={`${item.mode}-${item.label}-${item.id}`}
                        type="button"
                        onClick={() => {
                          if (animTab === 'in') onUpdateClip(clip.id, { transitionIn: item.id });
                          else if (animTab === 'out') onUpdateClip(clip.id, { transitionOut: item.id });
                          else onUpdateClip(clip.id, { comboAnimation: item.id });
                        }}
                        className={`rounded-md border overflow-hidden text-left transition-colors cursor-pointer ${
                          isSelected ? 'border-teal-400 ring-1 ring-teal-400' : 'border-[#252D3D] hover:border-[#3A465E]'
                        }`}
                      >
                        <div className="h-11 w-full" style={{ background: item.previewBg }} />
                        <p className="px-1 py-1 bg-[#171B24] text-[10px] text-slate-200 truncate text-center">
                          {item.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </>
            );
          }

          // --- TAB 5: ADJUST (matching screenshot 5) ---
          return (
            <>
              <div className="flex gap-1 p-0.5 rounded-lg bg-[#0E1117] border border-[#1E2430] overflow-x-auto">
                {([
                  { id: 'basic', label: 'Basic' },
                  { id: 'hsl', label: 'HSL' },
                  { id: 'curves', label: 'Kurva' },
                  { id: 'wheel', label: 'Roda' },
                  { id: 'mask', label: 'Mask' },
                ] as const).map((sub) => (
                  <button
                    key={sub.id}
                    type="button"
                    onClick={() => setAdjustSub(sub.id)}
                    className={`flex-1 py-1.5 px-1 rounded-md text-[10px] font-medium whitespace-nowrap cursor-pointer ${
                      adjustSub === sub.id ? 'bg-[#222938] text-slate-100' : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {sub.label}
                  </button>
                ))}
              </div>

              {adjustSub === 'basic' && (
                <div className="space-y-3">
                  {/* LUT section */}
                  <div className="space-y-2 pb-2.5 border-b border-[#1E2430]">
                    <div className="flex items-center justify-between">
                      <h3 className="text-[11px] font-semibold text-slate-200">LUT / Filter</h3>
                      <button
                        type="button"
                        onClick={() => onUpdateClip(clip.id, { filterPreset: 'normal', adjustments: { ...DEFAULT_ADJUSTMENTS } })}
                        className="text-slate-500 hover:text-slate-200 cursor-pointer"
                        title="Reset warna"
                      >
                        <RotateCcw className="w-3 h-3" />
                      </button>
                    </div>
                    <select
                      aria-label="Pilih LUT"
                      value={clip.filterPreset}
                      onChange={(e) => {
                        const presetId = e.target.value as FilterPresetId;
                        const found = FILTER_PRESETS.find((f) => f.id === presetId);
                        if (found) {
                          onUpdateClip(clip.id, {
                            filterPreset: presetId,
                            adjustments: { ...DEFAULT_ADJUSTMENTS, ...found.adjustments },
                          });
                        }
                      }}
                      className="w-full bg-[#171B24] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none"
                    >
                      {FILTER_PRESETS.map((f) => (
                        <option key={f.id} value={f.id}>{f.label}</option>
                      ))}
                    </select>
                    <ToggleRow
                      label="Protect skin tone"
                      desc="Jaga warna kulit tetap natural"
                      checked={Boolean(adj.protectSkinTone)}
                      onChange={(protectSkinTone) => onUpdateClip(clip.id, { adjustments: { ...adj, protectSkinTone } })}
                    />
                  </div>

                  {/* Color sliders */}
                  <div className="space-y-2.5 pb-2.5 border-b border-[#1E2430]">
                    <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Color</h4>
                    <SliderRow
                      label="Temp"
                      value={adj.temp ?? 0}
                      min={-50}
                      max={50}
                      trackStyle="linear-gradient(90deg,#38bdf8,#64748b,#facc15)"
                      onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, temp: v } })}
                    />
                    <SliderRow
                      label="Tint"
                      value={adj.tint ?? 0}
                      min={-50}
                      max={50}
                      trackStyle="linear-gradient(90deg,#22c55e,#64748b,#e879f9)"
                      onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, tint: v } })}
                    />
                    <SliderRow
                      label="Saturation"
                      value={adj.saturation}
                      min={0}
                      max={200}
                      unit="%"
                      trackStyle="linear-gradient(90deg,#64748b,#f43f5e)"
                      onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, saturation: v } })}
                    />
                  </div>

                  {/* Lightness sliders */}
                  <div className="space-y-2.5">
                    <h4 className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">Lightness</h4>
                    <SliderRow label="Exposure" value={adj.exposure ?? 0} min={-50} max={50} onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, exposure: v } })} />
                    <SliderRow label="Brightness" value={adj.brightness} min={30} max={200} unit="%" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, brightness: v } })} />
                    <SliderRow label="Contrast" value={adj.contrast} min={30} max={200} unit="%" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, contrast: v } })} />
                    <SliderRow label="Highlights" value={adj.highlights ?? 0} min={-50} max={50} onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, highlights: v } })} />
                    <SliderRow label="Shadows" value={adj.shadows ?? 0} min={-50} max={50} onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, shadows: v } })} />
                    <SliderRow label="Blur" value={adj.blur} min={0} max={20} unit="px" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, blur: v } })} />
                    <SliderRow label="Vignette" value={adj.vignette} min={0} max={100} unit="%" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, vignette: v } })} />
                    <SliderRow label="Grain" value={adj.grain} min={0} max={100} unit="%" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, grain: v } })} />
                  </div>

                  {onApplyColorToAll && (
                    <button
                      type="button"
                      onClick={() => onApplyColorToAll(clip)}
                      className="w-full py-2 rounded-md border border-[#2A3140] hover:bg-[#1A1E28] text-[11px] font-medium text-teal-400 cursor-pointer"
                    >
                      Terapkan ke Semua Klip
                    </button>
                  )}
                </div>
              )}

              {adjustSub === 'hsl' && (
                <div className="space-y-3">
                  <h3 className="text-[11px] font-semibold text-slate-300">HSL Global</h3>
                  <SliderRow
                    label="Hue"
                    value={adj.hue}
                    min={-180}
                    max={180}
                    unit="°"
                    trackStyle="linear-gradient(90deg,#ef4444,#facc15,#22c55e,#38bdf8,#a855f7,#ef4444)"
                    onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, hue: v } })}
                  />
                  <SliderRow
                    label="Saturation"
                    value={adj.saturation}
                    min={0}
                    max={200}
                    unit="%"
                    onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, saturation: v } })}
                  />
                  <SliderRow
                    label="Luminance"
                    value={adj.brightness}
                    min={30}
                    max={200}
                    unit="%"
                    onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, brightness: v } })}
                  />
                </div>
              )}

              {adjustSub === 'curves' && (() => {
                const sh = adj.shadows ?? 0;
                const mid = (adj.brightness - 100) * 0.5;
                const hi = adj.highlights ?? 0;
                const p1 = `${25},${Math.max(5, Math.min(95, 75 - sh * 0.6))}`;
                const p2 = `${50},${Math.max(5, Math.min(95, 50 - mid * 0.6))}`;
                const p3 = `${75},${Math.max(5, Math.min(95, 25 - hi * 0.6))}`;
                return (
                  <div className="space-y-3">
                    <div className="rounded-md bg-[#0B0D11] border border-[#252D3D] p-2">
                      <svg viewBox="0 0 100 100" className="w-full h-28">
                        <line x1="0" y1="100" x2="100" y2="0" stroke="#252D3D" strokeDasharray="3 3" />
                        <polyline fill="none" stroke="#14b8a6" strokeWidth="2.5" points={`0,100 ${p1} ${p2} ${p3} 100,0`} />
                      </svg>
                    </div>
                    <SliderRow label="Shadows" value={sh} min={-50} max={50} onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, shadows: v } })} />
                    <SliderRow label="Midtones" value={adj.brightness} min={50} max={150} unit="%" onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, brightness: v } })} />
                    <SliderRow label="Highlights" value={hi} min={-50} max={50} onChange={(v) => onUpdateClip(clip.id, { adjustments: { ...adj, highlights: v } })} />
                  </div>
                );
              })()}

              {adjustSub === 'wheel' && (
                <div className="space-y-2.5">
                  <h3 className="text-[11px] font-semibold text-slate-300">Preset Roda Warna</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {COLOR_WHEEL_PRESETS.map((cw) => {
                      const active = adj.colorWheelPreset === cw.id;
                      return (
                        <button
                          key={cw.id}
                          type="button"
                          onClick={() =>
                            onUpdateClip(clip.id, {
                              adjustments: {
                                ...adj,
                                colorWheelPreset: cw.id,
                                temp: cw.temp,
                                tint: cw.tint,
                                contrast: cw.contrast,
                                saturation: cw.saturation,
                                hue: cw.hue,
                              },
                            })
                          }
                          className={`rounded-md border overflow-hidden text-left cursor-pointer ${
                            active ? 'border-teal-400 ring-1 ring-teal-400' : 'border-[#252D3D] hover:border-[#39455D]'
                          }`}
                        >
                          <div className="h-10 w-full" style={{ background: cw.swatch }} />
                          <p className="px-2 py-1 bg-[#171B24] text-[10px] text-slate-200 truncate">{cw.label}</p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}

              {adjustSub === 'mask' && renderMaskControls(clip)}
            </>
          );
        })()}

        {/* ==================== TEXT / CAPTION CLIP INSPECTOR ==================== */}
        {selectedClip?.track === 'text' && (
          <TextInspectorPanel
            clip={selectedClip as TextClip}
            onUpdateClip={onUpdateClip}
            onApplyTextStyleToAll={onApplyTextStyleToAll}
          />
        )}

        {/* ==================== AUDIO CLIP INSPECTOR ==================== */}
        {selectedClip?.track === 'audio' && (() => {
          const clip = selectedClip as AudioClip;
          if (audioClipTab === 'voice') {
            return (
              <div className="grid grid-cols-2 gap-1.5">
                {VOICE_CHANGER_PRESETS.map((vc) => {
                  const active = (clip.voiceChanger ?? 'normal') === vc.id;
                  return (
                    <button
                      key={vc.id}
                      type="button"
                      onClick={() => onUpdateClip(clip.id, { voiceChanger: vc.id as VoiceChangerId })}
                      className={`p-2 rounded-md border text-left transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-500/20 border-teal-500 text-teal-300'
                          : 'bg-[#171B24] border-[#252D3D] text-slate-200 hover:border-[#39455D]'
                      }`}
                    >
                      <p className="text-[11px] font-medium truncate">{vc.label}</p>
                      <p className="text-[10px] text-slate-500 truncate">{vc.desc}</p>
                    </button>
                  );
                })}
              </div>
            );
          }
          if (audioClipTab === 'speed') {
            return (
              <div className="space-y-3">
                <SliderRow label="Kecepatan" value={clip.speed} min={0.5} max={2} step={0.05} unit="x" onChange={(v) => onUpdateClip(clip.id, { speed: v })} />
                <ToggleRow label="Change audio pitch" checked={Boolean(clip.changePitch)} onChange={(changePitch) => onUpdateClip(clip.id, { changePitch })} />
              </div>
            );
          }
          return (
            <div className="space-y-3">
              <SliderRow label={`Volume (${dbLabelFromVolume(clip.volume)})`} value={clip.volume * 100} min={0} max={200} unit="%" onChange={(v) => onUpdateClip(clip.id, { volume: v / 100 })} />
              <SliderRow label="Fade In" value={clip.fadeIn} min={0} max={4} step={0.1} unit="s" onChange={(v) => onUpdateClip(clip.id, { fadeIn: v })} />
              <SliderRow label="Fade Out" value={clip.fadeOut} min={0} max={4} step={0.1} unit="s" onChange={(v) => onUpdateClip(clip.id, { fadeOut: v })} />
              <ToggleRow label="Bisukan Klip" checked={clip.muted} onChange={(muted) => onUpdateClip(clip.id, { muted })} />
              <ToggleRow label="Normalize loudness" checked={Boolean(clip.normalizeLoudness)} onChange={(normalizeLoudness) => onUpdateClip(clip.id, { normalizeLoudness })} />
              <ToggleRow label="Reduce noise" checked={Boolean(clip.reduceNoise)} onChange={(reduceNoise) => onUpdateClip(clip.id, { reduceNoise })} />
              <ToggleRow label="Isolate voice" checked={Boolean(clip.isolateVoice)} onChange={(isolateVoice) => onUpdateClip(clip.id, { isolateVoice })} />
            </div>
          );
        })()}

        {/* ==================== STICKER CLIP INSPECTOR ==================== */}
        {selectedClip?.track === 'sticker' && (() => {
          const clip = selectedClip as StickerClip;
          return (
            <div className="space-y-3">
              <h3 className="text-[11px] font-semibold text-slate-300">Stiker & Overlay</h3>
              {clip.badgeText !== undefined && (
                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Teks Lencana</span>
                  <input
                    type="text"
                    value={clip.badgeText}
                    onChange={(e) => onUpdateClip(clip.id, { badgeText: e.target.value, name: e.target.value || 'Lencana' })}
                    className="w-full bg-[#171B24] border border-[#2A3140] rounded px-2.5 py-1.5 text-xs text-slate-100 outline-none focus:border-teal-500"
                  />
                </label>
              )}
              <SliderRow label="Skala" value={clip.scale * 100} min={25} max={250} unit="%" onChange={(v) => onUpdateClip(clip.id, { scale: v / 100 })} />
              <SliderRow label="Posisi X" value={clip.x} min={5} max={95} unit="%" onChange={(v) => onUpdateClip(clip.id, { x: v })} />
              <SliderRow label="Posisi Y" value={clip.y} min={5} max={95} unit="%" onChange={(v) => onUpdateClip(clip.id, { y: v })} />
              <SliderRow label="Rotasi" value={clip.rotation} min={-180} max={180} unit="°" onChange={(v) => onUpdateClip(clip.id, { rotation: v })} />
              <SliderRow label="Opasitas" value={clip.opacity * 100} min={0} max={100} unit="%" onChange={(v) => onUpdateClip(clip.id, { opacity: v / 100 })} />
              <label className="block space-y-1">
                <span className="text-[11px] text-slate-400">Animasi</span>
                <select
                  value={clip.animation}
                  onChange={(e) => onUpdateClip(clip.id, { animation: e.target.value as StickerAnimationId })}
                  className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none"
                >
                  {STICKER_ANIMATIONS.map((an) => (
                    <option key={an.id} value={an.id}>{an.label}</option>
                  ))}
                </select>
              </label>
            </div>
          );
        })()}
      </div>
    </aside>
  );
}
