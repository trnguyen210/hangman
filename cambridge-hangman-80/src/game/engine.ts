import { getLevel, getWord, TOTAL_LEVELS, WORDS_PER_LEVEL } from '../data/vocabulary';
import type { ActiveWordSession, MissedWordRecord, UILang, UserProgress } from './types';

export const MAX_MISTAKES = 6;
export const BASE_WORD_POINTS = 10;
export const FLAWLESS_BONUS = 5;
export const HINT_COST = 2;

export function todayIsoDate(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function createWordSession(levelId: number, wordIndex: number): ActiveWordSession {
  const clampedLevel = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelId)));
  const clampedWord = Math.max(0, Math.min(WORDS_PER_LEVEL - 1, Math.floor(wordIndex)));
  return {
    levelId: clampedLevel,
    wordIndex: clampedWord,
    guessed: [],
    mistakes: 0,
    status: 'playing',
    hintUsed: false,
  };
}

export function createDefaultProgress(profileName = 'Learner', lang: UILang = 'vi'): UserProgress {
  const now = new Date();
  return {
    version: 2,
    profileName,
    currentLevel: 1,
    currentWordIndex: 0,
    score: 0,
    streak: 0,
    bestStreak: 0,
    totalAttempts: 0,
    totalWins: 0,
    completed: {},
    activeSession: createWordSession(1, 0),
    bookmarkedWords: [],
    missedWords: [],
    soundEnabled: true,
    autoSpeak: false,
    lang,
    lastSavedAt: now.toISOString(),
    studyDays: [todayIsoDate(now)],
  };
}

export function getLevelCompletedIndices(progress: UserProgress, levelId: number): number[] {
  return progress.completed[levelId] ?? [];
}

export function isLevelComplete(progress: UserProgress, levelId: number): boolean {
  return getLevelCompletedIndices(progress, levelId).length >= WORDS_PER_LEVEL;
}

export function isLevelUnlocked(progress: UserProgress, levelId: number): boolean {
  if (levelId <= 1) return true;
  if (levelId > TOTAL_LEVELS) return false;
  return isLevelComplete(progress, levelId - 1);
}

export function getHighestUnlockedLevel(progress: UserProgress): number {
  let highest = 1;
  for (let id = 2; id <= TOTAL_LEVELS; id++) {
    if (isLevelUnlocked(progress, id)) {
      highest = id;
    } else {
      break;
    }
  }
  return highest;
}

export function getTotalCompletedCount(progress: UserProgress): number {
  return Object.entries(progress.completed).reduce((sum, [lvlKey, arr]) => {
    const lvlId = Number(lvlKey);
    if (!Number.isInteger(lvlId) || lvlId < 1 || lvlId > TOTAL_LEVELS || !Array.isArray(arr)) {
      return sum;
    }
    const uniqueValid = new Set(arr.filter((idx) => Number.isInteger(idx) && idx >= 0 && idx < WORDS_PER_LEVEL));
    return sum + uniqueValid.size;
  }, 0);
}

export function getAccuracyPercent(progress: UserProgress): number {
  if (progress.totalAttempts <= 0) return 0;
  return Math.round((progress.totalWins / progress.totalAttempts) * 100);
}

export function getActiveSession(progress: UserProgress): ActiveWordSession {
  if (
    progress.activeSession &&
    progress.activeSession.levelId === progress.currentLevel &&
    progress.activeSession.wordIndex === progress.currentWordIndex
  ) {
    return progress.activeSession;
  }
  return createWordSession(progress.currentLevel, progress.currentWordIndex);
}

export function getNextUncompletedIndex(
  progress: UserProgress,
  levelId: number,
  afterIndex = -1,
): number {
  const doneSet = new Set(getLevelCompletedIndices(progress, levelId));
  for (let i = afterIndex + 1; i < WORDS_PER_LEVEL; i++) {
    if (!doneSet.has(i)) return i;
  }
  for (let i = 0; i <= Math.min(afterIndex, WORDS_PER_LEVEL - 1); i++) {
    if (!doneSet.has(i)) return i;
  }
  return Math.min(Math.max(0, afterIndex + 1), WORDS_PER_LEVEL - 1);
}

function recordStudyDay(days: string[], now: Date): string[] {
  const iso = todayIsoDate(now);
  if (days.includes(iso)) return days;
  return [...days.slice(-89), iso];
}

