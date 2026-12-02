import { TOTAL_LEVELS, WORDS_PER_LEVEL } from '../data/vocabulary';
import { createDefaultProgress, createWordSession, MAX_MISTAKES, todayIsoDate } from './engine';
import type { ActiveWordSession, MissedWordRecord, UILang, UserProgress } from './types';

export const STORAGE_KEY = 'cambridge_hangman_80_v2';
export const LEGACY_STORAGE_KEY = 'hangman_chalkboard_v2';

function sanitizeCompleted(raw: unknown): Record<number, number[]> {
  if (!raw || typeof raw !== 'object') return {};
  const result: Record<number, number[]> = {};
  for (const [k, v] of Object.entries(raw as Record<string, unknown>)) {
    const levelId = Number(k);
    if (!Number.isInteger(levelId) || levelId < 1 || levelId > TOTAL_LEVELS || !Array.isArray(v)) {
      continue;
    }
    const clean = [
      ...new Set(
        v
          .map((n) => Number(n))
          .filter((n) => Number.isInteger(n) && n >= 0 && n < WORDS_PER_LEVEL),
      ),
    ].sort((a, b) => a - b);
    if (clean.length > 0) {
      result[levelId] = clean;
    }
  }
  return result;
}

function sanitizeActiveSession(
  raw: unknown,
  fallbackLevel: number,
  fallbackWord: number,
): ActiveWordSession {
  if (!raw || typeof raw !== 'object') {
    return createWordSession(fallbackLevel, fallbackWord);
  }
  const obj = raw as Record<string, unknown>;
  const levelId = Number.isInteger(obj.levelId)
    ? Math.max(1, Math.min(TOTAL_LEVELS, obj.levelId as number))
    : fallbackLevel;
  const wordIndex = Number.isInteger(obj.wordIndex)
    ? Math.max(0, Math.min(WORDS_PER_LEVEL - 1, obj.wordIndex as number))
    : fallbackWord;
  const guessed = Array.isArray(obj.guessed)
    ? [...new Set(obj.guessed.filter((c): c is string => typeof c === 'string' && /^[A-Z]$/.test(c)))]
    : [];
  const mistakes = Number.isInteger(obj.mistakes)
    ? Math.max(0, Math.min(MAX_MISTAKES, obj.mistakes as number))
    : 0;
  const status = obj.status === 'won' || obj.status === 'lost' ? obj.status : 'playing';
  const hintUsed = Boolean(obj.hintUsed);
  return { levelId, wordIndex, guessed, mistakes, status, hintUsed };
}

function sanitizeMissedWords(raw: unknown): MissedWordRecord[] {
  if (!Array.isArray(raw)) return [];
  const clean: MissedWordRecord[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const obj = item as Record<string, unknown>;
    if (typeof obj.word !== 'string' || !/^[a-zA-Z]+$/.test(obj.word)) continue;
    const levelId = Number.isInteger(obj.levelId)
      ? Math.max(1, Math.min(TOTAL_LEVELS, obj.levelId as number))
      : 1;
    const wordIndex = Number.isInteger(obj.wordIndex)
      ? Math.max(0, Math.min(WORDS_PER_LEVEL - 1, obj.wordIndex as number))
      : 0;
    const wrongCount = Number.isInteger(obj.wrongCount) && (obj.wrongCount as number) > 0
      ? (obj.wrongCount as number)
      : 1;
    const lastMissedAt = typeof obj.lastMissedAt === 'string' ? obj.lastMissedAt : new Date().toISOString();
    clean.push({
      word: obj.word.toLowerCase(),
      levelId,
      wordIndex,
      wrongCount,
      lastMissedAt,
    });
  }
  return clean.slice(0, 200);
}

