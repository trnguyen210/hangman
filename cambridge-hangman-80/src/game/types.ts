export type AppScreen = 'title' | 'playing' | 'paused' | 'level_clear' | 'all_clear';

export type WorkspaceTab = 'play' | 'levels' | 'notebook' | 'profile';

export type WordStatus = 'playing' | 'won' | 'lost';

export type UILang = 'vi' | 'en';

export interface ActiveWordSession {
  levelId: number;
  wordIndex: number;
  guessed: string[];
  mistakes: number;
  status: WordStatus;
  hintUsed: boolean;
}

export interface MissedWordRecord {
  word: string;
  levelId: number;
  wordIndex: number;
  wrongCount: number;
  lastMissedAt: string;
}

export interface UserProgress {
  version: 2;
  profileName: string;
  currentLevel: number;
  currentWordIndex: number;
  score: number;
  streak: number;
  bestStreak: number;
  totalAttempts: number;
  totalWins: number;
  completed: Record<number, number[]>;
  activeSession: ActiveWordSession | null;
  bookmarkedWords: string[];
  missedWords: MissedWordRecord[];
  soundEnabled: boolean;
  autoSpeak: boolean;
  lang: UILang;
  lastSavedAt: string;
  studyDays: string[];
}
