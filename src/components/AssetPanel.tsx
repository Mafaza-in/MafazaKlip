import { useRef, useState } from 'react';
import {
  Captions,
  Film,
  Layers,
  Loader2,
  Mic,
  MicOff,
  Music,
  Pipette,
  Play,
  Plus,
  Search,
  Shuffle,
  Smile,
  Sparkles,
  Square,
  Trash2,
  Type,
  Upload,
} from 'lucide-react';
import {
  CHROMA_KEY_PRESETS,
  FILTER_PRESETS,
  FONT_OPTIONS,
  STICKER_PRESETS,
  StickerPreset,
  TEXT_ANIMATIONS,
  TEXT_STYLE_PRESETS,
  TextStylePreset,
} from '../constants/presets';
import {
  EFFECT_CATALOG,
  EFFECT_CATEGORIES,
  EffectCategory,
} from '../constants/effects';
import {
  TRANSITION_CATALOG,
  TRANSITION_CATEGORIES,
  TransitionCategory,
} from '../constants/transitions';
import { SFX_PRESETS, SfxPreset } from '../engine/audioEngine';
import {
  createLiveSpeechRecognizer,
  isLiveSpeechSupported,
  transcribeMediaLocally,
  WhisperProgress,
} from '../engine/localCaptions';
import {
  AssetTabId,
  Clip,
  FilterPresetId,
  MediaAsset,
  TextClip,
  TransitionType,
  VideoClip,
  VideoEffectId,
} from '../types/editor';
import { downloadBlob, exportCaptionsToSrt, formatBytes, formatTimecode, parseSrtContent } from '../utils/format';

interface AssetPanelProps {
  activeTab: AssetTabId;
  onChangeTab: (tab: AssetTabId) => void;
  assets: MediaAsset[];
  clips: Clip[];
  selectedClip: Clip | null;
  currentTime: number;
  onImportFiles: (files: FileList | File[]) => void;
  onAddAssetToTimeline: (asset: MediaAsset, asOverlay?: boolean) => void;
  onAddTextPreset: (preset: TextStylePreset, initialText?: string) => void;
  onAddCaptionChunks: (chunks: { start: number; end: number; text: string }[], stylePresetId?: string) => void;
  onUpdateClip: (id: string, patch: Partial<Clip>) => void;
  onDeleteClip: (id: string) => void;
  onSeek: (time: number) => void;
  onAddSfxToTimeline: (preset: SfxPreset) => void;
  onPreviewSfx: (preset: SfxPreset) => void;
  onVoiceoverRecorded: (blob: Blob, duration: number) => void;
  onApplyTransition: (type: TransitionType, applyAll: boolean) => void;
  onApplyFilter: (filterId: FilterPresetId) => void;
  onApplyEffect: (effectId: VideoEffectId) => void;
  onAddSticker: (preset: StickerPreset) => void;
  eyedropperActive: boolean;
  onToggleEyedropper: () => void;
  onNotify: (msg: string) => void;
}

const RAIL_ITEMS: { id: AssetTabId; label: string; icon: typeof Film }[] = [
  { id: 'media', label: 'Media', icon: Film },
  { id: 'text', label: 'Teks', icon: Type },
  { id: 'captions', label: 'Caption', icon: Captions },
  { id: 'audio', label: 'Audio', icon: Music },
  { id: 'transitions', label: 'Transisi', icon: Shuffle },
  { id: 'effects', label: 'Efek', icon: Sparkles },
  { id: 'stickers', label: 'Stiker', icon: Smile },
];

