import React, { useRef, useState } from 'react';
import {
  Download,
  RotateCcw,
  Save,
  Smartphone,
  Upload,
} from 'lucide-react';
import { TOTAL_LEVELS, TOTAL_WORDS } from '../data/vocabulary';
import {
  getAccuracyPercent,
  getHighestUnlockedLevel,
  getTotalCompletedCount,
} from '../game/engine';
import type { Strings } from '../game/i18n';
import type { UILang, UserProgress } from '../game/types';

interface ProfileApkViewProps {
  progress: UserProgress;
  strings: Strings;
  canInstallPwa: boolean;
  isInstalledPwa: boolean;
  isIOS: boolean;
  onUpdateName: (name: string) => void;
  onToggleSound: () => void;
  onToggleAutoSpeak: () => void;
  onChangeLang: (lang: UILang) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => { ok: boolean; message: string };
  onRequestReset: () => void;
  onInstallPwa: () => void;
  onOpenApkGuide: () => void;
}

export const ProfileApkView: React.FC<ProfileApkViewProps> = ({
  progress,
  strings,
  canInstallPwa,
  isInstalledPwa,
  isIOS,
  onUpdateName,
  onToggleSound,
  onToggleAutoSpeak,
  onChangeLang,
  onExportBackup,
  onImportBackup,
  onRequestReset,
  onInstallPwa,
  onOpenApkGuide,
}) => {
  const [nameInput, setNameInput] = useState(progress.profileName);
  const [feedback, setFeedback] = useState<{ tone: 'ok' | 'err'; text: string } | null>(null);
  const [showIOSHint, setShowIOSHint] = useState(false);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const totalDone = getTotalCompletedCount(progress);
  const accuracy = getAccuracyPercent(progress);
  const highestLevel = getHighestUnlockedLevel(progress);

  const handleSaveName = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = nameInput.trim();
    if (!trimmed) return;
    onUpdateName(trimmed);
    setFeedback({ tone: 'ok', text: `${strings.learnerName}: ${trimmed}` });
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const text = typeof reader.result === 'string' ? reader.result : '';
      const result = onImportBackup(text);
      setFeedback({ tone: result.ok ? 'ok' : 'err', text: result.message });
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const formattedSaved = new Date(progress.lastSavedAt).toLocaleString(
    progress.lang === 'vi' ? 'vi-VN' : 'en-GB',
    { dateStyle: 'short', timeStyle: 'short' },
  );

  return (
    <section aria-label={strings.profileTitle} className="w-full space-y-6">
      <div className="pb-3 border-b border-white/12">
        <h2 className="font-display text-lg font-bold text-[#f4f6ed]">
          {strings.profileTitle}
        </h2>
        <p className="mt-1 text-xs text-[#9eb8aa]">{strings.autoSaveNote}</p>
        <p className="mt-1 text-[11px] font-mono text-[#88a797]">
          {strings.lastSaved} {formattedSaved}
        </p>
      </div>

      {/* Stats Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="rounded-xl border border-white/14 bg-white/[0.04] p-3">
          <div className="text-[11px] text-[#9eb8aa]">{strings.completedLabel}</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#9bd6aa] tabular-nums">
            {totalDone}/{TOTAL_WORDS}
          </div>
        </div>
        <div className="rounded-xl border border-white/14 bg-white/[0.04] p-3">
          <div className="text-[11px] text-[#9eb8aa]">{strings.levelLabel}</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#f4f6ed] tabular-nums">
            {String(highestLevel).padStart(2, '0')}/{TOTAL_LEVELS}
          </div>
        </div>
        <div className="rounded-xl border border-white/14 bg-white/[0.04] p-3">
          <div className="text-[11px] text-[#9eb8aa]">{strings.accuracyLabel}</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#f4f6ed] tabular-nums">
            {accuracy}%
          </div>
        </div>
        <div className="rounded-xl border border-white/14 bg-white/[0.04] p-3">
          <div className="text-[11px] text-[#9eb8aa]">{strings.bestStreakLabel}</div>
          <div className="mt-1 font-mono text-lg font-bold text-[#f4f6ed] tabular-nums">
            {progress.bestStreak} · {progress.studyDays.length}d
          </div>
        </div>
      </div>

      {/* Editable Learner Name */}
      <form onSubmit={handleSaveName} className="flex flex-col sm:flex-row gap-2.5 sm:items-end">
        <div className="flex-1">
          <label
            htmlFor="learner-name-input"
            className="block text-xs font-medium text-[#b7cec2] mb-1.5"
          >
            {strings.learnerName}
          </label>
          <input
            id="learner-name-input"
            type="text"
            maxLength={32}
            value={nameInput}
            onChange={(e) => setNameInput(e.target.value)}
            className="w-full min-h-[44px] rounded-xl border border-white/20 bg-[#0d221c] px-3.5 text-sm text-[#f4f6ed] focus:outline-none focus:border-[#9bd6aa]"
          />
        </div>
        <button
          type="submit"
          className="inline-flex items-center justify-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#d6eddf] text-[#143227] text-sm font-bold hover:bg-[#e5f5eb] cursor-pointer whitespace-nowrap shrink-0"
        >
          <Save className="w-4 h-4" />
          {strings.saveName}
        </button>
      </form>

      {/* Study Preferences */}
      <div className="space-y-3 pt-2 border-t border-white/12">
        <h3 className="text-sm font-semibold text-[#f4f6ed]">{strings.preferencesTitle}</h3>

        <div className="flex items-center justify-between gap-4 py-1">
          <span className="text-sm text-[#c7dbd0]">{strings.soundEffects}</span>
          <button
            type="button"
            role="switch"
            aria-checked={progress.soundEnabled}
            onClick={onToggleSound}
            className={`min-h-[36px] min-w-[64px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              progress.soundEnabled
                ? 'bg-[#9bd6aa] text-[#143227]'
                : 'bg-white/10 text-[#b7cec2]'
            }`}
          >
            {progress.soundEnabled ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <span className="text-sm text-[#c7dbd0]">{strings.autoPronounce}</span>
          <button
            type="button"
            role="switch"
            aria-checked={progress.autoSpeak}
            onClick={onToggleAutoSpeak}
            className={`min-h-[36px] min-w-[64px] px-3 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              progress.autoSpeak
                ? 'bg-[#9bd6aa] text-[#143227]'
                : 'bg-white/10 text-[#b7cec2]'
            }`}
          >
            {progress.autoSpeak ? 'ON' : 'OFF'}
          </button>
        </div>

        <div className="flex items-center justify-between gap-4 py-1">
          <span className="text-sm text-[#c7dbd0]">{strings.interfaceLang}</span>
          <div className="inline-flex rounded-lg bg-[#0d221c] p-0.5 border border-white/15">
            <button
              type="button"
              onClick={() => onChangeLang('vi')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                progress.lang === 'vi' ? 'bg-[#d6eddf] text-[#143227]' : 'text-[#b7cec2]'
              }`}
            >
              Tiếng Việt
            </button>
            <button
              type="button"
              onClick={() => onChangeLang('en')}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md cursor-pointer ${
                progress.lang === 'en' ? 'bg-[#d6eddf] text-[#143227]' : 'text-[#b7cec2]'
              }`}
            >
              English
            </button>
          </div>
        </div>
      </div>

      {/* Backup & Restore */}
      <div className="space-y-3 pt-3 border-t border-white/12">
        <h3 className="text-sm font-semibold text-[#f4f6ed]">{strings.backupTitle}</h3>
        <div className="flex flex-wrap gap-2.5">
          <button
            type="button"
            onClick={() => {
              onExportBackup();
              setFeedback({ tone: 'ok', text: strings.backupSuccess });
            }}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/8 text-xs sm:text-sm font-semibold text-[#f4f6ed] hover:bg-white/15 cursor-pointer whitespace-nowrap"
          >
            <Download className="w-4 h-4" />
            {strings.exportBackup}
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/8 text-xs sm:text-sm font-semibold text-[#f4f6ed] hover:bg-white/15 cursor-pointer whitespace-nowrap"
          >
            <Upload className="w-4 h-4" />
            {strings.importBackup}
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleFileChange}
            className="hidden"
            aria-label={strings.importBackup}
          />

          <button
            type="button"
            onClick={onRequestReset}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#f7a8a8]/40 bg-[#6b3434]/35 text-xs sm:text-sm font-semibold text-[#ffd0d0] hover:bg-[#6b3434]/55 cursor-pointer whitespace-nowrap"
          >
            <RotateCcw className="w-4 h-4" />
            {strings.resetProgress}
          </button>
        </div>

        {feedback && (
          <p
            role="status"
            className={`text-xs font-medium ${
              feedback.tone === 'ok' ? 'text-[#9bd6aa]' : 'text-[#f7a8a8]'
            }`}
          >
            {feedback.text}
          </p>
        )}
      </div>

      {/* Android Install & APK Packaging */}
      <div className="pt-3 border-t border-white/12 space-y-3">
        <div className="flex items-center gap-2">
          <Smartphone className="w-4 h-4 text-[#9bd6aa]" />
          <h3 className="text-sm font-semibold text-[#f4f6ed]">{strings.apkTitle}</h3>
        </div>
        <p className="text-xs sm:text-sm text-[#b7cec2] leading-relaxed">{strings.apkDesc}</p>

        <div className="flex flex-wrap gap-2.5">
          {!isInstalledPwa && canInstallPwa && (
            <button
              type="button"
              onClick={onInstallPwa}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl bg-[#d6eddf] text-[#143227] text-xs sm:text-sm font-bold hover:bg-[#e5f5eb] cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" />
              {strings.installAndroidApp}
            </button>
          )}

          {!isInstalledPwa && !canInstallPwa && isIOS && (
            <button
              type="button"
              onClick={() => setShowIOSHint((v) => !v)}
              className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-white/25 bg-white/8 text-xs sm:text-sm font-semibold text-[#f4f6ed] cursor-pointer whitespace-nowrap"
            >
              Install on iOS
            </button>
          )}

          <button
            type="button"
            onClick={onOpenApkGuide}
            className="inline-flex items-center gap-2 min-h-[44px] px-4 rounded-xl border border-[#9bd6aa]/50 bg-[#9bd6aa]/12 text-xs sm:text-sm font-semibold text-[#d5f5de] hover:bg-[#9bd6aa]/20 cursor-pointer whitespace-nowrap"
          >
            <Smartphone className="w-4 h-4" />
            {strings.openApkGuide}
          </button>
        </div>

        {showIOSHint && (
          <p className="text-xs text-[#c7dbd0] bg-white/5 border border-white/15 rounded-lg p-3">
            Tap the Share button in Safari, then choose &ldquo;Add to Home Screen&rdquo;.
          </p>
        )}
      </div>
    </section>
  );
};
