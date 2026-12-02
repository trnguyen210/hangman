import test from 'node:test';
import assert from 'node:assert/strict';
import { LEVELS, TOTAL_LEVELS, TOTAL_WORDS, WORDS_PER_LEVEL, getCambridgeUrl } from './vocabulary';

test('vocabulary bank has exactly 80 levels with 20 words per level (1,600 total)', () => {
  assert.equal(LEVELS.length, TOTAL_LEVELS);
  assert.equal(TOTAL_LEVELS, 80);
  assert.equal(WORDS_PER_LEVEL, 20);
  assert.equal(TOTAL_WORDS, 1600);

  let count = 0;
  for (const level of LEVELS) {
    assert.equal(
      level.words.length,
      WORDS_PER_LEVEL,
      `Level ${level.id} expected ${WORDS_PER_LEVEL} words but found ${level.words.length}`,
    );
    count += level.words.length;
  }
  assert.equal(count, TOTAL_WORDS);
});

test('all 1,600 Cambridge words are unique, alphabetic A-Z, and have complete metadata', () => {
  const seen = new Map<string, number>();
  const duplicates: string[] = [];

  for (const level of LEVELS) {
    for (const item of level.words) {
      assert.match(item.word, /^[a-z]+$/, `Word "${item.word}" in Level ${level.id} must be lowercase letters only`);
      assert.ok(item.word.length >= 3, `Word "${item.word}" in Level ${level.id} is too short`);
      assert.ok(item.definition.trim().length >= 8, `Word "${item.word}" missing definition`);
      assert.ok(item.example.trim().length >= 8, `Word "${item.word}" missing example`);
      assert.ok(!item.definition.includes('Wait —'), `Word "${item.word}" contains placeholder definition`);
      assert.ok(!item.example.includes('Fix below'), `Word "${item.word}" contains placeholder example`);
      assert.equal(item.cefr, level.cefr, `Word "${item.word}" CEFR mismatch`);

      if (seen.has(item.word)) {
        duplicates.push(`${item.word} (L${seen.get(item.word)} & L${level.id})`);
      } else {
        seen.set(item.word, level.id);
      }
    }
  }

  assert.deepEqual(duplicates, [], `Found duplicate words: ${duplicates.join(', ')}`);
  assert.equal(seen.size, TOTAL_WORDS);
});

test('Cambridge Dictionary URL helper formats clean lowercase links', () => {
  assert.equal(
    getCambridgeUrl('Adventure'),
    'https://dictionary.cambridge.org/dictionary/english/adventure',
  );
});