export function AssetPanel({
  activeTab,
  onChangeTab,
  assets,
  clips,
  selectedClip,
  currentTime,
  onImportFiles,
  onAddAssetToTimeline,
  onAddTextPreset,
  onAddCaptionChunks,
  onUpdateClip,
  onDeleteClip,
  onSeek,
  onAddSfxToTimeline,
  onPreviewSfx,
  onVoiceoverRecorded,
  onApplyTransition,
  onApplyFilter,
  onApplyEffect,
  onAddSticker,
  eyedropperActive,
  onToggleEyedropper,
  onNotify,
}: AssetPanelProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const srtInputRef = useRef<HTMLInputElement | null>(null);

  // Voiceover recording state
  const [isRecordingVo, setIsRecordingVo] = useState(false);
  const [voSeconds, setVoSeconds] = useState(0);
  const voRecorderRef = useRef<MediaRecorder | null>(null);
  const voTimerRef = useRef<number | null>(null);
  const voStartRef = useRef(0);

  // Local Whisper Auto-Captions state
  const [whisperModel, setWhisperModel] = useState<'onnx-community/whisper-tiny' | 'onnx-community/whisper-base'>('onnx-community/whisper-tiny');
  const [whisperLang, setWhisperLang] = useState<'indonesian' | 'english' | 'auto'>('indonesian');
  const [whisperTargetId, setWhisperTargetId] = useState<string>('');
  const [whisperBusy, setWhisperBusy] = useState(false);
  const [whisperProgress, setWhisperProgress] = useState<WhisperProgress | null>(null);
  const [whisperError, setWhisperError] = useState<string | null>(null);

  // Live Speech Recognition caption state
  const [liveActive, setLiveActive] = useState(false);
  const [liveInterim, setLiveInterim] = useState('');
  const liveRecRef = useRef<{ start: () => void; stop: () => void } | null>(null);
  const liveAnchorTimeRef = useRef(0);

  // Transition catalog search & filter state
  const [transitionCategory, setTransitionCategory] = useState<TransitionCategory>('semua');
  const [transitionQuery, setTransitionQuery] = useState('');

  const filteredTransitions = TRANSITION_CATALOG.filter((tr) => {
    if (transitionCategory !== 'semua' && tr.category !== transitionCategory) return false;
    const q = transitionQuery.trim().toLowerCase();
    if (!q) return true;
    return tr.label.toLowerCase().includes(q) || tr.desc.toLowerCase().includes(q);
  });

  // Effect catalog search & filter state
  const [effectCategory, setEffectCategory] = useState<EffectCategory>('semua');
  const [effectQuery, setEffectQuery] = useState('');

  const filteredEffects = EFFECT_CATALOG.filter((ef) => {
    if (effectCategory !== 'semua' && ef.category !== effectCategory) return false;
    const q = effectQuery.trim().toLowerCase();
    if (!q) return true;
    return ef.label.toLowerCase().includes(q) || ef.desc.toLowerCase().includes(q);
  });

  // Clips with real audio available for transcription
  const transcribableClips = clips.filter((c) => {
    if (c.track === 'audio') return true;
    if (c.track === 'video') {
      const asset = assets.find((a) => a.id === c.assetId);
      return asset?.kind === 'video';
    }
    return false;
  });

  const captionClips = clips
    .filter((c): c is TextClip => c.track === 'text')
    .sort((a, b) => a.start - b.start);

  const userMediaAssets = assets.filter((a) => a.kind !== 'procedural' && !a.isSfx);

  const handleToggleVoiceover = async () => {
    if (isRecordingVo) {
      voRecorderRef.current?.stop();
      setIsRecordingVo(false);
      if (voTimerRef.current) window.clearInterval(voTimerRef.current);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      voStartRef.current = performance.now();
      setVoSeconds(0);

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };
      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        const duration = Math.max(0.5, (performance.now() - voStartRef.current) / 1000);
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        onVoiceoverRecorded(blob, duration);
      };

      voRecorderRef.current = rec;
      rec.start();
      setIsRecordingVo(true);
      voTimerRef.current = window.setInterval(() => {
        setVoSeconds((performance.now() - voStartRef.current) / 1000);
      }, 200);
    } catch {
      onNotify('Izin mikrofon tidak tersedia atau ditolak browser.');
    }
  };

  const handleRunWhisper = async () => {
    const targetClip =
      transcribableClips.find((c) => c.id === whisperTargetId) ||
      (selectedClip && transcribableClips.some((c) => c.id === selectedClip.id) ? selectedClip : transcribableClips[0]);

    if (!targetClip || (targetClip.track !== 'video' && targetClip.track !== 'audio')) {
      setWhisperError('Tambahkan klip video atau audio (rekaman/MP3) ke timeline terlebih dahulu.');
      return;
    }

    const asset = assets.find((a) => a.id === targetClip.assetId);
    if (!asset?.url) {
      setWhisperError('Sumber audio klip tidak dapat dibaca.');
      return;
    }

    setWhisperError(null);
    setWhisperBusy(true);
    setWhisperProgress({ status: 'Menyiapkan proses transkripsi lokal...', progress: 2 });

    try {
      const chunks = await transcribeMediaLocally(asset.url, {
        modelId: whisperModel,
        language: whisperLang,
        mediaStart: targetClip.mediaStart,
        duration: targetClip.duration,
        timelineOffset: targetClip.start,
        onProgress: setWhisperProgress,
      });

      if (chunks.length === 0) {
        setWhisperError('Tidak ada ucapan yang terdeteksi di klip tersebut.');
      } else {
        onAddCaptionChunks(chunks, 'caption-yellow');
        onNotify(`${chunks.length} segmen auto-caption berhasil dibuat secara lokal.`);
      }
    } catch (err) {
      setWhisperError((err as Error).message || 'Gagal menjalankan transkripsi lokal di browser.');
    } finally {
      setWhisperBusy(false);
    }
  };

  const handleToggleLiveCaption = () => {
    if (liveActive) {
      liveRecRef.current?.stop();
      setLiveActive(false);
      setLiveInterim('');
      return;
    }
    if (!isLiveSpeechSupported()) {
      setWhisperError('Browser ini belum mendukung Web Speech API (gunakan Chrome atau Edge).');
      return;
    }
    setWhisperError(null);
    liveAnchorTimeRef.current = currentTime;
    const rec = createLiveSpeechRecognizer(
      whisperLang === 'english' ? 'en-US' : 'id-ID',
      (finalText, interim) => {
        setLiveInterim(interim);
        if (finalText) {
          const estDur = Math.max(1.8, Math.min(5, finalText.split(/\s+/).length * 0.48));
          const start = liveAnchorTimeRef.current;
          onAddCaptionChunks([{ start, end: start + estDur, text: finalText }], 'caption-clean');
          liveAnchorTimeRef.current = start + estDur + 0.1;
        }
      },
      (msg) => setWhisperError(msg),
      () => {
        setLiveActive(false);
        setLiveInterim('');
      }
    );
    if (rec) {
      liveRecRef.current = rec;
      rec.start();
      setLiveActive(true);
    }
  };

  const handleImportSrt = async (file: File | undefined) => {
    if (!file) return;
    const text = await file.text();
    const parsed = parseSrtContent(text);
    if (parsed.length === 0) {
      onNotify('Format file SRT tidak valid atau kosong.');
      return;
    }
    onAddCaptionChunks(parsed, 'caption-clean');
    onNotify(`${parsed.length} baris subtitle diimpor dari SRT.`);
  };

  const handleExportSrt = () => {
    if (captionClips.length === 0) return;
    const srt = exportCaptionsToSrt(captionClips);
    downloadBlob(new Blob([srt], { type: 'text/plain;charset=utf-8' }), 'mafazaklip_captions.srt');
  };

  const selectedVideo = selectedClip?.track === 'video' ? (selectedClip as VideoClip) : null;

  return (
    <aside className="flex h-full w-full min-w-0 border-r border-[#222733] bg-[#12151C] select-none min-h-0">
      {/* Left Icon Rail */}
      <nav className="w-[62px] shrink-0 border-r border-[#1C212C] bg-[#0E1117] flex flex-col items-center py-2.5 gap-1">
        {RAIL_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => onChangeTab(item.id)}
              className={`w-[50px] py-2 rounded-lg flex flex-col items-center gap-1 transition-colors cursor-pointer ${
                active
                  ? 'bg-teal-500/15 text-teal-400'
                  : 'text-slate-400 hover:text-slate-200 hover:bg-[#171B24]'
              }`}
            >
              <Icon className="w-[18px] h-[18px]" />
              <span className="text-[10px] font-medium leading-none whitespace-nowrap">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Panel Drawer Content */}
      <div className="flex-1 min-w-0 flex flex-col min-h-0 overflow-hidden">
        <div className="px-3.5 py-3 border-b border-[#1E2430] shrink-0 flex items-center justify-between">
          <h2 className="text-xs font-semibold text-slate-100">
            {RAIL_ITEMS.find((r) => r.id === activeTab)?.label}
          </h2>
          {activeTab === 'media' && (
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="flex items-center gap-1 text-[11px] font-medium text-teal-400 hover:text-teal-300 cursor-pointer"
            >
              <Upload className="w-3 h-3" />
              <span>Impor</span>
            </button>
          )}
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="video/*,image/*,audio/*"
          multiple
          className="hidden"
          onChange={(e) => {
            if (e.target.files?.length) onImportFiles(e.target.files);
            e.target.value = '';
          }}
        />
        <input
          ref={srtInputRef}
          type="file"
          accept=".srt,text/plain"
          className="hidden"
          onChange={(e) => {
            handleImportSrt(e.target.files?.[0]);
            e.target.value = '';
          }}
        />

        <div className="flex-1 min-h-0 overflow-y-auto p-3 space-y-4">
          {/* MEDIA TAB */}
          {activeTab === 'media' && (
            <>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full py-5 px-3 rounded-lg border border-dashed border-[#30394D] hover:border-teal-500/60 bg-[#171B24] hover:bg-[#1B202B] flex flex-col items-center gap-1.5 text-center transition-colors cursor-pointer"
              >
                <Upload className="w-5 h-5 text-teal-400" />
                <span className="text-xs font-medium text-slate-200">Unggah Video, Gambar, atau Audio</span>
                <span className="text-[11px] text-slate-500">MP4, WebM, MOV, JPG, PNG, MP3, WAV</span>
              </button>

              {userMediaAssets.length > 0 && (
                <div className="space-y-2">
                  <h3 className="text-[11px] font-medium text-slate-400">File Anda ({userMediaAssets.length})</h3>
                  <div className="grid grid-cols-2 gap-2">
                    {userMediaAssets.map((asset) => {
                      const isVisual = asset.kind !== 'audio';
                      return (
                        <div
                          key={asset.id}
                          draggable
                          onDragStart={(e) => {
                            e.dataTransfer.setData(
                              'application/x-mafazaklip',
                              JSON.stringify({ kind: 'asset', id: asset.id })
                            );
                            e.dataTransfer.effectAllowed = 'copy';
                          }}
                          onClick={() => onAddAssetToTimeline(asset, false)}
                          className="group relative rounded-md overflow-hidden bg-[#1A1F2B] border border-[#252D3D] hover:border-teal-500/70 text-left transition-colors cursor-pointer"
                          title={
                            isVisual
                              ? 'Klik untuk tambah ke trek utama, ikon lapis untuk Overlay, atau seret langsung ke timeline'
                              : 'Klik atau seret ke timeline'
                          }
                        >
                          <div className="aspect-video bg-[#0B0D11] relative overflow-hidden flex items-center justify-center">
                            {asset.thumbnailUrl ? (
                              <img
                                src={asset.thumbnailUrl}
                                alt={asset.name}
                                className="w-full h-full object-cover"
                              />
                            ) : asset.kind === 'audio' ? (
                              <Music className="w-5 h-5 text-emerald-400" />
                            ) : (
                              <Film className="w-5 h-5 text-sky-400" />
                            )}
                            <span className="absolute inset-0 bg-black/0 group-hover:bg-black/45 flex items-center justify-center gap-1.5 transition-colors">
                              <span
                                title="Tambah ke trek utama"
                                className="w-6 h-6 rounded-full bg-teal-500/90 text-[#0B0D11] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                              >
                                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                              </span>
                              {isVisual && (
                                <button
                                  type="button"
                                  title="Tambah sebagai lapisan Overlay di atas video/teks pada playhead"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onAddAssetToTimeline(asset, true);
                                  }}
                                  className="w-6 h-6 rounded-full bg-sky-500/95 hover:bg-sky-400 text-[#0B0D11] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                                >
                                  <Layers className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </span>
                          </div>
                          <div className="p-1.5">
                            <p className="text-[11px] text-slate-200 truncate">{asset.name}</p>
                            <p className="text-[10px] text-slate-500 font-mono-tabular">
                              {formatTimecode(asset.duration)} {asset.fileSize ? `· ${formatBytes(asset.fileSize)}` : ''}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {userMediaAssets.length === 0 && (
                <div className="rounded-lg border border-[#1E2430] bg-[#141821]/60 px-3 py-6 text-center space-y-1">
                  <p className="text-xs font-medium text-slate-400">Belum ada media diunggah</p>
                  <p className="text-[11px] text-slate-500">
                    Klik tombol di atas atau seret file video, gambar, maupun audio ke sini.
                  </p>
                </div>
              )}
            </>
          )}

          {/* TEXT TAB */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <button
                type="button"
                onClick={() => onAddTextPreset(TEXT_STYLE_PRESETS[2], 'Teks Baru')}
                className="w-full py-2 px-3 rounded-md bg-teal-500 hover:bg-teal-400 text-[#0B0D11] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5 stroke-[2.5]" />
                <span>Tambah Teks di Playhead</span>
              </button>

              {selectedClip?.track === 'text' && (() => {
                const tClip = selectedClip as TextClip;
                return (
                  <div className="p-2.5 rounded-lg bg-[#171B24] border border-[#252D3D] space-y-2.5">
                    <p className="text-[11px] font-semibold text-slate-200 truncate">
                      Edit Cepat: {tClip.name}
                    </p>
                    <select
                      aria-label="Pilih font"
                      value={tClip.fontFamily}
                      onChange={(e) => onUpdateClip(tClip.id, { fontFamily: e.target.value })}
                      className="w-full bg-[#12151C] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2 py-1.5 outline-none focus:border-teal-500"
                    >
                      {FONT_OPTIONS.map((f) => (
                        <option key={f.value} value={f.value}>{f.label}</option>
                      ))}
                    </select>
                    <div className="grid grid-cols-4 gap-1">
                      <button
                        type="button"
                        onClick={() => onUpdateClip(tClip.id, { fontWeight: tClip.fontWeight >= 700 ? 400 : 700 })}
                        className={`py-1 rounded border text-[11px] font-extrabold cursor-pointer ${
                          tClip.fontWeight >= 700 ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'bg-[#12151C] border-[#2A3140] text-slate-400'
                        }`}
                      >
                        B
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateClip(tClip.id, { italic: !tClip.italic })}
                        className={`py-1 rounded border text-[11px] italic font-serif cursor-pointer ${
                          tClip.italic ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'bg-[#12151C] border-[#2A3140] text-slate-400'
                        }`}
                      >
                        I
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateClip(tClip.id, { underline: !tClip.underline })}
                        className={`py-1 rounded border text-[11px] underline cursor-pointer ${
                          tClip.underline ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'bg-[#12151C] border-[#2A3140] text-slate-400'
                        }`}
                      >
                        U
                      </button>
                      <button
                        type="button"
                        onClick={() => onUpdateClip(tClip.id, { uppercase: !tClip.uppercase })}
                        className={`py-1 rounded border text-[10px] font-semibold cursor-pointer ${
                          tClip.uppercase ? 'bg-teal-500/20 border-teal-500 text-teal-300' : 'bg-[#12151C] border-[#2A3140] text-slate-400'
                        }`}
                      >
                        AA
                      </button>
                    </div>
                    <select
                      aria-label="Pilih animasi teks"
                      value={tClip.animation}
                      onChange={(e) => onUpdateClip(tClip.id, { animation: e.target.value as TextClip['animation'] })}
                      className="w-full bg-[#12151C] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2 py-1.5 outline-none focus:border-teal-500"
                    >
                      {TEXT_ANIMATIONS.map((an) => (
                        <option key={an.id} value={an.id}>Animasi: {an.label}</option>
                      ))}
                    </select>
                  </div>
                );
              })()}

              <div className="space-y-2">
                <h3 className="text-[11px] font-medium text-slate-400">Gaya Teks & Judul</h3>
                <div className="grid grid-cols-1 gap-2">
                  {TEXT_STYLE_PRESETS.map((preset) => (
                    <button
                      key={preset.id}
                      type="button"
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/x-mafazaklip',
                          JSON.stringify({ kind: 'text', id: preset.id })
                        );
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      onClick={() => onAddTextPreset(preset)}
                      title="Klik atau seret langsung ke timeline"
                      className="p-3 rounded-lg bg-[#171B24] hover:bg-[#1D222E] border border-[#252D3D] hover:border-teal-500/60 text-left transition-colors cursor-pointer"
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-[11px] text-slate-400">{preset.label}</span>
                        <Plus className="w-3.5 h-3.5 text-slate-500" />
                      </div>
                      <div
                        className="truncate py-1 px-2 rounded inline-block max-w-full"
                        style={{
                          fontFamily: `"${preset.fontFamily}", sans-serif`,
                          fontWeight: preset.fontWeight,
                          fontStyle: preset.italic ? 'italic' : 'normal',
                          textDecoration: preset.underline ? 'underline' : 'none',
                          color: preset.color,
                          backgroundColor:
                            preset.backgroundOpacity > 0
                              ? preset.backgroundColor
                              : 'transparent',
                          textTransform: preset.uppercase ? 'uppercase' : 'none',
                          fontSize: '15px',
                        }}
                      >
                        {preset.sample}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* AUTO-CAPTIONS TAB */}
          {activeTab === 'captions' && (
            <div className="space-y-4">
              {/* Local Whisper Section */}
              <div className="space-y-2.5 pb-3 border-b border-[#1E2430]">
                <div>
                  <h3 className="text-xs font-semibold text-slate-100">Auto-Captions Lokal (Whisper)</h3>
                  <p className="text-[11px] text-slate-400 leading-relaxed mt-0.5">
                    Berjalan 100% di browser tanpa API key. Unduhan model pertama disimpan di cache browser.
                  </p>
                </div>

                <label className="block space-y-1">
                  <span className="text-[11px] text-slate-400">Sumber Klip Audio/Video</span>
                  <select
                    value={whisperTargetId || transcribableClips[0]?.id || ''}
                    onChange={(e) => setWhisperTargetId(e.target.value)}
                    disabled={transcribableClips.length === 0 || whisperBusy}
                    className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-xs rounded-md px-2.5 py-1.5 outline-none focus:border-teal-500 disabled:opacity-50"
                  >
                    {transcribableClips.length === 0 ? (
                      <option value="">Belum ada klip suara di timeline</option>
                    ) : (
                      transcribableClips.map((c) => (
                        <option key={c.id} value={c.id}>
                          {c.name} ({formatTimecode(c.duration)})
                        </option>
                      ))
                    )}
                  </select>
                </label>

                <div className="grid grid-cols-2 gap-2">
                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Bahasa</span>
                    <select
                      value={whisperLang}
                      onChange={(e) => setWhisperLang(e.target.value as 'indonesian' | 'english' | 'auto')}
                      disabled={whisperBusy}
                      className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-[11px] rounded-md px-2 py-1.5 outline-none"
                    >
                      <option value="indonesian">Indonesia</option>
                      <option value="english">Inggris</option>
                      <option value="auto">Otomatis</option>
                    </select>
                  </label>

                  <label className="space-y-1">
                    <span className="text-[11px] text-slate-400">Ukuran Model</span>
                    <select
                      value={whisperModel}
                      onChange={(e) => setWhisperModel(e.target.value as 'onnx-community/whisper-tiny' | 'onnx-community/whisper-base')}
                      disabled={whisperBusy}
                      className="w-full bg-[#1A1E28] border border-[#2A3140] text-slate-200 text-[11px] rounded-md px-2 py-1.5 outline-none"
                    >
                      <option value="onnx-community/whisper-tiny">Tiny (~40MB)</option>
                      <option value="onnx-community/whisper-base">Base (~75MB)</option>
                    </select>
                  </label>
                </div>

                <button
                  type="button"
                  onClick={handleRunWhisper}
                  disabled={whisperBusy || transcribableClips.length === 0}
                  className="w-full py-2 px-3 rounded-md bg-teal-500 hover:bg-teal-400 disabled:opacity-45 text-[#0B0D11] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer disabled:cursor-not-allowed"
                >
                  {whisperBusy ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Memproses...</span>
                    </>
                  ) : (
                    <>
                      <Captions className="w-3.5 h-3.5" />
                      <span>Buat Auto-Captions</span>
                    </>
                  )}
                </button>

                {whisperProgress && whisperBusy && (
                  <div className="space-y-1">
                    <div className="flex justify-between text-[10px] text-slate-400">
                      <span className="truncate pr-2">{whisperProgress.status}</span>
                      <span className="font-mono-tabular text-teal-400">{whisperProgress.progress ?? 0}%</span>
                    </div>
                    <div className="h-1.5 rounded-full bg-[#1E2430] overflow-hidden">
                      <div
                        className="h-full bg-teal-500 transition-[width] duration-200"
                        style={{ width: `${whisperProgress.progress ?? 5}%` }}
                      />
                    </div>
                  </div>
                )}

                {whisperError && (
                  <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md px-2.5 py-1.5">
                    {whisperError}
                  </p>
                )}
              </div>

              {/* Live Mic Dictation + SRT */}
              <div className="space-y-2 pb-3 border-b border-[#1E2430]">
                <button
                  type="button"
                  onClick={handleToggleLiveCaption}
                  className={`w-full py-2 px-3 rounded-md border text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${
                    liveActive
                      ? 'bg-rose-500/15 border-rose-500/50 text-rose-300'
                      : 'bg-[#171B24] border-[#2A3140] text-slate-200 hover:bg-[#1E2430]'
                  }`}
                >
                  {liveActive ? <MicOff className="w-3.5 h-3.5" /> : <Mic className="w-3.5 h-3.5" />}
                  <span>{liveActive ? 'Hentikan Dikte Mic' : 'Dikte Caption via Mic'}</span>
                </button>
                {liveInterim && (
                  <p className="text-[11px] text-teal-300 italic px-1">“{liveInterim}”</p>
                )}

                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => srtInputRef.current?.click()}
                    className="py-1.5 px-2 rounded-md border border-[#2A3140] text-[11px] text-slate-300 hover:bg-[#1A1E28] cursor-pointer"
                  >
                    Impor .SRT
                  </button>
                  <button
                    type="button"
                    onClick={handleExportSrt}
                    disabled={captionClips.length === 0}
                    className="py-1.5 px-2 rounded-md border border-[#2A3140] text-[11px] text-slate-300 hover:bg-[#1A1E28] disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
                  >
                    Ekspor .SRT
                  </button>
                </div>
              </div>

              {/* Editable Caption List */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-medium text-slate-400">
                    Daftar Teks & Caption ({captionClips.length})
                  </h3>
                  <button
                    type="button"
                    onClick={() => onAddTextPreset(TEXT_STYLE_PRESETS[1], 'Baris subtitle baru')}
                    className="text-[11px] text-teal-400 hover:text-teal-300 cursor-pointer"
                  >
                    + Tambah
                  </button>
                </div>

                {captionClips.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-2">
                    Belum ada caption. Gunakan Whisper lokal, dikte mic, atau impor file SRT.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {captionClips.map((cc) => (
                      <div
                        key={cc.id}
                        className={`p-2 rounded-md border transition-colors ${
                          selectedClip?.id === cc.id
                            ? 'bg-[#1D2432] border-teal-500/60'
                            : 'bg-[#171B24] border-[#252D3D]'
                        }`}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <button
                            type="button"
                            onClick={() => onSeek(cc.start)}
                            className="text-[10px] font-mono-tabular text-teal-400 hover:underline cursor-pointer"
                          >
                            {formatTimecode(cc.start)} – {formatTimecode(cc.start + cc.duration)}
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteClip(cc.id)}
                            title="Hapus caption"
                            className="text-slate-500 hover:text-rose-400 cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                        <textarea
                          rows={2}
                          value={cc.text}
                          onChange={(e) => onUpdateClip(cc.id, { text: e.target.value, name: e.target.value.slice(0, 24) })}
                          className="w-full bg-[#10131A] border border-[#252D3D] rounded px-2 py-1 text-[11px] text-slate-200 outline-none focus:border-teal-500 resize-none"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* AUDIO TAB */}
          {activeTab === 'audio' && (
            <div className="space-y-4">
              <div className="space-y-2">
                <button
                  type="button"
                  onClick={handleToggleVoiceover}
                  className={`w-full py-2.5 px-3 rounded-md font-semibold text-xs flex items-center justify-center gap-2 transition-colors cursor-pointer ${
                    isRecordingVo
                      ? 'bg-rose-500 hover:bg-rose-400 text-white'
                      : 'bg-teal-500 hover:bg-teal-400 text-[#0B0D11]'
                  }`}
                >
                  {isRecordingVo ? (
                    <>
                      <Square className="w-3.5 h-3.5 fill-current" />
                      <span className="font-mono-tabular">Berhenti ({formatTimecode(voSeconds)})</span>
                    </>
                  ) : (
                    <>
                      <Mic className="w-3.5 h-3.5" />
                      <span>Rekam Voiceover</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-md border border-[#2A3140] hover:bg-[#1A1E28] text-xs text-slate-300 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Unggah Musik / MP3</span>
                </button>
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-medium text-slate-400">Efek Suara & Beat Bawaan</h3>
                <div className="space-y-1.5">
                  {SFX_PRESETS.map((sfx) => (
                    <div
                      key={sfx.id}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(
                          'application/x-mafazaklip',
                          JSON.stringify({ kind: 'sfx', id: sfx.id })
                        );
                        e.dataTransfer.effectAllowed = 'copy';
                      }}
                      className="flex items-center justify-between gap-2 p-2 rounded-md bg-[#171B24] border border-[#252D3D] hover:border-[#344057] cursor-grab active:cursor-grabbing"
                    >
                      <button
                        type="button"
                        onClick={() => onPreviewSfx(sfx)}
                        title="Dengarkan"
                        className="w-7 h-7 rounded-md bg-[#222938] hover:bg-teal-500 hover:text-[#0B0D11] text-slate-300 flex items-center justify-center shrink-0 transition-colors cursor-pointer"
                      >
                        <Play className="w-3 h-3 fill-current ml-0.5" />
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-slate-200 truncate">{sfx.name}</p>
                        <p className="text-[10px] text-slate-500 font-mono-tabular">
                          {sfx.category} · {sfx.duration.toFixed(1)}s
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => onAddSfxToTimeline(sfx)}
                        title="Tambahkan ke timeline"
                        className="p-1.5 rounded-md text-teal-400 hover:bg-teal-500/15 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TRANSITIONS TAB */}
          {activeTab === 'transitions' && (
            <div className="space-y-3">
              {!selectedVideo && (
                <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md px-2.5 py-2">
                  Pilih satu klip video di timeline terlebih dahulu untuk menerapkan transisi.
                </p>
              )}

              {selectedVideo && (
                <div className="space-y-2 pb-2.5 border-b border-[#1E2430]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-slate-400">Durasi Transisi</span>
                    <span className="font-mono-tabular text-teal-400">{selectedVideo.transitionDuration.toFixed(1)}s</span>
                  </div>
                  <input
                    type="range"
                    min={0.2}
                    max={2.0}
                    step={0.1}
                    value={selectedVideo.transitionDuration}
                    onChange={(e) => onUpdateClip(selectedVideo.id, { transitionDuration: Number(e.target.value) })}
                    className="studio-slider"
                  />
                  <button
                    type="button"
                    onClick={() => onApplyTransition(selectedVideo.transitionIn, true)}
                    className="w-full py-1.5 px-2 rounded-md border border-[#2A3140] text-[11px] text-slate-300 hover:bg-[#1A1E28] flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <Layers className="w-3 h-3" />
                    <span>Terapkan ke Semua Klip</span>
                  </button>
                </div>
              )}

              {/* Search Input */}
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={transitionQuery}
                  onChange={(e) => setTransitionQuery(e.target.value)}
                  placeholder="Cari transisi..."
                  className="w-full bg-[#171B24] border border-[#252D3D] focus:border-teal-500 rounded-md pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                />
              </div>

              {/* Category Filter Tabs */}
              <div className="flex flex-wrap gap-1">
                {TRANSITION_CATEGORIES.map((cat) => {
                  const active = transitionCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setTransitionCategory(cat.id)}
                      className={`px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                        active
                          ? 'bg-teal-500/20 text-teal-300 border border-teal-500/60'
                          : 'bg-[#171B24] text-slate-400 border border-[#252D3D] hover:text-slate-200 hover:border-[#39455D]'
                      }`}
                    >
                      {cat.label}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center justify-between text-[10px] text-slate-500">
                <span>{filteredTransitions.length} transisi</span>
                {transitionQuery && (
                  <button
                    type="button"
                    onClick={() => setTransitionQuery('')}
                    className="text-teal-400 hover:underline cursor-pointer"
                  >
                    Reset
                  </button>
                )}
              </div>

              {filteredTransitions.length === 0 ? (
                <p className="text-[11px] text-slate-500 py-4 text-center">
                  Transisi tidak ditemukan.
                </p>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  {filteredTransitions.map((tr) => {
                    const active = selectedVideo?.transitionIn === tr.id;
                    return (
                      <button
                        key={tr.id}
                        type="button"
                        onClick={() => onApplyTransition(tr.id, false)}
                        className={`group rounded-lg border overflow-hidden text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-500/15 border-teal-500 text-teal-300'
                            : 'bg-[#171B24] border-[#252D3D] hover:border-[#39455D] text-slate-200'
                        }`}
                      >
                        <div className="h-12 w-full relative overflow-hidden bg-[#0B0D11]">
                          <div
                            className="w-full h-full transition-transform duration-300 group-hover:scale-110"
                            style={{ background: tr.previewBg }}
                          />
                          {active && (
                            <span className="absolute inset-0 ring-1 ring-inset ring-teal-400/70 bg-teal-500/10" />
                          )}
                        </div>
                        <div className="p-1.5">
                          <p className="text-[11px] font-medium truncate">{tr.label}</p>
                          <p className="text-[10px] text-slate-500 truncate">{tr.desc}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* EFFECTS & FILTERS TAB */}
          {activeTab === 'effects' && (
            <div className="space-y-4">
              {!selectedVideo && (
                <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-md px-2.5 py-2">
                  Pilih satu klip video/gambar di timeline untuk menerapkan filter, efek, atau green screen.
                </p>
              )}

              {/* Quick Green Screen / Chroma Key Panel */}
              <div className="p-2.5 rounded-lg bg-[#171B24] border border-[#252D3D] space-y-2.5">
                <label className="flex items-center justify-between cursor-pointer">
                  <span className="text-xs font-semibold text-slate-200">Green Screen (Chroma Key)</span>
                  <input
                    type="checkbox"
                    disabled={!selectedVideo}
                    checked={selectedVideo?.chromaKey.enabled ?? false}
                    onChange={(e) => {
                      if (!selectedVideo) return;
                      onUpdateClip(selectedVideo.id, {
                        chromaKey: { ...selectedVideo.chromaKey, enabled: e.target.checked },
                      });
                    }}
                    className="accent-teal-500 w-3.5 h-3.5 cursor-pointer disabled:opacity-40"
                  />
                </label>

                {selectedVideo && selectedVideo.chromaKey.enabled && (
                  <div className="space-y-2">
                    <div className="grid grid-cols-6 gap-1.5">
                      {CHROMA_KEY_PRESETS.map((preset) => {
                        const active = selectedVideo.chromaKey.color.toLowerCase() === preset.color.toLowerCase();
                        return (
                          <button
                            key={preset.id}
                            type="button"
                            title={preset.label}
                            onClick={() =>
                              onUpdateClip(selectedVideo.id, {
                                chromaKey: { ...selectedVideo.chromaKey, color: preset.color },
                              })
                            }
                            className={`h-6 rounded border cursor-pointer ${
                              active ? 'border-teal-400 ring-1 ring-teal-400' : 'border-white/20 hover:border-white/50'
                            }`}
                            style={{ backgroundColor: preset.color }}
                          />
                        );
                      })}
                    </div>

                    <div className="flex items-center gap-2">
                      <input
                        type="color"
                        aria-label="Pilih warna screen"
                        value={selectedVideo.chromaKey.color}
                        onChange={(e) =>
                          onUpdateClip(selectedVideo.id, {
                            chromaKey: { ...selectedVideo.chromaKey, color: e.target.value.toUpperCase() },
                          })
                        }
                        className="studio-color w-8 h-6 shrink-0"
                      />
                      <span className="font-mono-tabular text-[11px] text-slate-300 flex-1 truncate">
                        {selectedVideo.chromaKey.color.toUpperCase()}
                      </span>
                      <button
                        type="button"
                        onClick={onToggleEyedropper}
                        className={`flex items-center gap-1 px-2 py-1 rounded border text-[11px] font-medium cursor-pointer ${
                          eyedropperActive
                            ? 'bg-teal-500 border-teal-400 text-[#0B0D11]'
                            : 'bg-[#12151C] border-[#2A3140] text-slate-200 hover:border-teal-500/70'
                        }`}
                      >
                        <Pipette className="w-3 h-3" />
                        <span>{eyedropperActive ? 'Aktif' : 'Pipet'}</span>
                      </button>
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Toleransi</span>
                        <span className="font-mono-tabular text-slate-200">{selectedVideo.chromaKey.tolerance}</span>
                      </div>
                      <input
                        type="range"
                        min={10}
                        max={150}
                        value={selectedVideo.chromaKey.tolerance}
                        onChange={(e) =>
                          onUpdateClip(selectedVideo.id, {
                            chromaKey: { ...selectedVideo.chromaKey, tolerance: Number(e.target.value) },
                          })
                        }
                        className="studio-slider"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Kehalusan Tepi</span>
                        <span className="font-mono-tabular text-slate-200">{selectedVideo.chromaKey.softness}</span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={100}
                        value={selectedVideo.chromaKey.softness}
                        onChange={(e) =>
                          onUpdateClip(selectedVideo.id, {
                            chromaKey: { ...selectedVideo.chromaKey, softness: Number(e.target.value) },
                          })
                        }
                        className="studio-slider"
                      />
                    </div>

                    <div className="space-y-1">
                      <div className="flex justify-between text-[10px] text-slate-400">
                        <span>Redam Pantulan</span>
                        <span className="font-mono-tabular text-slate-200">
                          {selectedVideo.chromaKey.spillSuppression ?? 0}%
                        </span>
                      </div>
                      <input
                        type="range"
                        min={0}
                        max={100}
                        value={selectedVideo.chromaKey.spillSuppression ?? 0}
                        onChange={(e) =>
                          onUpdateClip(selectedVideo.id, {
                            chromaKey: { ...selectedVideo.chromaKey, spillSuppression: Number(e.target.value) },
                          })
                        }
                        className="studio-slider"
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <h3 className="text-[11px] font-medium text-slate-400">Filter Warna</h3>
                <div className="grid grid-cols-2 gap-2">
                  {FILTER_PRESETS.map((f) => {
                    const active = selectedVideo?.filterPreset === f.id;
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => onApplyFilter(f.id)}
                        className={`rounded-md overflow-hidden border text-left transition-colors cursor-pointer ${
                          active ? 'border-teal-500 ring-1 ring-teal-500' : 'border-[#252D3D] hover:border-[#3A465E]'
                        }`}
                      >
                        <div className="h-10 w-full" style={{ background: f.previewGradient }} />
                        <div className="px-2 py-1.5 bg-[#171B24]">
                          <p className="text-[11px] text-slate-200 truncate">{f.label}</p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-[11px] font-medium text-slate-400">Efek Video Real-Time</h3>
                  {selectedVideo && selectedVideo.effect !== 'none' && (
                    <button
                      type="button"
                      onClick={() => onApplyEffect('none')}
                      className="text-[10px] text-teal-400 hover:underline cursor-pointer"
                    >
                      Matikan Efek
                    </button>
                  )}
                </div>

                {selectedVideo && selectedVideo.effect !== 'none' && (
                  <div className="p-2 rounded-md bg-[#171B24] border border-[#252D3D] space-y-1.5">
                    <div className="flex justify-between text-[11px]">
                      <span className="text-slate-300 truncate pr-2">
                        Intensitas ({EFFECT_CATALOG.find((e) => e.id === selectedVideo.effect)?.label || selectedVideo.effect})
                      </span>
                      <span className="font-mono-tabular text-teal-400 shrink-0">{selectedVideo.effectIntensity}%</span>
                    </div>
                    <input
                      type="range"
                      min={10}
                      max={100}
                      value={selectedVideo.effectIntensity}
                      onChange={(e) => onUpdateClip(selectedVideo.id, { effectIntensity: Number(e.target.value) })}
                      className="studio-slider"
                    />
                  </div>
                )}

                {/* Search Input */}
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={effectQuery}
                    onChange={(e) => setEffectQuery(e.target.value)}
                    placeholder="Cari efek..."
                    className="w-full bg-[#171B24] border border-[#252D3D] focus:border-teal-500 rounded-md pl-8 pr-2.5 py-1.5 text-xs text-slate-200 placeholder:text-slate-500 outline-none"
                  />
                </div>

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap gap-1">
                  {EFFECT_CATEGORIES.map((cat) => {
                    const active = effectCategory === cat.id;
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => setEffectCategory(cat.id)}
                        className={`px-2 py-1 rounded text-[10px] font-medium whitespace-nowrap transition-colors cursor-pointer ${
                          active
                            ? 'bg-teal-500/20 text-teal-300 border border-teal-500/60'
                            : 'bg-[#171B24] text-slate-400 border border-[#252D3D] hover:text-slate-200 hover:border-[#39455D]'
                        }`}
                      >
                        {cat.label}
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-500">
                  <span>{filteredEffects.length} efek</span>
                  {effectQuery && (
                    <button
                      type="button"
                      onClick={() => setEffectQuery('')}
                      className="text-teal-400 hover:underline cursor-pointer"
                    >
                      Reset
                    </button>
                  )}
                </div>

                {filteredEffects.length === 0 ? (
                  <p className="text-[11px] text-slate-500 py-4 text-center">
                    Efek tidak ditemukan.
                  </p>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    {filteredEffects.map((ef) => {
                      const active = selectedVideo?.effect === ef.id;
                      return (
                        <button
                          key={ef.id}
                          type="button"
                          onClick={() => onApplyEffect(ef.id)}
                          className={`group rounded-lg border overflow-hidden text-left transition-colors cursor-pointer ${
                            active
                              ? 'bg-teal-500/15 border-teal-500 text-teal-300'
                              : 'bg-[#171B24] border-[#252D3D] hover:border-[#39455D] text-slate-200'
                          }`}
                        >
                          <div className="h-12 w-full relative overflow-hidden bg-[#0B0D11]">
                            <div
                              className="w-full h-full transition-transform duration-300 group-hover:scale-110"
                              style={{ background: ef.previewBg }}
                            />
                            {active && (
                              <span className="absolute inset-0 ring-1 ring-inset ring-teal-400/70 bg-teal-500/10" />
                            )}
                          </div>
                          <div className="p-1.5">
                            <p className="text-[11px] font-medium truncate">{ef.label}</p>
                            <p className="text-[10px] text-slate-500 truncate">{ef.desc}</p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STICKERS TAB */}
          {activeTab === 'stickers' && (
            <div className="space-y-3">
              <h3 className="text-[11px] font-medium text-slate-400">Lencana & Label</h3>
              <div className="grid grid-cols-2 gap-2">
                {STICKER_PRESETS.filter((s) => s.badgeText).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        'application/x-mafazaklip',
                        JSON.stringify({ kind: 'sticker', id: st.id })
                      );
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onAddSticker(st)}
                    className="h-12 rounded-md bg-[#171B24] border border-[#252D3D] hover:border-teal-500/60 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <span
                      className="px-2.5 py-1 rounded text-[11px] font-extrabold tracking-wide"
                      style={{ backgroundColor: st.badgeBg, color: st.badgeColor }}
                    >
                      {st.badgeText}
                    </span>
                  </button>
                ))}
              </div>

              <h3 className="text-[11px] font-medium text-slate-400 pt-1">Emoji & Ikon</h3>
              <div className="grid grid-cols-4 gap-2">
                {STICKER_PRESETS.filter((s) => s.emoji).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    draggable
                    onDragStart={(e) => {
                      e.dataTransfer.setData(
                        'application/x-mafazaklip',
                        JSON.stringify({ kind: 'sticker', id: st.id })
                      );
                      e.dataTransfer.effectAllowed = 'copy';
                    }}
                    onClick={() => onAddSticker(st)}
                    title={st.label}
                    className="aspect-square rounded-md bg-[#171B24] border border-[#252D3D] hover:border-teal-500/60 text-2xl flex items-center justify-center transition-colors cursor-pointer"
                  >
                    {st.emoji}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
}
