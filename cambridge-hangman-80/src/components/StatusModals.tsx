import React, { useState } from 'react';
import { Check, Copy, Play, RotateCcw, Trophy, X } from 'lucide-react';
import { TOTAL_LEVELS, TOTAL_WORDS } from '../data/vocabulary';
import type { Strings } from '../game/i18n';

const APK_COMMANDS = `npm install
npm install @capacitor/core @capacitor/cli @capacitor/android
npm run build
npx cap add android
npx cap sync android
cd android && ./gradlew assembleDebug`;

interface PauseModalProps {
  strings: Strings;
  score: number;
  streak: number;
  levelId: number;
  onResume: () => void;
  onRestartWord: () => void;
  onReturnTitle: () => void;
}

export const PauseModal: React.FC<PauseModalProps> = ({
  strings,
  score,
  streak,
  levelId,
  onResume,
  onRestartWord,
  onReturnTitle,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="pause-modal-title"
  >
    <div className="chalkboard-surface walnut-frame w-full max-w-sm rounded-2xl border-4 p-6 text-center">
      <h2 id="pause-modal-title" className="font-display text-2xl font-bold text-[#f4f6ed]">
        {strings.pauseTitle}
      </h2>

      <div className="mt-4 grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="rounded-lg border border-white/15 bg-white/5 py-2 px-1">
          <div className="text-[10px] text-[#9eb8aa]">{strings.levelLabel}</div>
          <div className="text-base font-bold text-[#f4f6ed]">{String(levelId).padStart(2, '0')}</div>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 py-2 px-1">
          <div className="text-[10px] text-[#9eb8aa]">{strings.scoreLabel}</div>
          <div className="text-base font-bold text-[#9bd6aa]">{score}</div>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 py-2 px-1">
          <div className="text-[10px] text-[#9eb8aa]">{strings.streakLabel}</div>
          <div className="text-base font-bold text-[#f4f6ed]">{streak}</div>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5">
        <button
          type="button"
          onClick={onResume}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-xl bg-[#d6eddf] text-[#143227] font-bold text-sm hover:bg-[#e5f5eb] cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          {strings.resumeBtn}
        </button>
        <button
          type="button"
          onClick={onRestartWord}
          className="inline-flex items-center justify-center gap-2 min-h-[44px] w-full rounded-xl border border-white/25 text-sm font-semibold text-[#f4f6ed] hover:bg-white/10 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          {strings.restartWord}
        </button>
        <button
          type="button"
          onClick={onReturnTitle}
          className="min-h-[42px] w-full rounded-xl text-xs font-semibold text-[#a9c1b5] hover:text-white cursor-pointer"
        >
          {strings.backToTitle}
        </button>
      </div>
    </div>
  </div>
);

interface LevelClearModalProps {
  strings: Strings;
  clearedLevelId: number;
  score: number;
  totalCompleted: number;
  allClear: boolean;
  onContinue: () => void;
}

export const LevelClearModal: React.FC<LevelClearModalProps> = ({
  strings,
  clearedLevelId,
  score,
  totalCompleted,
  allClear,
  onContinue,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="clear-modal-title"
  >
    <div className="chalkboard-surface walnut-frame w-full max-w-md rounded-2xl border-4 p-6 text-center">
      <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#9bd6aa]/20 text-[#9bd6aa]">
        <Trophy className="w-6 h-6" />
      </div>
      <h2 id="clear-modal-title" className="mt-3 font-display text-2xl font-bold text-[#f4f6ed]">
        {allClear ? strings.allClearTitle : strings.levelClearTitle}
      </h2>
      <p className="mt-2 text-sm text-[#c7dbd0]">
        {allClear ? strings.allClearDesc : strings.levelClearDesc}
      </p>

      <div className="mt-5 grid grid-cols-3 gap-2 font-mono tabular-nums">
        <div className="rounded-lg border border-white/15 bg-white/5 py-2.5">
          <div className="text-[10px] text-[#9eb8aa]">{strings.levelLabel}</div>
          <div className="text-base font-bold text-[#f4f6ed]">
            {String(clearedLevelId).padStart(2, '0')}/{TOTAL_LEVELS}
          </div>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 py-2.5">
          <div className="text-[10px] text-[#9eb8aa]">{strings.scoreLabel}</div>
          <div className="text-base font-bold text-[#9bd6aa]">{score}</div>
        </div>
        <div className="rounded-lg border border-white/15 bg-white/5 py-2.5">
          <div className="text-[10px] text-[#9eb8aa]">{strings.completedLabel}</div>
          <div className="text-base font-bold text-[#f4f6ed]">
            {totalCompleted}/{TOTAL_WORDS}
          </div>
        </div>
      </div>

      <button
        type="button"
        data-start="true"
        onClick={onContinue}
        className="mt-6 inline-flex items-center justify-center gap-2 min-h-[46px] w-full rounded-xl bg-[#d6eddf] text-[#143227] font-bold text-sm hover:bg-[#e5f5eb] cursor-pointer"
      >
        {allClear ? strings.resumeBtn : strings.nextLevel}
      </button>
    </div>
  </div>
);

interface ResetConfirmModalProps {
  strings: Strings;
  onConfirm: () => void;
  onCancel: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  strings,
  onConfirm,
  onCancel,
}) => (
  <div
    className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
    role="dialog"
    aria-modal="true"
    aria-labelledby="reset-modal-title"
  >
    <div className="chalkboard-surface walnut-frame w-full max-w-sm rounded-2xl border-4 p-6">
      <h2 id="reset-modal-title" className="font-display text-lg font-bold text-[#f4f6ed]">
        {strings.resetConfirmTitle}
      </h2>
      <p className="mt-2 text-sm text-[#c7dbd0] leading-relaxed">{strings.resetConfirmDesc}</p>
      <div className="mt-5 flex items-center justify-end gap-2.5">
        <button
          type="button"
          onClick={onCancel}
          className="min-h-[42px] px-4 rounded-xl border border-white/25 text-xs font-semibold text-[#f4f6ed] hover:bg-white/10 cursor-pointer"
        >
          {strings.cancelBtn}
        </button>
        <button
          type="button"
          onClick={onConfirm}
          className="min-h-[42px] px-4 rounded-xl bg-[#c95353] text-white text-xs font-bold hover:bg-[#d86262] cursor-pointer"
        >
          {strings.confirmResetBtn}
        </button>
      </div>
    </div>
  </div>
);

interface ApkGuideModalProps {
  strings: Strings;
  onClose: () => void;
}

export const ApkGuideModal: React.FC<ApkGuideModalProps> = ({ strings, onClose }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(APK_COMMANDS);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard unavailability in headless contexts
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="apk-guide-title"
    >
      <div className="chalkboard-surface walnut-frame w-full max-w-lg rounded-2xl border-4 p-6">
        <div className="flex items-center justify-between gap-4">
          <h2 id="apk-guide-title" className="font-display text-lg font-bold text-[#f4f6ed]">
            {strings.apkGuideTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={strings.apkGuideClose}
            className="inline-flex items-center justify-center min-w-[36px] min-h-[36px] rounded-lg border border-white/15 text-[#c7dbd0] hover:bg-white/10 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="mt-2 text-xs sm:text-sm text-[#c7dbd0] leading-relaxed">
          {strings.apkDesc}
        </p>

        <div className="mt-4 relative rounded-xl border border-white/15 bg-[#0c1c17] p-3.5">
          <pre className="overflow-x-auto font-mono text-xs text-[#c7f0d2] leading-relaxed">
            {APK_COMMANDS}
          </pre>
          <button
            type="button"
            onClick={handleCopy}
            className="mt-3 inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-lg bg-white/10 text-xs font-semibold text-[#f4f6ed] hover:bg-white/18 cursor-pointer"
          >
            {copied ? <Check className="w-3.5 h-3.5 text-[#9bd6aa]" /> : <Copy className="w-3.5 h-3.5" />}
            {copied ? 'Copied' : 'Copy commands'}
          </button>
        </div>

        <p className="mt-3 text-xs text-[#9eb8aa]">
          Output APK: <code className="font-mono text-[#d5f5de]">android/app/build/outputs/apk/debug/app-debug.apk</code>
        </p>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] px-5 rounded-xl bg-[#d6eddf] text-[#143227] text-xs font-bold hover:bg-[#e5f5eb] cursor-pointer"
          >
            {strings.apkGuideClose}
          </button>
        </div>
      </div>
    </div>
  );
};
