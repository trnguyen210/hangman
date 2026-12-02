import type { CEFRLevel, GameLevel, RawWordTuple, VocabWord } from './types';
import { VOCAB_A2 } from './vocabA2';
import { VOCAB_B1 } from './vocabB1';
import { VOCAB_B2 } from './vocabB2';
import { VOCAB_C1 } from './vocabC1';
import { VOCAB_C2_PART1 } from './vocabC2Part1';
import { VOCAB_C2_PART2 } from './vocabC2Part2';

export const WORDS_PER_LEVEL = 20;
export const TOTAL_LEVELS = 80;
export const TOTAL_WORDS = WORDS_PER_LEVEL * TOTAL_LEVELS;

export interface CEFRStageMeta {
  cefr: CEFRLevel;
  labelEn: string;
  labelVi: string;
  startLevel: number;
  endLevel: number;
  wordCount: number;
}

export const CEFR_STAGES: readonly CEFRStageMeta[] = [
  { cefr: 'A2', labelEn: 'Elementary', labelVi: 'Sơ cấp', startLevel: 1, endLevel: 10, wordCount: 200 },
  { cefr: 'B1', labelEn: 'Intermediate', labelVi: 'Trung cấp', startLevel: 11, endLevel: 20, wordCount: 200 },
  { cefr: 'B2', labelEn: 'Upper-Intermediate', labelVi: 'Trung cao cấp', startLevel: 21, endLevel: 35, wordCount: 300 },
  { cefr: 'C1', labelEn: 'Advanced', labelVi: 'Cao cấp', startLevel: 36, endLevel: 50, wordCount: 300 },
  { cefr: 'C2', labelEn: 'Proficiency', labelVi: 'Thành thạo', startLevel: 51, endLevel: 80, wordCount: 600 },
] as const;

function toVocabWords(tuples: RawWordTuple[], cefr: CEFRLevel): VocabWord[] {
  return tuples.map(([word, pos, definition, example, topic]) => ({
    word: word.toLowerCase(),
    pos,
    cefr,
    definition,
    example,
    topic,
  }));
}

const ALL_WORDS: VocabWord[] = [
  ...toVocabWords(VOCAB_A2, 'A2'),
  ...toVocabWords(VOCAB_B1, 'B1'),
  ...toVocabWords(VOCAB_B2, 'B2'),
  ...toVocabWords(VOCAB_C1, 'C1'),
  ...toVocabWords(VOCAB_C2_PART1, 'C2'),
  ...toVocabWords(VOCAB_C2_PART2, 'C2'),
];

export const LEVELS: GameLevel[] = Array.from({ length: TOTAL_LEVELS }, (_, i) => {
  const id = i + 1;
  const cefr: CEFRLevel =
    id <= 10 ? 'A2' : id <= 20 ? 'B1' : id <= 35 ? 'B2' : id <= 50 ? 'C1' : 'C2';
  const start = i * WORDS_PER_LEVEL;
  const words = ALL_WORDS.slice(start, start + WORDS_PER_LEVEL);
  return {
    id,
    cefr,
    title: `Level ${String(id).padStart(2, '0')}`,
    words,
  };
});

export function getLevel(levelId: number): GameLevel {
  const clamped = Math.max(1, Math.min(TOTAL_LEVELS, Math.floor(levelId)));
  return LEVELS[clamped - 1];
}

export function getWord(levelId: number, wordIndex: number): VocabWord {
  const level = getLevel(levelId);
  const clampedIdx = Math.max(0, Math.min(level.words.length - 1, Math.floor(wordIndex)));
  return level.words[clampedIdx];
}

export function getCambridgeUrl(word: string): string {
  return `https://dictionary.cambridge.org/dictionary/english/${encodeURIComponent(word.toLowerCase())}`;
}