export function normalizeProgress(raw: unknown): UserProgress | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const defaults = createDefaultProgress();

  // Support migrating legacy hangman_chalkboard_v2 shape: { level, score, streak, completed }
  const currentLevelRaw = typeof obj.currentLevel === 'number' ? obj.currentLevel : obj.level;
  const currentLevel =
    typeof currentLevelRaw === 'number' && Number.isFinite(currentLevelRaw)
      ? Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(currentLevelRaw)))
      : 1;

  const currentWordIndex =
    typeof obj.currentWordIndex === 'number' && Number.isFinite(obj.currentWordIndex)
      ? Math.max(0, Math.min(WORDS_PER_LEVEL - 1, Math.floor(obj.currentWordIndex)))
      : 0;

  const completed = sanitizeCompleted(obj.completed);
  const score = typeof obj.score === 'number' && Number.isFinite(obj.score) && obj.score >= 0 ? Math.floor(obj.score) : 0;
  const streak = typeof obj.streak === 'number' && Number.isFinite(obj.streak) && obj.streak >= 0 ? Math.floor(obj.streak) : 0;
  const bestStreak =
    typeof obj.bestStreak === 'number' && Number.isFinite(obj.bestStreak)
      ? Math.max(streak, Math.floor(obj.bestStreak))
      : streak;

  const totalWins =
    typeof obj.totalWins === 'number' && Number.isFinite(obj.totalWins) && obj.totalWins >= 0
      ? Math.floor(obj.totalWins)
      : Object.values(completed).reduce((s, arr) => s + arr.length, 0);

  const totalAttempts =
    typeof obj.totalAttempts === 'number' && Number.isFinite(obj.totalAttempts)
      ? Math.max(totalWins, Math.floor(obj.totalAttempts))
      : totalWins;

  const profileName =
    typeof obj.profileName === 'string' && obj.profileName.trim().length > 0
      ? obj.profileName.trim().slice(0, 32)
      : defaults.profileName;

  const lang: UILang = obj.lang === 'en' || obj.lang === 'vi' ? obj.lang : defaults.lang;

  const bookmarkedWords = Array.isArray(obj.bookmarkedWords)
    ? [...new Set(obj.bookmarkedWords.filter((w): w is string => typeof w === 'string' && /^[a-zA-Z]+$/.test(w)).map((w) => w.toLowerCase()))]
    : [];

  const studyDays = Array.isArray(obj.studyDays)
    ? [...new Set(obj.studyDays.filter((d): d is string => typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)))]
    : [todayIsoDate()];

  return {
    version: 2,
    profileName,
    currentLevel,
    currentWordIndex,
    score,
    streak,
    bestStreak,
    totalAttempts,
    totalWins,
    completed,
    activeSession: sanitizeActiveSession(obj.activeSession, currentLevel, currentWordIndex),
    bookmarkedWords,
    missedWords: sanitizeMissedWords(obj.missedWords),
    soundEnabled: typeof obj.soundEnabled === 'boolean' ? obj.soundEnabled : true,
    autoSpeak: typeof obj.autoSpeak === 'boolean' ? obj.autoSpeak : false,
    lang,
    lastSavedAt: typeof obj.lastSavedAt === 'string' ? obj.lastSavedAt : new Date().toISOString(),
    studyDays: studyDays.length > 0 ? studyDays : [todayIsoDate()],
  };
}

export function loadProgressFromStorage(storage: Pick<Storage, 'getItem'> | null = typeof window !== 'undefined' ? window.localStorage : null): UserProgress {
  if (!storage) return createDefaultProgress();
  try {
    const v2Raw = storage.getItem(STORAGE_KEY);
    if (v2Raw) {
      const parsed = normalizeProgress(JSON.parse(v2Raw));
      if (parsed) return parsed;
    }
    const legacyRaw = storage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      const migrated = normalizeProgress(JSON.parse(legacyRaw));
      if (migrated) return migrated;
    }
  } catch {
    // Fallback safely to default progress if storage is malformed
  }
  return createDefaultProgress();
}

export function saveProgressToStorage(
  progress: UserProgress,
  storage: Pick<Storage, 'setItem'> | null = typeof window !== 'undefined' ? window.localStorage : null,
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(STORAGE_KEY, JSON.stringify(progress));
    return true;
  } catch {
    return false;
  }
}

export function serializeProgress(progress: UserProgress): string {
  return JSON.stringify(progress, null, 2);
}

export function parseImportedProgress(
  rawJson: string,
): { ok: true; data: UserProgress } | { ok: false; error: string } {
  const trimmed = rawJson.trim();
  if (!trimmed) {
    return { ok: false, error: 'Empty backup file.' };
  }
  try {
    const parsed = JSON.parse(trimmed);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      return { ok: false, error: 'Backup must be a JSON object.' };
    }
    const obj = parsed as Record<string, unknown>;
    const hasKnownKey =
      'currentLevel' in obj || 'level' in obj || 'completed' in obj || 'score' in obj;
    if (!hasKnownKey) {
      return { ok: false, error: 'Not a recognized Cambridge Hangman progress backup.' };
    }
    const normalized = normalizeProgress(obj);
    if (!normalized) {
      return { ok: false, error: 'Could not normalize progress data.' };
    }
    return { ok: true, data: normalized };
  } catch {
    return { ok: false, error: 'Invalid JSON syntax in backup file.' };
  }
}
