import React from 'react';
import {
  ArrowRight,
  Bookmark,
  BookmarkCheck,
  Check,
  ExternalLink,
  Lightbulb,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { getCambridgeUrl, WORDS_PER_LEVEL } from '../data/vocabulary';
import type { VocabWord } from '../data/types';
import type { Strings } from '../game/i18n';
import type { ActiveWordSession } from '../game/types';
import { GallowsSvg } from './GallowsSvg';

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');

interface PlayArenaProps {
  word: VocabWord;
  session: ActiveWordSession;
  levelCompletedCount: number;
  isBookmarked: boolean;
  statusNote: string | null;
  strings: Strings;
  onGuess: (letter: string) => void;
  onHint: () => void;
  onRestart: () => void;
  onNext: () => void;
  onSpeak: () => void;
  onToggleBookmark: () => void;
}

function maskWordInExample(example: string, targetWord: string, reveal: boolean): string {
  if (reveal) return example;
  const escaped = targetWord.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const regex = new RegExp(`\\b${escaped}(?:s|es|ed|ing|d)?\\b`, 'gi');
  return example.replace(regex, '_____');
}

export const PlayArena: React.FC<PlayArenaProps> = ({
  word,
  session,
  levelCompletedCount,
  isBookmarked,
  statusNote,
  strings,
  onGuess,
  onHint,
  onRestart,
  onNext,
  onSpeak,
  onToggleBookmark,
}) => {
  const targetUpper = word.word.toUpperCase();
  const isEnded = session.status !== 'playing';
  const levelDone = levelCompletedCount >= WORDS_PER_LEVEL;
  const displayExample = maskWordInExample(word.example, word.word, isEnded);

  return (
    <section
      aria-label="Hangman Gameplay Stage"
      className="flex flex-col items-center justify-between w-full"
    >
      {/* Clean unboxed single-row metadata header */}
      <div className="w-full flex items-center justify-between gap-2 pb-2.5 border-b border-white/12">
        <div className="flex items-center gap-x-1.5 sm:gap-x-2 text-xs sm:text-sm text-[#b8cfc2] min-w-0 truncate">
          <span className="font-mono font-semibold text-[#f4f6ed] tabular-nums shrink-0">
            {strings.levelLabel} {String(session.levelId).padStart(2, '0')}
          </span>
          <span aria-hidden="true">·</span>
          <span className="font-semibold text-[#9bd6aa] shrink-0">{word.cefr}</span>
          <span aria-hidden="true">·</span>
          <span className="font-mono tabular-nums shrink-0">
            {String(session.wordIndex + 1).padStart(2, '0')}/{WORDS_PER_LEVEL}
          </span>
          <span className="hidden xs:inline sm:inline" aria-hidden="true">·</span>
          <span className="truncate">{word.topic}</span>
          <span className="hidden sm:inline" aria-hidden="true">·</span>
          <span className="hidden sm:inline text-[#dce9e1] shrink-0">{word.pos}</span>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onSpeak}
            aria-label={`${strings.listenBtn}: ${isEnded ? word.word : 'word'}`}
            disabled={!isEnded}
            title={isEnded ? strings.listenBtn : strings.cambridgeSource}
            className="inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border border-white/15 bg-white/5 text-xs font-medium text-[#dce9e1] hover:bg-white/12 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <Volume2 className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{strings.listenBtn}</span>
          </button>

          <button
            type="button"
            onClick={onToggleBookmark}
            aria-label={isBookmarked ? strings.bookmarkedBtn : strings.bookmarkBtn}
            aria-pressed={isBookmarked}
            className={`inline-flex items-center justify-center gap-1.5 min-w-[38px] min-h-[38px] px-2.5 sm:px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
              isBookmarked
                ? 'border-[#9bd6aa]/60 bg-[#9bd6aa]/15 text-[#c7f0d2]'
                : 'border-white/15 bg-white/5 text-[#dce9e1] hover:bg-white/12'
            }`}
          >
            {isBookmarked ? (
              <BookmarkCheck className="w-3.5 h-3.5" />
            ) : (
              <Bookmark className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">
              {isBookmarked ? strings.bookmarkedBtn : strings.bookmarkBtn}
            </span>
          </button>
        </div>
      </div>

      {/* Gallows + Cambridge Definition Clue */}
      <div className="w-full mt-3 sm:mt-4 grid grid-cols-1 md:grid-cols-12 items-center gap-2.5 md:gap-6">
        <div className="md:col-span-5 flex justify-center">
          <GallowsSvg
            mistakes={session.mistakes}
            status={session.status}
            livesLabel={strings.livesLabel}
          />
        </div>

        <div className="md:col-span-7 text-center md:text-left">
          <div className="text-[11px] font-medium tracking-wide text-[#98b5a7]">
            {strings.cambridgeSource}
            <span className="sm:hidden"> · {word.pos}</span>
          </div>
          <p className="mt-1 text-sm sm:text-lg font-medium text-[#f4f6ed] leading-snug sm:leading-relaxed">
            {word.definition}
          </p>
          <p className="mt-1.5 text-xs sm:text-sm italic text-[#a8c2b5] leading-snug sm:leading-relaxed">
            {strings.examplePrefix} {displayExample}
          </p>

          {isEnded && (
            <div className="mt-2.5 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <a
                href={getCambridgeUrl(word.word)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#9bd6aa] hover:text-[#c7f0d2] underline underline-offset-4"
              >
                {strings.openCambridge}: {word.word}
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            </div>
          )}
        </div>
      </div>

      {/* Word Letter Slots */}
      <div
        data-testid="word-slots"
        data-word-length={targetUpper.length}
        className="w-full my-3.5 sm:my-6 flex flex-wrap items-center justify-center gap-1.5 sm:gap-2.5"
        aria-live="polite"
      >
        {targetUpper.split('').map((ch, idx) => {
          const revealed = session.guessed.includes(ch) || isEnded;
          const missedReveal = isEnded && !session.guessed.includes(ch);
          return (
            <div
              key={`${session.levelId}-${session.wordIndex}-${idx}`}
              className={`flex items-center justify-center w-7 h-9 sm:w-10 sm:h-12 border-b-[2.5px] font-mono text-lg sm:text-2xl font-bold transition-colors ${
                missedReveal
                  ? 'border-[#f7a8a8] text-[#f7a8a8]'
                  : session.status === 'won'
                    ? 'border-[#9bd6aa] text-[#c7f0d2]'
                    : revealed
                      ? 'border-[#e8efe9] text-[#f4f6ed]'
                      : 'border-white/45 text-transparent'
              }`}
            >
              {revealed ? ch : '\u00A0'}
            </div>
          );
        })}
      </div>

      {/* Feedback Banner */}
      <div
        role="status"
        aria-live="polite"
        className={`min-h-[22px] mb-2.5 sm:mb-3 text-center text-xs sm:text-sm font-medium ${
          session.status === 'won'
            ? 'text-[#a5e6b6]'
            : session.status === 'lost'
              ? 'text-[#f7a8a8]'
              : 'text-[#b7cec2]'
        }`}
      >
        {session.status === 'won' ? (
          <span>
            {strings.promptWon} ({targetUpper})
          </span>
        ) : session.status === 'lost' ? (
          <span>
            {strings.promptLost} <strong className="font-mono">{targetUpper}</strong>
          </span>
        ) : (
          <span>{statusNote || strings.promptStart}</span>
        )}
      </div>

      {/* Tactile Chalkboard A-Z Keyboard */}
      <div
        role="group"
        aria-label="Letter Keyboard"
        className="w-full max-w-xl grid grid-cols-7 sm:grid-cols-9 gap-1.5 sm:gap-2 select-none"
      >
        {ALPHABET.map((letter) => {
          const alreadyPicked = session.guessed.includes(letter);
          const isHit = alreadyPicked && targetUpper.includes(letter);
          const isMiss = alreadyPicked && !targetUpper.includes(letter);
          const disabled = isEnded || alreadyPicked;

          return (
            <button
              key={letter}
              type="button"
              disabled={disabled}
              onClick={() => onGuess(letter)}
              aria-label={`Letter ${letter}${isHit ? ' (correct)' : isMiss ? ' (wrong)' : ''}`}
              className={`relative flex items-center justify-center min-h-[42px] sm:min-h-[44px] rounded-lg border font-mono text-sm sm:text-base font-bold transition-all active:scale-95 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#9bd6aa] ${
                isHit
                  ? 'bg-[#2c6b47] border-[#9bd6aa] text-[#f4f6ed] cursor-default'
                  : isMiss
                    ? 'bg-[#6b3434]/75 border-[#e89999]/40 text-white/55 cursor-default'
                    : isEnded
                      ? 'bg-white/5 border-white/12 text-white/35 cursor-not-allowed'
                      : 'bg-white/8 border-white/25 text-[#f4f6ed] hover:bg-white/18 cursor-pointer'
              }`}
            >
              <span>{letter}</span>
              {isHit && (
                <Check className="w-2.5 h-2.5 absolute top-1 right-1 text-[#b7f2c7]" aria-hidden="true" />
              )}
              {isMiss && (
                <X className="w-2.5 h-2.5 absolute top-1 right-1 text-[#f7baba]" aria-hidden="true" />
              )}
            </button>
          );
        })}
      </div>

      {/* Primary Action Strip */}
      <div className="mt-3.5 sm:mt-5 w-full flex flex-wrap items-center justify-center gap-2 sm:gap-2.5">
        <button
          type="button"
          onClick={onHint}
          disabled={isEnded}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl border border-white/25 bg-white/6 text-xs sm:text-sm font-semibold text-[#f4f6ed] hover:bg-white/14 disabled:opacity-35 disabled:cursor-not-allowed transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <Lightbulb className="w-4 h-4 text-[#f1d18a]" />
          {strings.hintBtn}
        </button>

        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[44px] px-3.5 sm:px-4 py-2 rounded-xl border border-white/25 bg-transparent text-xs sm:text-sm font-semibold text-[#dce9e1] hover:bg-white/10 transition-colors cursor-pointer whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-4 h-4" />
          {strings.restartWord}
        </button>

        <button
          type="button"
          onClick={onNext}
          className={`inline-flex items-center justify-center gap-1.5 min-h-[42px] sm:min-h-[44px] px-4 sm:px-5 py-2 rounded-xl font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap shrink-0 ${
            isEnded
              ? 'bg-[#d6eddf] text-[#143227] hover:bg-[#e5f5eb] shadow-md'
              : 'bg-white/12 text-[#b8cfc2] hover:bg-white/18'
          }`}
        >
          {levelDone && isEnded ? strings.nextLevel : strings.nextWord}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </section>
  );
};