function upsertMissedWord(
  list: MissedWordRecord[],
  word: string,
  levelId: number,
  wordIndex: number,
  isoNow: string,
): MissedWordRecord[] {
  const lower = word.toLowerCase();
  const existing = list.find((item) => item.word === lower);
  if (existing) {
    return [
      { ...existing, wrongCount: existing.wrongCount + 1, lastMissedAt: isoNow },
      ...list.filter((item) => item.word !== lower),
    ];
  }
  return [
    { word: lower, levelId, wordIndex, wrongCount: 1, lastMissedAt: isoNow },
    ...list,
  ].slice(0, 200);
}

export interface GuessResult {
  next: UserProgress;
  outcome: 'ignored' | 'correct' | 'wrong' | 'won' | 'lost';
  levelJustCompleted: boolean;
  pointsEarned: number;
}

export function applyLetterGuess(
  progress: UserProgress,
  rawLetter: string,
  now = new Date(),
): GuessResult {
  const letter = rawLetter.trim().toUpperCase();
  if (!/^[A-Z]$/.test(letter)) {
    return { next: progress, outcome: 'ignored', levelJustCompleted: false, pointsEarned: 0 };
  }

  const session = getActiveSession(progress);
  if (session.status !== 'playing' || session.guessed.includes(letter)) {
    return { next: progress, outcome: 'ignored', levelJustCompleted: false, pointsEarned: 0 };
  }

  const vocab = getWord(session.levelId, session.wordIndex);
  const targetUpper = vocab.word.toUpperCase();
  const nextGuessed = [...session.guessed, letter];
  const isCorrect = targetUpper.includes(letter);
  const nextMistakes = isCorrect ? session.mistakes : session.mistakes + 1;
  const isoNow = now.toISOString();
  const nextStudyDays = recordStudyDay(progress.studyDays, now);

  const allRevealed = [...targetUpper].every((ch) => nextGuessed.includes(ch));

  if (allRevealed) {
    const prevLevelDone = isLevelComplete(progress, session.levelId);
    const prevDoneList = getLevelCompletedIndices(progress, session.levelId);
    const alreadyDone = prevDoneList.includes(session.wordIndex);
    const nextDoneList = alreadyDone ? prevDoneList : [...prevDoneList, session.wordIndex].sort((a, b) => a - b);
    const nextCompleted: Record<number, number[]> = {
      ...progress.completed,
      [session.levelId]: nextDoneList,
    };

    const pointsEarned =
      BASE_WORD_POINTS + (nextMistakes === 0 && !session.hintUsed ? FLAWLESS_BONUS : 0);
    const nextStreak = progress.streak + 1;
    const nextBestStreak = Math.max(progress.bestStreak, nextStreak);
    const nextSession: ActiveWordSession = {
      ...session,
      guessed: nextGuessed,
      mistakes: nextMistakes,
      status: 'won',
    };

    const nextProgress: UserProgress = {
      ...progress,
      score: progress.score + pointsEarned,
      streak: nextStreak,
      bestStreak: nextBestStreak,
      totalAttempts: progress.totalAttempts + 1,
      totalWins: progress.totalWins + 1,
      completed: nextCompleted,
      activeSession: nextSession,
      lastSavedAt: isoNow,
      studyDays: nextStudyDays,
    };

    const levelJustCompleted = !prevLevelDone && isLevelComplete(nextProgress, session.levelId);
    return {
      next: nextProgress,
      outcome: 'won',
      levelJustCompleted,
      pointsEarned,
    };
  }

  if (nextMistakes >= MAX_MISTAKES) {
    const nextSession: ActiveWordSession = {
      ...session,
      guessed: nextGuessed,
      mistakes: MAX_MISTAKES,
      status: 'lost',
    };

    const nextProgress: UserProgress = {
      ...progress,
      streak: 0,
      totalAttempts: progress.totalAttempts + 1,
      activeSession: nextSession,
      missedWords: upsertMissedWord(
        progress.missedWords,
        vocab.word,
        session.levelId,
        session.wordIndex,
        isoNow,
      ),
      lastSavedAt: isoNow,
      studyDays: nextStudyDays,
    };

    return {
      next: nextProgress,
      outcome: 'lost',
      levelJustCompleted: false,
      pointsEarned: 0,
    };
  }

  const nextSession: ActiveWordSession = {
    ...session,
    guessed: nextGuessed,
    mistakes: nextMistakes,
  };

  return {
    next: {
      ...progress,
      activeSession: nextSession,
      lastSavedAt: isoNow,
      studyDays: nextStudyDays,
    },
    outcome: isCorrect ? 'correct' : 'wrong',
    levelJustCompleted: false,
    pointsEarned: 0,
  };
}

