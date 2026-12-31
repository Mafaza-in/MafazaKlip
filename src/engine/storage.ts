import { Clip, MediaAsset, MediaKind, ProjectSettings, TimelineMarker, TimelineTrack, TrackState } from '../types/editor';

const DB_NAME = 'klipstudio_local_db';
const DB_VERSION = 2;
const PROJECTS_STORE = 'projects';
const MEDIA_STORE = 'media_blobs';
const HISTORY_INDEX_KEY = 'history_';

export interface SavedDraft {
  settings: ProjectSettings;
  clips: Clip[];
  markers: TimelineMarker[];
  tracks?: TimelineTrack[];
  laneStates?: Record<string, TrackState>;
  savedAt: number;
}

export interface SavedProjectRecord {
  id: string;
  settings: ProjectSettings;
  clips: Clip[];
  markers: TimelineMarker[];
  tracks?: TimelineTrack[];
  laneStates?: Record<string, TrackState>;
  assetIds: string[];
  thumbnailDataUrl?: string;
  totalDuration: number;
  clipCount: number;
  createdAt: number;
  savedAt: number;
  exported?: boolean;
}

interface StoredMediaRecord {
  id: string;
  name: string;
  kind: MediaKind;
  duration: number;
  width?: number;
  height?: number;
  thumbnailUrl?: string;
  waveform?: number[];
  mimeType?: string;
  fileSize?: number;
  blob: Blob;
}

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(PROJECTS_STORE)) {
        db.createObjectStore(PROJECTS_STORE);
      }
      if (!db.objectStoreNames.contains(MEDIA_STORE)) {
        db.createObjectStore(MEDIA_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

// Keep backward-compatible active draft helpers
export async function saveDraftLocally(draft: SavedDraft): Promise<void> {
  try {
    const db = await openDb();
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readwrite');
      tx.objectStore(PROJECTS_STORE).put(draft, 'active_project');
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    db.close();
  } catch {
    // Graceful fallback
  }
}

export async function loadDraftLocally(): Promise<SavedDraft | null> {
  try {
    const db = await openDb();
    const res = await new Promise<SavedDraft | null>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE).get('active_project');
      req.onsuccess = () => resolve((req.result as SavedDraft) || null);
      req.onerror = () => reject(req.error);
    });
    db.close();
    return res;
  } catch {
    return null;
  }
}

