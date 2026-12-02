import React, { useState } from 'react';
import { Check, Lock } from 'lucide-react';
import { CEFR_STAGES, LEVELS, WORDS_PER_LEVEL } from '../data/vocabulary';
import type { CEFRLevel } from '../data/types';
import { getLevelCompletedIndices, isLevelComplete, isLevelUnlocked } from '../game/engine';
import type { Strings } from '../game/i18n';
import type { UserProgress } from '../game/types';

interface LevelMapProps {
  progress: UserProgress;
  strings: Strings;
  compactSidebar?: boolean;
  onSelectLevel: (levelId: number) => void;
}

export const LevelMap: React.FC<LevelMapProps> = ({
  progress,
  strings,
  compactSidebar = false,
  onSelectLevel,
}) => {
  const [cefrFilter, setCefrFilter] = useState<'ALL' | CEFRLevel>('ALL');

  const filteredLevels =
    cefrFilter === 'ALL' ? LEVELS : LEVELS.filter((lvl) => lvl.cefr === cefrFilter);

  const activeLevelDone = getLevelCompletedIndices(progress, progress.currentLevel).length;
  const activePct = Math.round((activeLevelDone / WORDS_PER_LEVEL) * 100);

  return (
    <section aria-label={strings.levelsTitle} className="w-full flex flex-col">
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h2 className="font-display text-base sm:text-lg font-bold text-[#f4f6ed]">
          {strings.levelsTitle}
        </h2>
        <span className="font-mono text-xs text-[#9bd6aa] tabular-nums">
          {strings.levelLabel} {String(progress.currentLevel).padStart(2, '0')}: {activeLevelDone}/
          {WORDS_PER_LEVEL}
        </span>
      </div>

      <p className="mt-1 text-xs text-[#9eb8aa]">{strings.levelsSubtitle}</p>

      {/* Current level progress meter */}
      <div className="mt-3 h-2 w-full rounded-full bg-white/12 overflow-hidden">
        <div
          className="h-full rounded-full bg-[#9bd6aa] transition-all duration-300"
          style={{ width: `${activePct}%` }}
        />
      </div>

      {/* CEFR stage filter segmented control */}
      <div
        className="mt-3.5 flex items-center gap-1 overflow-x-auto pb-1"
        role="tablist"
        aria-label="CEFR Stage Filter"
      >
        <button
          type="button"
          role="tab"
          aria-selected={cefrFilter === 'ALL'}
          onClick={() => setCefrFilter('ALL')}
          className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            cefrFilter === 'ALL'
              ? 'bg-[#d6eddf] text-[#143227]'
              : 'bg-white/6 text-[#b7cec2] hover:bg-white/12'
          }`}
        >
          {strings.allStages} (80)
        </button>
        {CEFR_STAGES.map((stage) => (
          <button
            key={stage.cefr}
            type="button"
            role="tab"
            aria-selected={cefrFilter === stage.cefr}
            onClick={() => setCefrFilter(stage.cefr)}
            className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              cefrFilter === stage.cefr
                ? 'bg-[#d6eddf] text-[#143227]'
                : 'bg-white/6 text-[#b7cec2] hover:bg-white/12'
            }`}
          >
            {stage.cefr}
          </button>
        ))}
      </div>

      {/* 80-Level Grid */}
      <div
        className={`mt-3 grid gap-1.5 ${
          compactSidebar
            ? 'grid-cols-5 max-h-[404px] overflow-y-auto pr-1 pb-1'
            : 'grid-cols-4 sm:grid-cols-5 md:grid-cols-8 lg:grid-cols-10'
        }`}
      >
        {filteredLevels.map((lvl) => {
          const unlocked = isLevelUnlocked(progress, lvl.id);
          const done = isLevelComplete(progress, lvl.id);
          const solvedCount = getLevelCompletedIndices(progress, lvl.id).length;
          const isActive = lvl.id === progress.currentLevel;

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!unlocked}
              onClick={() => onSelectLevel(lvl.id)}
              title={
                unlocked
                  ? `${strings.levelLabel} ${String(lvl.id).padStart(2, '0')} (${lvl.cefr}) · ${solvedCount}/${WORDS_PER_LEVEL} ${strings.wordsCountUnit}`
                  : strings.unlockHint
              }
              aria-label={`${strings.levelLabel} ${String(lvl.id).padStart(2, '0')} ${lvl.cefr}, ${solvedCount} of ${WORDS_PER_LEVEL}${!unlocked ? ' locked' : ''}`}
              className={`relative flex flex-col items-center justify-center min-h-[52px] rounded-lg border px-1 py-1.5 transition-all tabular-nums ${
                isActive
                  ? 'bg-[#d6eddf] border-[#d6eddf] text-[#143227] font-bold shadow-sm cursor-pointer'
                  : done
                    ? 'bg-[#25553d]/70 border-[#9bd6aa]/60 text-[#d5f5de] hover:bg-[#2c6649] cursor-pointer'
                    : unlocked
                      ? 'bg-white/8 border-white/25 text-[#f4f6ed] hover:bg-white/16 cursor-pointer'
                      : 'bg-white/[0.03] border-white/10 text-white/35 cursor-not-allowed'
              }`}
            >
              <span className="font-mono text-xs sm:text-sm font-bold leading-none">
                {String(lvl.id).padStart(2, '0')}
              </span>
              <span
                className={`mt-1 text-[10px] leading-none font-mono ${
                  isActive ? 'text-[#1c4a38]' : unlocked ? 'text-[#9cb8aa]' : 'text-white/25'
                }`}
              >
                {unlocked ? `${solvedCount}/${WORDS_PER_LEVEL}` : lvl.cefr}
              </span>
              {done && !isActive && (
                <Check
                  className="w-3 h-3 absolute top-1 right-1 text-[#9bd6aa]"
                  aria-hidden="true"
                />
              )}
              {!unlocked && (
                <Lock
                  className="w-2.5 h-2.5 absolute top-1 right-1 text-white/30"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}
      </div>
    </section>
  );
};
