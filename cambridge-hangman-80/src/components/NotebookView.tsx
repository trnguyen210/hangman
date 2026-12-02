import React, { useMemo, useState } from 'react';
import { ExternalLink, Play, Trash2, Volume2 } from 'lucide-react';
import { getCambridgeUrl, LEVELS } from '../data/vocabulary';
import type { VocabWord } from '../data/types';
import { isLevelUnlocked } from '../game/engine';
import type { Strings } from '../game/i18n';
import type { UserProgress } from '../game/types';

interface NotebookViewProps {
  progress: UserProgress;
  strings: Strings;
  onPracticeWord: (levelId: number, wordIndex: number) => void;
  onRemoveMissed: (word: string) => void;
  onRemoveBookmark: (word: string) => void;
  onSpeak: (word: string) => void;
}

interface WordLookup {
  vocab: VocabWord;
  levelId: number;
  wordIndex: number;
}

export const NotebookView: React.FC<NotebookViewProps> = ({
  progress,
  strings,
  onPracticeWord,
  onRemoveMissed,
  onRemoveBookmark,
  onSpeak,
}) => {
  const [subTab, setSubTab] = useState<'missed' | 'saved'>('missed');

  const wordMap = useMemo(() => {
    const map = new Map<string, WordLookup>();
    for (const lvl of LEVELS) {
      lvl.words.forEach((vocab, idx) => {
        map.set(vocab.word.toLowerCase(), { vocab, levelId: lvl.id, wordIndex: idx });
      });
    }
    return map;
  }, []);

  return (
    <section aria-label={strings.notebookTitle} className="w-full">
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/12">
        <h2 className="font-display text-lg font-bold text-[#f4f6ed]">
          {strings.notebookTitle}
        </h2>

        <div
          className="inline-flex items-center rounded-lg bg-[#0d221c] p-0.5 border border-white/15"
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'missed'}
            onClick={() => setSubTab('missed')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'missed'
                ? 'bg-[#d6eddf] text-[#143227]'
                : 'text-[#b7cec2] hover:text-white'
            }`}
          >
            {strings.missedWordsTab} ({progress.missedWords.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={subTab === 'saved'}
            onClick={() => setSubTab('saved')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors whitespace-nowrap cursor-pointer ${
              subTab === 'saved'
                ? 'bg-[#d6eddf] text-[#143227]'
                : 'text-[#b7cec2] hover:text-white'
            }`}
          >
            {strings.savedWordsTab} ({progress.bookmarkedWords.length})
          </button>
        </div>
      </div>

      {subTab === 'missed' ? (
        progress.missedWords.length === 0 ? (
          <p className="mt-8 text-center text-sm text-[#9eb8aa] py-8">
            {strings.noMissedWords}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/10">
            {progress.missedWords.map((item) => {
              const info = wordMap.get(item.word);
              const unlocked = isLevelUnlocked(progress, item.levelId);
              return (
                <li
                  key={item.word}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <span className="font-mono text-base font-bold text-[#f4f6ed]">
                        {item.word.toUpperCase()}
                      </span>
                      <span className="text-xs text-[#9eb8aa] font-mono tabular-nums">
                        {strings.levelLabel} {String(item.levelId).padStart(2, '0')} ·{' '}
                        {info?.vocab.cefr ?? 'A2'} · {item.wrongCount} {strings.mistakesUnit}
                      </span>
                    </div>
                    {info && (
                      <p className="mt-1 text-xs sm:text-sm text-[#c7dbd0]">
                        {info.vocab.definition}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={() => onSpeak(item.word)}
                      aria-label={`${strings.listenBtn} ${item.word}`}
                      className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#dce9e1] hover:bg-white/12 cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" />
                    </button>
                    <a
                      href={getCambridgeUrl(item.word)}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`${strings.openCambridge} ${item.word}`}
                      className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#9bd6aa] hover:bg-white/12"
                    >
                      <ExternalLink className="w-4 h-4" />
                    </a>
                    {unlocked && (
                      <button
                        type="button"
                        onClick={() => onPracticeWord(item.levelId, item.wordIndex)}
                        className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#d6eddf] text-[#143227] text-xs font-bold hover:bg-[#e5f5eb] cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        {strings.practiceWord}
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => onRemoveMissed(item.word)}
                      aria-label={`${strings.removeItem} ${item.word}`}
                      className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#f7a8a8] hover:bg-white/12 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )
      ) : progress.bookmarkedWords.length === 0 ? (
        <p className="mt-8 text-center text-sm text-[#9eb8aa] py-8">
          {strings.noSavedWords}
        </p>
      ) : (
        <ul className="mt-4 divide-y divide-white/10">
          {progress.bookmarkedWords.map((word) => {
            const info = wordMap.get(word);
            const unlocked = info ? isLevelUnlocked(progress, info.levelId) : false;
            return (
              <li
                key={word}
                className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <span className="font-mono text-base font-bold text-[#f4f6ed]">
                      {word.toUpperCase()}
                    </span>
                    {info && (
                      <span className="text-xs text-[#9eb8aa] font-mono tabular-nums">
                        {strings.levelLabel} {String(info.levelId).padStart(2, '0')} ·{' '}
                        {info.vocab.cefr} · {info.vocab.pos}
                      </span>
                    )}
                  </div>
                  {info && (
                    <p className="mt-1 text-xs sm:text-sm text-[#c7dbd0]">
                      {info.vocab.definition}
                    </p>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => onSpeak(word)}
                    aria-label={`${strings.listenBtn} ${word}`}
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#dce9e1] hover:bg-white/12 cursor-pointer"
                  >
                    <Volume2 className="w-4 h-4" />
                  </button>
                  <a
                    href={getCambridgeUrl(word)}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`${strings.openCambridge} ${word}`}
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#9bd6aa] hover:bg-white/12"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                  {info && unlocked && (
                    <button
                      type="button"
                      onClick={() => onPracticeWord(info.levelId, info.wordIndex)}
                      className="inline-flex items-center gap-1.5 min-h-[40px] px-3 rounded-lg bg-[#d6eddf] text-[#143227] text-xs font-bold hover:bg-[#e5f5eb] cursor-pointer whitespace-nowrap"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      {strings.practiceWord}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onRemoveBookmark(word)}
                    aria-label={`${strings.removeItem} ${word}`}
                    className="inline-flex items-center justify-center min-w-[40px] min-h-[40px] rounded-lg border border-white/15 bg-white/5 text-[#f7a8a8] hover:bg-white/12 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
};