export async function saveProjectToHistory(
  record: SavedProjectRecord,
  mediaAssets: MediaAsset[]
): Promise<void> {
  const db = await openDb();
  try {
    // Collect only uploaded non-procedural, non-SFX assets that have a Blob
    const referencedSet = new Set(record.assetIds);
    const blobsToSave: StoredMediaRecord[] = [];
    for (const asset of mediaAssets) {
      if (!referencedSet.has(asset.id)) continue;
      if (asset.kind === 'procedural' || asset.isSfx) continue;
      if (!asset.blob) continue;
      blobsToSave.push({
        id: asset.id,
        name: asset.name,
        kind: asset.kind,
        duration: asset.duration,
        width: asset.width,
        height: asset.height,
        thumbnailUrl: asset.thumbnailUrl,
        waveform: asset.waveform,
        mimeType: asset.mimeType,
        fileSize: asset.fileSize,
        blob: asset.blob,
      });
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction([PROJECTS_STORE, MEDIA_STORE], 'readwrite');
      const mediaStore = tx.objectStore(MEDIA_STORE);
      for (const m of blobsToSave) {
        mediaStore.put(m, m.id);
      }
      tx.objectStore(PROJECTS_STORE).put(record, `${HISTORY_INDEX_KEY}${record.id}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error || new Error('Gagal menyimpan proyek ke riwayat browser.'));
    });
  } finally {
    db.close();
  }
}

export async function listProjectHistory(): Promise<SavedProjectRecord[]> {
  try {
    const db = await openDb();
    try {
      const records = await new Promise<SavedProjectRecord[]>((resolve, reject) => {
        const tx = db.transaction(PROJECTS_STORE, 'readonly');
        const store = tx.objectStore(PROJECTS_STORE);
        const req = store.openCursor();
        const found: SavedProjectRecord[] = [];
        req.onsuccess = () => {
          const cursor = req.result;
          if (!cursor) {
            resolve(found);
            return;
          }
          if (typeof cursor.key === 'string' && cursor.key.startsWith(HISTORY_INDEX_KEY)) {
            found.push(cursor.value as SavedProjectRecord);
          }
          cursor.continue();
        };
        req.onerror = () => reject(req.error);
      });
      return records.sort((a, b) => b.savedAt - a.savedAt);
    } finally {
      db.close();
    }
  } catch {
    return [];
  }
}

export async function loadProjectFromHistory(
  id: string
): Promise<{ record: SavedProjectRecord; assets: MediaAsset[] } | null> {
  const db = await openDb();
  try {
    const record = await new Promise<SavedProjectRecord | null>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE).get(`${HISTORY_INDEX_KEY}${id}`);
      req.onsuccess = () => resolve((req.result as SavedProjectRecord) || null);
      req.onerror = () => reject(req.error);
    });
    if (!record) return null;

    const restoredAssets: MediaAsset[] = [];
    for (const assetId of record.assetIds || []) {
      const stored = await new Promise<StoredMediaRecord | null>((resolve, reject) => {
        const tx = db.transaction(MEDIA_STORE, 'readonly');
        const req = tx.objectStore(MEDIA_STORE).get(assetId);
        req.onsuccess = () => resolve((req.result as StoredMediaRecord) || null);
        req.onerror = () => reject(req.error);
      });
      if (stored && stored.blob) {
        const url = URL.createObjectURL(stored.blob);
        restoredAssets.push({
          id: stored.id,
          name: stored.name,
          kind: stored.kind,
          url,
          duration: stored.duration,
          width: stored.width,
          height: stored.height,
          thumbnailUrl: stored.kind === 'image' ? url : stored.thumbnailUrl,
          waveform: stored.waveform,
          mimeType: stored.mimeType,
          fileSize: stored.fileSize,
          blob: stored.blob,
        });
      }
    }

    return { record, assets: restoredAssets };
  } finally {
    db.close();
  }
}

export async function deleteProjectFromHistory(id: string): Promise<void> {
  const db = await openDb();
  try {
    // Delete the project record
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readwrite');
      tx.objectStore(PROJECTS_STORE).delete(`${HISTORY_INDEX_KEY}${id}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });

    // Garbage-collect unreferenced media blobs
    const remaining = await new Promise<SavedProjectRecord[]>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE).openCursor();
      const found: SavedProjectRecord[] = [];
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) {
          resolve(found);
          return;
        }
        if (typeof cursor.key === 'string' && cursor.key.startsWith(HISTORY_INDEX_KEY)) {
          found.push(cursor.value as SavedProjectRecord);
        }
        cursor.continue();
      };
      req.onerror = () => reject(req.error);
    });

    const usedIds = new Set<string>();
    for (const p of remaining) {
      for (const aid of p.assetIds || []) usedIds.add(aid);
    }

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(MEDIA_STORE, 'readwrite');
      const store = tx.objectStore(MEDIA_STORE);
      const req = store.openKeyCursor();
      req.onsuccess = () => {
        const cursor = req.result;
        if (!cursor) return;
        const key = String(cursor.key);
        if (!usedIds.has(key)) {
          store.delete(cursor.key);
        }
        cursor.continue();
      };
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
}

export async function duplicateProjectInHistory(id: string): Promise<SavedProjectRecord | null> {
  const db = await openDb();
  try {
    const existing = await new Promise<SavedProjectRecord | null>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readonly');
      const req = tx.objectStore(PROJECTS_STORE).get(`${HISTORY_INDEX_KEY}${id}`);
      req.onsuccess = () => resolve((req.result as SavedProjectRecord) || null);
      req.onerror = () => reject(req.error);
    });
    if (!existing) return null;

    const now = Date.now();
    const copy: SavedProjectRecord = {
      ...existing,
      id: `proj_${now.toString(36)}_${Math.random().toString(36).slice(2, 6)}`,
      settings: {
        ...existing.settings,
        title: `${existing.settings.title} (Salinan)`,
      },
      createdAt: now,
      savedAt: now,
    };

    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction(PROJECTS_STORE, 'readwrite');
      tx.objectStore(PROJECTS_STORE).put(copy, `${HISTORY_INDEX_KEY}${copy.id}`);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
    return copy;
  } finally {
    db.close();
  }
}

export async function getStorageUsageEstimate(): Promise<{ usedBytes: number; quotaBytes: number } | null> {
  if (typeof navigator === 'undefined' || !navigator.storage?.estimate) return null;
  try {
    const est = await navigator.storage.estimate();
    return {
      usedBytes: est.usage ?? 0,
      quotaBytes: est.quota ?? 0,
    };
  } catch {
    return null;
  }
}
