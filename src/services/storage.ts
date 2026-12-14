import {
  DEFAULT_USER_ID,
  SEED_DIARY_ENTRIES,
  SEED_GAMEPLAY_RECORDS,
} from '../data/seedData';
import { DiaryEntry, GameplayRecord } from '../types/humor';

const KEYS = {
  activeUser: 'humor_log_active_user_v1',
  gameplay: 'humor_log_gameplay_v1',
  diary: 'humor_log_diary_v1',
  initialized: 'humor_log_initialized_v2',
} as const;

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function writeJson<T>(key: string, value: T): void {
  window.localStorage.setItem(key, JSON.stringify(value));
}

export function ensureInitialized(): void {
  if (typeof window === 'undefined') return;
  const alreadyInitialized = window.localStorage.getItem(KEYS.initialized);
  if (!alreadyInitialized) {
    window.localStorage.setItem(KEYS.activeUser, DEFAULT_USER_ID);
    writeJson(KEYS.gameplay, SEED_GAMEPLAY_RECORDS);
    writeJson(KEYS.diary, SEED_DIARY_ENTRIES);
    window.localStorage.setItem(KEYS.initialized, 'true');
  }
}

export function getActiveUserId(): string {
  ensureInitialized();
  return window.localStorage.getItem(KEYS.activeUser) || DEFAULT_USER_ID;
}

// --- Gameplay Records (stored separately from Diary Entries) ---

export function getGameplayRecords(userId: string): GameplayRecord[] {
  ensureInitialized();
  const all = readJson<GameplayRecord[]>(KEYS.gameplay, []);
  return all
    .filter((r) => r.userId === userId)
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function saveGameplayRecord(record: GameplayRecord): GameplayRecord[] {
  ensureInitialized();
  const all = readJson<GameplayRecord[]>(KEYS.gameplay, []);
  const exists = all.some((r) => r.id === record.id);
  const updated = exists
    ? all.map((r) => (r.id === record.id ? record : r))
    : [record, ...all];
  writeJson(KEYS.gameplay, updated);
  return getGameplayRecords(record.userId);
}

export function deleteGameplayRecord(
  id: string,
  userId: string
): GameplayRecord[] {
  ensureInitialized();
  const all = readJson<GameplayRecord[]>(KEYS.gameplay, []);
  writeJson(
    KEYS.gameplay,
    all.filter((r) => r.id !== id)
  );
  return getGameplayRecords(userId);
}

// --- Humor Diary Entries (stored separately from Gameplay Records) ---

export function getDiaryEntries(userId: string): DiaryEntry[] {
  ensureInitialized();
  const all = readJson<DiaryEntry[]>(KEYS.diary, []);
  return all
    .filter((e) => e.userId === userId)
    .sort((a, b) => {
      if (b.date !== a.date) return b.date.localeCompare(a.date);
      return b.createdAt.localeCompare(a.createdAt);
    });
}

export function saveDiaryEntry(entry: DiaryEntry): DiaryEntry[] {
  ensureInitialized();
  const all = readJson<DiaryEntry[]>(KEYS.diary, []);
  const exists = all.some((e) => e.id === entry.id);
  const updated = exists
    ? all.map((e) => (e.id === entry.id ? entry : e))
    : [entry, ...all];
  writeJson(KEYS.diary, updated);
  return getDiaryEntries(entry.userId);
}

export function deleteDiaryEntry(id: string, userId: string): DiaryEntry[] {
  ensureInitialized();
  const all = readJson<DiaryEntry[]>(KEYS.diary, []);
  writeJson(
    KEYS.diary,
    all.filter((e) => e.id !== id)
  );
  return getDiaryEntries(userId);
}

export async function compressImageToDataUrl(
  file: File,
  maxDimension = 960
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const scale = Math.min(
          1,
          maxDimension / Math.max(img.width, img.height)
        );
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.82));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
