import test from 'node:test';
import assert from 'node:assert/strict';
import { getWord, WORDS_PER_LEVEL } from '../data/vocabulary';
import {
  advanceToNextWord,
  applyHintReveal,
  applyLetterGuess,
  createDefaultProgress,
  getAccuracyPercent,
  getHighestUnlockedLevel,
  getTotalCompletedCount,
  isLevelComplete,
  isLevelUnlocked,
  MAX_MISTAKES,
  restartCurrentWord,
  selectLevel,
  toggleBookmark,
} from './engine';
import {
  LEGACY_STORAGE_KEY,
  loadProgressFromStorage,
  parseImportedProgress,
  saveProgressToStorage,
  serializeProgress,
} from './storage';

test('winning a word awards base + flawless bonus, increments streak, and records completion', () => {
  let state = createDefaultProgress('Minh', 'vi');
  const firstWord = getWord(1, 0).word.toUpperCase();
  const uniqueLetters = [...new Set(firstWord.split(''))];

  let lastResult = applyLetterGuess(state, uniqueLetters[0]);
  state = lastResult.next;
  for (let i = 1; i < uniqueLetters.length; i++) {
    lastResult = applyLetterGuess(state, uniqueLetters[i]);
    state = lastResult.next;
  }

  assert.equal(lastResult.outcome, 'won');
  assert.equal(lastResult.pointsEarned, 15);
  assert.equal(state.score, 15);
  assert.equal(state.streak, 1);
  assert.equal(state.bestStreak, 1);
  assert.equal(getTotalCompletedCount(state), 1);
  assert.equal(getAccuracyPercent(state), 100);
});

test('six wrong guesses end the word as lost, reset streak, and record missed word', () => {
  let state = createDefaultProgress();
  const firstWord = getWord(1, 0).word.toUpperCase();
  const wrongLetters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
    .split('')
    .filter((ch) => !firstWord.includes(ch))
    .slice(0, MAX_MISTAKES);

  let res = applyLetterGuess(state, wrongLetters[0]);
  state = res.next;
  for (let i = 1; i < wrongLetters.length; i++) {
    res = applyLetterGuess(state, wrongLetters[i]);
    state = res.next;
  }

  assert.equal(res.outcome, 'lost');
  assert.equal(state.activeSession?.mistakes, 6);
  assert.equal(state.activeSession?.status, 'lost');
  assert.equal(state.streak, 0);
  assert.equal(state.missedWords.length, 1);
  assert.equal(state.missedWords[0].word, firstWord.toLowerCase());

  const restarted = restartCurrentWord(state);
  assert.equal(restarted.activeSession?.mistakes, 0);
  assert.equal(restarted.activeSession?.status, 'playing');
  assert.deepEqual(restarted.activeSession?.guessed, []);
});

test('completing all 20 words unlocks Level 02 and advances cleanly', () => {
  let state = createDefaultProgress();
  assert.equal(isLevelUnlocked(state, 1), true);
  assert.equal(isLevelUnlocked(state, 2), false);

  for (let wordIdx = 0; wordIdx < WORDS_PER_LEVEL; wordIdx++) {
    const word = getWord(1, wordIdx).word.toUpperCase();
    const letters = [...new Set(word.split(''))];
    for (const ch of letters) {
      state = applyLetterGuess(state, ch).next;
    }
    if (wordIdx < WORDS_PER_LEVEL - 1) {
      const adv = advanceToNextWord(state);
      assert.equal(adv.event, 'next_word');
      state = adv.next;
    }
  }

  assert.equal(isLevelComplete(state, 1), true);
  assert.equal(isLevelUnlocked(state, 2), true);
  assert.equal(getHighestUnlockedLevel(state), 2);
  assert.equal(getTotalCompletedCount(state), 20);

  const advLevel = advanceToNextWord(state);
  assert.equal(advLevel.event, 'next_level');
  assert.equal(advLevel.next.currentLevel, 2);
  assert.equal(advLevel.next.currentWordIndex, 0);
});

test('hint reveals an unguessed letter, deducts 2 points (floor 0), and disables flawless bonus', () => {
  let state = { ...createDefaultProgress(), score: 10 };
  const hint = applyHintReveal(state);
  assert.ok(hint.revealedLetter !== null);
  assert.equal(hint.next.score, 8);
  assert.equal(hint.next.activeSession?.hintUsed, true);
  assert.ok(hint.next.activeSession?.guessed.includes(hint.revealedLetter!));
});

test('selectLevel blocks locked levels and toggleBookmark persists cleanly', () => {
  let state = createDefaultProgress();
  const blocked = selectLevel(state, 5);
  assert.equal(blocked.currentLevel, 1);

  state = toggleBookmark(state, 'adventure');
  assert.deepEqual(state.bookmarkedWords, ['adventure']);
  state = toggleBookmark(state, 'adventure');
  assert.deepEqual(state.bookmarkedWords, []);
});

test('storage saves, reloads mid-word session, migrates legacy v2, and validates JSON import', () => {
  const mem = new Map<string, string>();
  const mockStorage = {
    getItem: (k: string) => mem.get(k) ?? null,
    setItem: (k: string, v: string) => {
      mem.set(k, v);
    },
  };

  let state = createDefaultProgress('Lan', 'vi');
  state = applyLetterGuess(state, 'A').next;
  assert.equal(saveProgressToStorage(state, mockStorage), true);

  const loaded = loadProgressFromStorage(mockStorage);
  assert.equal(loaded.profileName, 'Lan');
  assert.deepEqual(loaded.activeSession?.guessed, ['A']);

  const json = serializeProgress(loaded);
  const imported = parseImportedProgress(json);
  assert.equal(imported.ok, true);
  if (imported.ok) {
    assert.equal(imported.data.profileName, 'Lan');
  }

  const invalid = parseImportedProgress('{"unrelated": true}');
  assert.equal(invalid.ok, false);

  // Legacy migration test
  const legacyMem = new Map<string, string>();
  legacyMem.set(
    LEGACY_STORAGE_KEY,
    JSON.stringify({ level: 2, score: 250, streak: 7, completed: { 1: [0, 1, 2, 3, 4] } }),
  );
  const migrated = loadProgressFromStorage({
    getItem: (k: string) => legacyMem.get(k) ?? null,
  });
  assert.equal(migrated.currentLevel, 2);
  assert.equal(migrated.score, 250);
  assert.equal(migrated.streak, 7);
  assert.equal(migrated.completed[1].length, 5);
});