export interface HintResult {
  next: UserProgress;
  revealedLetter: string | null;
  outcome: 'ignored' | 'hint' | 'won';
  levelJustCompleted: boolean;
}

export function applyHintReveal(progress: UserProgress, now = new Date()): HintResult {
  const session = getActiveSession(progress);
  if (session.status !== 'playing') {
    return { next: progress, revealedLetter: null, outcome: 'ignored', levelJustCompleted: false };
  }

  const vocab = getWord(session.levelId, session.wordIndex);
  const targetUpper = vocab.word.toUpperCase();
  const unguessed = [...new Set([...targetUpper].filter((ch) => !session.guessed.includes(ch)))];
  if (unguessed.length === 0) {
    return { next: progress, revealedLetter: null, outcome: 'ignored', levelJustCompleted: false };
  }

  const revealedLetter = unguessed[0];
  const penalized: UserProgress = {
    ...progress,
    score: Math.max(0, progress.score - HINT_COST),
    activeSession: {
      ...session,
      hintUsed: true,
    },
  };

  const result = applyLetterGuess(penalized, revealedLetter, now);
  return {
    next: result.next,
    revealedLetter,
    outcome: result.outcome === 'won' ? 'won' : 'hint',
    levelJustCompleted: result.levelJustCompleted,
  };
}

export function advanceToNextWord(
  progress: UserProgress,
  now = new Date(),
): { next: UserProgress; event: 'next_word' | 'next_level' | 'all_clear' | 'need_finish' } {
  const session = getActiveSession(progress);
  if (session.status === 'playing') {
    return { next: progress, event: 'need_finish' };
  }

  const isoNow = now.toISOString();
  const levelDone = isLevelComplete(progress, progress.currentLevel);

  if (levelDone) {
    if (progress.currentLevel < TOTAL_LEVELS) {
      const nextLevel = progress.currentLevel + 1;
      const nextWordIdx = getNextUncompletedIndex(progress, nextLevel, -1);
      return {
        next: {
          ...progress,
          currentLevel: nextLevel,
          currentWordIndex: nextWordIdx,
          activeSession: createWordSession(nextLevel, nextWordIdx),
          lastSavedAt: isoNow,
        },
        event: 'next_level',
      };
    }
    return { next: progress, event: 'all_clear' };
  }

  const nextWordIdx = getNextUncompletedIndex(progress, progress.currentLevel, progress.currentWordIndex);
  return {
    next: {
      ...progress,
      currentWordIndex: nextWordIdx,
      activeSession: createWordSession(progress.currentLevel, nextWordIdx),
      lastSavedAt: isoNow,
    },
    event: 'next_word',
  };
}

export function selectLevel(
  progress: UserProgress,
  levelId: number,
  wordIndex?: number,
  now = new Date(),
): UserProgress {
  const level = getLevel(levelId);
  if (!isLevelUnlocked(progress, level.id)) {
    return progress;
  }
  const targetIdx =
    typeof wordIndex === 'number'
      ? Math.max(0, Math.min(WORDS_PER_LEVEL - 1, wordIndex))
      : getNextUncompletedIndex(progress, level.id, -1);
  return {
    ...progress,
    currentLevel: level.id,
    currentWordIndex: targetIdx,
    activeSession: createWordSession(level.id, targetIdx),
    lastSavedAt: now.toISOString(),
  };
}

export function restartCurrentWord(progress: UserProgress, now = new Date()): UserProgress {
  return {
    ...progress,
    activeSession: createWordSession(progress.currentLevel, progress.currentWordIndex),
    lastSavedAt: now.toISOString(),
  };
}

export function toggleBookmark(progress: UserProgress, word: string, now = new Date()): UserProgress {
  const lower = word.toLowerCase();
  const exists = progress.bookmarkedWords.includes(lower);
  const nextBookmarks = exists
    ? progress.bookmarkedWords.filter((item) => item !== lower)
    : [lower, ...progress.bookmarkedWords];
  return {
    ...progress,
    bookmarkedWords: nextBookmarks,
    lastSavedAt: now.toISOString(),
  };
}

export function clearMissedWord(progress: UserProgress, word: string, now = new Date()): UserProgress {
  const lower = word.toLowerCase();
  return {
    ...progress,
    missedWords: progress.missedWords.filter((item) => item.word !== lower),
    lastSavedAt: now.toISOString(),
  };
}
