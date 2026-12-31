import { decodeAudioForWhisper } from './audioEngine';

export interface CaptionChunk {
  start: number;
  end: number;
  text: string;
}

export interface WhisperProgress {
  status: string;
  progress?: number; // 0..100
  file?: string;
}

type TranscriberFn = (
  audio: Float32Array,
  options?: Record<string, unknown>
) => Promise<{
  text?: string;
  chunks?: { timestamp: [number, number | null]; text: string }[];
}>;

let cachedPipeline: TranscriberFn | null = null;
let cachedModelId: string | null = null;

export async function transcribeMediaLocally(
  url: string,
  options: {
    modelId: string; // e.g. 'onnx-community/whisper-tiny' | 'onnx-community/whisper-base'
    language: 'indonesian' | 'english' | 'auto';
    mediaStart?: number;
    duration?: number;
    timelineOffset?: number;
    onProgress?: (p: WhisperProgress) => void;
  }
): Promise<CaptionChunk[]> {
  const { modelId, language, mediaStart = 0, duration, timelineOffset = 0, onProgress } = options;

  onProgress?.({ status: 'Mengekstrak audio dari klip...', progress: 5 });
  const pcm = await decodeAudioForWhisper(url, mediaStart, duration);
  if (!pcm || pcm.length < 1600) {
    throw new Error('Klip tidak memiliki data audio yang cukup untuk ditranskripsi.');
  }

  if (!cachedPipeline || cachedModelId !== modelId) {
    onProgress?.({ status: 'Memuat mesin Whisper lokal di browser...', progress: 12 });
    const transformers = await import('@huggingface/transformers');
    if (transformers.env) {
      transformers.env.allowLocalModels = false;
      transformers.env.useBrowserCache = true;
    }

    const pipe = await transformers.pipeline('automatic-speech-recognition', modelId, {
      dtype: 'q8',
      device: 'wasm',
      progress_callback: (data: { status?: string; progress?: number; file?: string }) => {
        if (data.status === 'progress' && typeof data.progress === 'number') {
          onProgress?.({
            status: `Mengunduh model lokal (${data.file ? data.file.split('/').pop() : 'ONNX'})...`,
            progress: Math.round(15 + data.progress * 0.65),
            file: data.file,
          });
        } else if (data.status === 'ready') {
          onProgress?.({ status: 'Model siap, memulai transkripsi...', progress: 82 });
        }
      },
    });
    cachedPipeline = pipe as unknown as TranscriberFn;
    cachedModelId = modelId;
  }

  onProgress?.({ status: 'Mengubah ucapan menjadi teks...', progress: 85 });

  const runOpts: Record<string, unknown> = {
    return_timestamps: true,
    chunk_length_s: 25,
    stride_length_s: 5,
    task: 'transcribe',
  };
  if (language !== 'auto') {
    runOpts.language = language;
  }

  const output = await cachedPipeline(pcm, runOpts);
  onProgress?.({ status: 'Menyusun segmen subtitle...', progress: 98 });

  const chunks: CaptionChunk[] = [];
  if (Array.isArray(output.chunks) && output.chunks.length > 0) {
    for (const c of output.chunks) {
      const txt = (c.text || '').trim();
      if (!txt) continue;
      const start = (c.timestamp?.[0] ?? 0) + timelineOffset;
      const rawEnd = c.timestamp?.[1];
      const end = (rawEnd !== null && rawEnd !== undefined ? rawEnd : (c.timestamp?.[0] ?? 0) + 2.5) + timelineOffset;
      if (end > start) {
        chunks.push({ start, end, text: txt });
      }
    }
  } else if (output.text && output.text.trim()) {
    const words = output.text.trim().split(/\s+/);
    const totalDur = duration || pcm.length / 16000;
    const perChunk = 6;
    const numChunks = Math.ceil(words.length / perChunk);
    const chunkDur = totalDur / Math.max(1, numChunks);
    for (let i = 0; i < numChunks; i++) {
      const slice = words.slice(i * perChunk, (i + 1) * perChunk).join(' ');
      if (!slice) continue;
      chunks.push({
        start: timelineOffset + i * chunkDur,
        end: timelineOffset + (i + 1) * chunkDur,
        text: slice,
      });
    }
  }

  onProgress?.({ status: 'Selesai', progress: 100 });
  return chunks;
}

interface SpeechRecognitionInstance {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((ev: SpeechRecognitionResultEventLike) => void) | null;
  onerror: ((ev: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

interface SpeechRecognitionResultEventLike {
  resultIndex: number;
  results: {
    length: number;
    [idx: number]: {
      isFinal: boolean;
      [alt: number]: { transcript: string };
    };
  };
}

export function isLiveSpeechSupported(): boolean {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  return Boolean(win.SpeechRecognition || win.webkitSpeechRecognition);
}

export function createLiveSpeechRecognizer(
  lang: 'id-ID' | 'en-US',
  onResult: (finalText: string, interimText: string) => void,
  onError: (msg: string) => void,
  onEnd: () => void
): { start: () => void; stop: () => void } | null {
  const win = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition?: new () => SpeechRecognitionInstance;
  };
  const Ctor = win.SpeechRecognition || win.webkitSpeechRecognition;
  if (!Ctor) return null;

  const rec = new Ctor();
  rec.lang = lang;
  rec.continuous = true;
  rec.interimResults = true;

  rec.onresult = (event) => {
    let interim = '';
    let finalText = '';
    for (let i = event.resultIndex; i < event.results.length; i++) {
      const t = event.results[i][0]?.transcript || '';
      if (event.results[i].isFinal) {
        finalText += t;
      } else {
        interim += t;
      }
    }
    onResult(finalText.trim(), interim.trim());
  };

  rec.onerror = (ev) => {
    if (ev.error === 'not-allowed') {
      onError('Izin mikrofon ditolak oleh browser.');
    } else if (ev.error !== 'aborted') {
      onError(`Deteksi suara berhenti: ${ev.error}`);
    }
  };

  rec.onend = () => onEnd();

  return {
    start: () => rec.start(),
    stop: () => rec.stop(),
  };
}
