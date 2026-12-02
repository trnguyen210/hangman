import React, { useEffect } from 'react';
import { Download, Play } from 'lucide-react';
import { getLevel, TOTAL_LEVELS, TOTAL_WORDS } from '../data/vocabulary';
import { getTotalCompletedCount } from '../game/engine';
import type { Strings } from '../game/i18n';
import type { UILang, UserProgress } from '../game/types';

interface TitleScreenProps {
  progress: UserProgress;
  strings: Strings;
  onStart: () => void;
  onToggleLang: (lang: UILang) => void;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
}

export const TitleScreen: React.FC<TitleScreenProps> = ({
  progress,
  strings,
  onStart,
  onToggleLang,
  canInstallPwa,
  onInstallPwa,
}) => {
  const totalDone = getTotalCompletedCount(progress);
  const currentLevel = getLevel(progress.currentLevel);
  const isReturning = totalDone > 0 || (progress.activeSession?.guessed.length ?? 0) > 0;

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onStart();
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onStart]);

  return (
    <main className="min-h-screen w-full bg-[#101b18] px-3 py-4 sm:px-6 sm:py-8 flex items-center justify-center">
      <div className="chalkboard-surface walnut-frame relative w-full max-w-4xl rounded-2xl border-[7px] sm:border-[10px] px-5 py-8 sm:px-12 sm:py-12 flex flex-col justify-between min-h-[min(640px,90vh)]">
        {/* Top utility row: single quiet language toggle */}
        <div className="flex items-center justify-between gap-4">
          <div className="text-xs font-mono tracking-wider text-[#9db7aa] tabular-nums">
            CAMBRIDGE A2–C2 · 80 LEVELS · 1,600 WORDS
          </div>
          <div
            className="inline-flex items-center rounded-lg bg-[#0d221c] p-0.5 border border-white/15"
            role="group"
            aria-label="Language"
          >
            <button
              type="button"
              onClick={() => onToggleLang('vi')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                progress.lang === 'vi'
                  ? 'bg-[#d6eddf] text-[#143227]'
                  : 'text-[#b7cec2] hover:text-white'
              }`}
            >
              VI
            </button>
            <button
              type="button"
              onClick={() => onToggleLang('en')}
              className={`px-2.5 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap ${
                progress.lang === 'en'
                  ? 'bg-[#d6eddf] text-[#143227]'
                  : 'text-[#b7cec2] hover:text-white'
              }`}
            >
              EN
            </button>
          </div>
        </div>

        {/* Centerpiece: Asymmetric chalk gallows + bespoke SVG title lockup */}
        <div className="my-8 grid grid-cols-1 md:grid-cols-12 items-center gap-8">
          <div className="md:col-span-5 flex justify-center">
            <svg
              viewBox="0 0 240 230"
              className="w-48 h-46 sm:w-60 sm:h-56"
              aria-hidden="true"
            >
              <g
                fill="none"
                stroke="#f4f6ed"
                strokeWidth="4.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M26 196 H214" />
                <path d="M62 196 V24 H158 V52" />
                <path d="M62 56 L94 24" />
                <circle cx="158" cy="74" r="20" stroke="#d6eddf" />
                <path d="M158 94 V142" stroke="#d6eddf" />
                <path d="M158 108 L132 128" stroke="#d6eddf" />
                <path d="M158 108 L184 128" stroke="#d6eddf" />
              </g>
              <g stroke="#9bd6aa" strokeWidth="3.5" strokeLinecap="round">
                <path d="M36 218 H62 M74 218 H100 M112 218 H138 M150 218 H176 M188 218 H214" />
              </g>
            </svg>
          </div>

          <div className="md:col-span-7 flex flex-col items-center md:items-start text-center md:text-left">
            {/* Bespoke inline SVG title lockup */}
            <svg
              viewBox="0 0 420 96"
              className="w-full max-w-[360px] h-auto"
              role="img"
              aria-label="Cambridge Hangman 80"
            >
              <text
                x="0"
                y="46"
                fill="#f4f6ed"
                fontFamily="Bricolage Grotesque, sans-serif"
                fontWeight="800"
                fontSize="44"
                letterSpacing="3"
              >
                HANGMAN 80
              </text>
              <line x1="0" y1="60" x2="290" y2="60" stroke="#9bd6aa" strokeWidth="2.5" strokeLinecap="round" />
              <text
                x="0"
                y="84"
                fill="#c2d9cc"
                fontFamily="Plus Jakarta Sans, sans-serif"
                fontWeight="600"
                fontSize="16"
                letterSpacing="1.5"
              >
                CAMBRIDGE VOCABULARY EDITION
              </text>
            </svg>

            <p className="mt-3 text-sm sm:text-base text-[#c7dbd0] max-w-md leading-relaxed">
              {strings.appSubtitle}
            </p>

            {/* Saved progress summary for returning learners */}
            <div className="mt-5 flex flex-wrap items-center justify-center md:justify-start gap-x-5 gap-y-2 text-xs sm:text-sm text-[#a9c1b5] font-mono tabular-nums">
              <span>
                {strings.levelLabel}{' '}
                <strong className="text-[#f4f6ed]">
                  {String(currentLevel.id).padStart(2, '0')}/{TOTAL_LEVELS}
                </strong>{' '}
                ({currentLevel.cefr})
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {strings.completedLabel}{' '}
                <strong className="text-[#9bd6aa]">
                  {totalDone}/{TOTAL_WORDS}
                </strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                {strings.scoreLabel}{' '}
                <strong className="text-[#f4f6ed]">{progress.score}</strong>
              </span>
            </div>

            {/* Primary CTA + optional Android/PWA install button */}
            <div className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-3">
              <button
                type="button"
                data-start="true"
                onClick={onStart}
                className="inline-flex items-center justify-center gap-2.5 min-h-[48px] px-7 py-3 rounded-xl bg-[#d6eddf] text-[#143227] font-bold text-base shadow-lg hover:bg-[#e5f5eb] active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#9bd6aa]"
              >
                <Play className="w-4 h-4 fill-current" />
                {isReturning ? strings.continuePlaying : strings.startPlaying}
              </button>

              {canInstallPwa && (
                <button
                  type="button"
                  onClick={onInstallPwa}
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] px-5 py-3 rounded-xl border border-white/25 bg-white/5 text-[#f4f6ed] font-semibold text-sm hover:bg-white/10 active:scale-[0.98] transition-all cursor-pointer whitespace-nowrap shrink-0"
                >
                  <Download className="w-4 h-4" />
                  {strings.installAndroidApp}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Clean single-line control hint in bottom safe margin */}
        <div className="pt-4 border-t border-white/10 text-center text-xs text-[#8ea99c] tracking-wide">
          {strings.controlsHint}
        </div>
      </div>
    </main>
  );
};
