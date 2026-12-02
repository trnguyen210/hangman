import { useCallback, useEffect, useState } from 'react';
import {
  BookOpen,
  Gamepad2,
  Grid2x2,
  Pause,
  UserCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { getLevel, getWord, TOTAL_LEVELS, TOTAL_WORDS } from './data/vocabulary';
import {
  advanceToNextWord,
  applyHintReveal,
  applyLetterGuess,
  clearMissedWord,
  createDefaultProgress,
  getActiveSession,
  getLevelCompletedIndices,
  getTotalCompletedCount,
  restartCurrentWord,
  selectLevel,
  toggleBookmark,
} from './game/engine';
import { getStrings } from './game/i18n';
import {
  playCorrectSound,
  playLevelUpSound,
  playLoseSound,
  playWinSound,
  playWrongSound,
  speakEnglishWord,
} from './game/sound';
import {
  loadProgressFromStorage,
  parseImportedProgress,
  saveProgressToStorage,
  serializeProgress,
} from './game/storage';
import type { AppScreen, UILang, UserProgress, WorkspaceTab } from './game/types';
import { LevelMap } from './components/LevelMap';
import { NotebookView } from './components/NotebookView';
import { OfflineBanner } from './components/OfflineBanner';
import { PlayArena } from './components/PlayArena';
import { ProfileApkView } from './components/ProfileApkView';
import {
  ApkGuideModal,
  LevelClearModal,
  PauseModal,
  ResetConfirmModal,
} from './components/StatusModals';
import { TitleScreen } from './components/TitleScreen';
import { usePWAInstall } from './hooks/usePWAInstall';

export default function App() {
  const [progress, setProgress] = useState<UserProgress>(() => loadProgressFromStorage());
  const [screen, setScreen] = useState<AppScreen>(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') return 'playing';
    }
    return 'title';
  });
  const [activeTab, setActiveTab] = useState<WorkspaceTab>('play');
  const [statusNote, setStatusNote] = useState<string | null>(null);
  const [clearedLevelId, setClearedLevelId] = useState<number | null>(null);
  const [showResetModal, setShowResetModal] = useState(false);
  const [showApkGuide, setShowApkGuide] = useState(false);

  const pwa = usePWAInstall();
  const strings = getStrings(progress.lang);
  const session = getActiveSession(progress);
  const currentWord = getWord(session.levelId, session.wordIndex);
  const currentLevel = getLevel(session.levelId);
  const totalCompleted = getTotalCompletedCount(progress);
  const levelCompletedCount = getLevelCompletedIndices(progress, session.levelId).length;
  const isBookmarked = progress.bookmarkedWords.includes(currentWord.word.toLowerCase());

  // Sync game state to body data-state attribute for accessibility & testability
  useEffect(() => {
    const mapped =
      screen === 'title'
        ? 'title'
        : screen === 'paused'
          ? 'paused'
          : screen === 'level_clear' || screen === 'all_clear'
            ? 'gameover'
            : 'playing';
    document.body.dataset.state = mapped;
  }, [screen]);

  // Persist user progress automatically on every state change
  useEffect(() => {
    saveProgressToStorage(progress);
  }, [progress]);

  const handleStart = useCallback(() => {
    setScreen('playing');
    setActiveTab('play');
    if (document.activeElement instanceof HTMLElement) {
      document.activeElement.blur();
    }
  }, []);

  const handleGuess = useCallback(
    (letter: string) => {
      setStatusNote(null);
      setProgress((prev) => {
        const result = applyLetterGuess(prev, letter);
        if (result.outcome === 'ignored') return prev;

        if (result.outcome === 'correct') {
          playCorrectSound(prev.soundEnabled);
        } else if (result.outcome === 'wrong') {
          playWrongSound(prev.soundEnabled);
        } else if (result.outcome === 'won') {
          if (result.levelJustCompleted) {
            playLevelUpSound(prev.soundEnabled);
            const lvlId = getActiveSession(prev).levelId;
            setClearedLevelId(lvlId);
            setScreen(lvlId >= TOTAL_LEVELS ? 'all_clear' : 'level_clear');
          } else {
            playWinSound(prev.soundEnabled);
          }
          if (prev.autoSpeak) {
            const w = getWord(getActiveSession(prev).levelId, getActiveSession(prev).wordIndex);
            speakEnglishWord(w.word);
          }
        } else if (result.outcome === 'lost') {
          playLoseSound(prev.soundEnabled);
        }

        return result.next;
      });
    },
    [],
  );

  const handleHint = useCallback(() => {
    setStatusNote(null);
    setProgress((prev) => {
      const result = applyHintReveal(prev);
      if (result.outcome === 'ignored') return prev;
      if (result.outcome === 'won') {
        if (result.levelJustCompleted) {
          playLevelUpSound(prev.soundEnabled);
          const lvlId = getActiveSession(prev).levelId;
          setClearedLevelId(lvlId);
          setScreen(lvlId >= TOTAL_LEVELS ? 'all_clear' : 'level_clear');
        } else {
          playWinSound(prev.soundEnabled);
        }
      } else {
        playCorrectSound(prev.soundEnabled);
      }
      return result.next;
    });
  }, []);

  const handleNext = useCallback(() => {
    setProgress((prev) => {
      const res = advanceToNextWord(prev);
      if (res.event === 'need_finish') {
        setStatusNote(getStrings(prev.lang).promptNeedFinish);
        return prev;
      }
      setStatusNote(null);
      if (res.event === 'all_clear') {
        setClearedLevelId(TOTAL_LEVELS);
        setScreen('all_clear');
        return prev;
      }
      return res.next;
    });
  }, []);

  const handleRestartWord = useCallback(() => {
    setStatusNote(null);
    setProgress((prev) => restartCurrentWord(prev));
    setScreen('playing');
  }, []);

  const handleSelectLevel = useCallback((levelId: number, wordIndex?: number) => {
    setStatusNote(null);
    setProgress((prev) => selectLevel(prev, levelId, wordIndex));
    setActiveTab('play');
    setScreen('playing');
  }, []);

  const handleContinueAfterClear = useCallback(() => {
    setScreen('playing');
    setProgress((prev) => {
      const res = advanceToNextWord(prev);
      return res.event === 'next_level' || res.event === 'next_word' ? res.next : prev;
    });
  }, []);

  const handleExportBackup = useCallback(() => {
    const json = serializeProgress(progress);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = `cambridge-hangman-progress-L${String(progress.currentLevel).padStart(2, '0')}.json`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }, [progress]);

  const handleImportBackup = useCallback(
    (rawJson: string): { ok: boolean; message: string } => {
      const parsed = parseImportedProgress(rawJson);
      if (!parsed.ok) {
        return { ok: false, message: `${strings.importErrorPrefix} ${parsed.error}` };
      }
      setProgress(parsed.data);
      return { ok: true, message: strings.importSuccess };
    },
    [strings.importErrorPrefix, strings.importSuccess],
  );

  // Global keyboard shortcuts during active play
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (screen !== 'playing') {
        if (screen === 'paused' && e.key === 'Escape') {
          setScreen('playing');
        }
        return;
      }
      const target = e.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      if (e.key === 'Escape') {
        e.preventDefault();
        setScreen('paused');
        return;
      }
      if (activeTab !== 'play') return;
      if (e.key === 'Enter' && session.status !== 'playing') {
        e.preventDefault();
        handleNext();
        return;
      }
      const upper = e.key.toUpperCase();
      if (upper.length === 1 && upper >= 'A' && upper <= 'Z' && !e.ctrlKey && !e.metaKey && !e.altKey) {
        e.preventDefault();
        handleGuess(upper);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [screen, activeTab, session.status, handleGuess, handleNext]);

  const handleChangeLang = useCallback((lang: UILang) => {
    setProgress((prev) => ({ ...prev, lang, lastSavedAt: new Date().toISOString() }));
  }, []);

  if (screen === 'title') {
    return (
      <>
        <TitleScreen
          progress={progress}
          strings={strings}
          onStart={handleStart}
          onToggleLang={handleChangeLang}
          canInstallPwa={pwa.isInstallable && !pwa.isInstalled}
          onInstallPwa={() => void pwa.install()}
        />
        <OfflineBanner message={strings.offlineBanner} />
      </>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#101b18] text-[#f4f6ed] flex flex-col">
      {/* Compact Chalkboard HUD Strip (<= 52px on mobile) */}
      <div className="sticky top-0 z-30 bg-[#101b18]/95 border-b border-white/10 pt-safe">
        <div className="mx-auto max-w-6xl px-3 sm:px-6 h-13 flex items-center justify-between gap-3">
          {/* Left: Game Brand + Active Stage */}
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="font-display font-extrabold text-sm sm:text-base tracking-wide text-[#f4f6ed] whitespace-nowrap">
              HANGMAN 80
            </span>
            <span className="hidden sm:inline text-white/25" aria-hidden="true">
              /
            </span>
            <span className="hidden sm:inline font-mono text-xs text-[#9bd6aa] whitespace-nowrap tabular-nums">
              {strings.levelLabel} {String(currentLevel.id).padStart(2, '0')} · {currentLevel.cefr}
            </span>
          </div>

          {/* Center: Live Mechanics-Backed HUD Readouts */}
          <div className="flex items-center gap-3 sm:gap-5 font-mono text-xs sm:text-sm tabular-nums">
            <div className="flex items-baseline gap-1">
              <span className="text-[10px] text-[#8ea99c] uppercase">{strings.scoreLabel}</span>
              <strong data-testid="hud-score" className="text-[#f4f6ed] font-bold">
                {progress.score}
              </strong>
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-[10px] text-[#8ea99c] uppercase">{strings.streakLabel}</span>
              <strong data-testid="hud-streak" className="text-[#9bd6aa] font-bold">
                {progress.streak}
              </strong>
            </div>
            <div className="hidden xs:flex sm:flex items-baseline gap-1">
              <span className="text-[10px] text-[#8ea99c] uppercase">{strings.completedLabel}</span>
              <strong data-testid="hud-completed" className="text-[#dce9e1] font-bold">
                {totalCompleted}/{TOTAL_WORDS}
              </strong>
            </div>
          </div>

          {/* Right: Compact Utility Buttons (Mute, Pause) */}
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                setProgress((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                  lastSavedAt: new Date().toISOString(),
                }));
              }}
              aria-label={progress.soundEnabled ? 'Mute sound' : 'Unmute sound'}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 bg-white/5 text-[#dce9e1] hover:bg-white/12 cursor-pointer"
            >
              {progress.soundEnabled ? (
                <Volume2 className="w-4 h-4" />
              ) : (
                <VolumeX className="w-4 h-4 text-[#f7a8a8]" />
              )}
            </button>

            <button
              type="button"
              tabIndex={-1}
              onClick={(e) => {
                e.currentTarget.blur();
                setScreen('paused');
              }}
              aria-label={strings.pauseTitle}
              className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-white/15 bg-white/5 text-[#dce9e1] hover:bg-white/12 cursor-pointer"
            >
              <Pause className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Walnut-Framed Chalkboard Workspace */}
      <main className="flex-1 mx-auto w-full max-w-6xl px-2 sm:px-6 pt-2.5 sm:pt-5 pb-24 lg:pb-8">
        {/* Desktop Mode Switcher Strip (hidden on mobile where bottom tab bar lives) */}
        <div className="hidden lg:flex items-center justify-between mb-4">
          <nav
            aria-label="Workspace Sections"
            className="inline-flex items-center gap-1 rounded-xl bg-[#142923] p-1 border border-white/12"
          >
            {(
              [
                ['play', strings.tabPlay, Gamepad2],
                ['levels', strings.tabLevels, Grid2x2],
                ['notebook', strings.tabNotebook, BookOpen],
                ['profile', strings.tabProfile, UserCircle2],
              ] as const
            ).map(([tabId, label, Icon]) => (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === tabId
                    ? 'bg-[#d6eddf] text-[#143227]'
                    : 'text-[#b7cec2] hover:text-white hover:bg-white/6'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {label}
              </button>
            ))}
          </nav>

          <div className="text-xs text-[#9eb8aa] font-mono">
            {progress.profileName} · {strings.levelLabel} {String(currentLevel.id).padStart(2, '0')}/
            {TOTAL_LEVELS}
          </div>
        </div>

        {/* Framed Chalkboard Container */}
        <div className="chalkboard-surface walnut-frame rounded-2xl border-[5px] sm:border-[9px] p-3 sm:p-6 lg:p-7">
          {activeTab === 'play' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Desktop Left Column: Compact 80-Level Quick Selector */}
              <aside className="hidden lg:block lg:col-span-5 pr-2 border-r border-white/12">
                <LevelMap
                  progress={progress}
                  strings={strings}
                  compactSidebar
                  onSelectLevel={(id) => handleSelectLevel(id)}
                />
              </aside>

              {/* Primary Play Stage */}
              <div className="lg:col-span-7">
                <PlayArena
                  word={currentWord}
                  session={session}
                  levelCompletedCount={levelCompletedCount}
                  isBookmarked={isBookmarked}
                  statusNote={statusNote}
                  strings={strings}
                  onGuess={handleGuess}
                  onHint={handleHint}
                  onRestart={handleRestartWord}
                  onNext={handleNext}
                  onSpeak={() => speakEnglishWord(currentWord.word)}
                  onToggleBookmark={() =>
                    setProgress((prev) => toggleBookmark(prev, currentWord.word))
                  }
                />
              </div>
            </div>
          )}

          {activeTab === 'levels' && (
            <LevelMap
              progress={progress}
              strings={strings}
              onSelectLevel={(id) => handleSelectLevel(id)}
            />
          )}

          {activeTab === 'notebook' && (
            <NotebookView
              progress={progress}
              strings={strings}
              onPracticeWord={(lvlId, wordIdx) => handleSelectLevel(lvlId, wordIdx)}
              onRemoveMissed={(word) => setProgress((prev) => clearMissedWord(prev, word))}
              onRemoveBookmark={(word) => setProgress((prev) => toggleBookmark(prev, word))}
              onSpeak={(word) => speakEnglishWord(word)}
            />
          )}

          {activeTab === 'profile' && (
            <ProfileApkView
              progress={progress}
              strings={strings}
              canInstallPwa={pwa.isInstallable}
              isInstalledPwa={pwa.isInstalled}
              isIOS={pwa.isIOS}
              onUpdateName={(profileName) =>
                setProgress((prev) => ({
                  ...prev,
                  profileName,
                  lastSavedAt: new Date().toISOString(),
                }))
              }
              onToggleSound={() =>
                setProgress((prev) => ({
                  ...prev,
                  soundEnabled: !prev.soundEnabled,
                  lastSavedAt: new Date().toISOString(),
                }))
              }
              onToggleAutoSpeak={() =>
                setProgress((prev) => ({
                  ...prev,
                  autoSpeak: !prev.autoSpeak,
                  lastSavedAt: new Date().toISOString(),
                }))
              }
              onChangeLang={handleChangeLang}
              onExportBackup={handleExportBackup}
              onImportBackup={handleImportBackup}
              onRequestReset={() => setShowResetModal(true)}
              onInstallPwa={() => void pwa.install()}
              onOpenApkGuide={() => setShowApkGuide(true)}
            />
          )}
        </div>
      </main>

      {/* Mobile Android-Style Bottom Navigation Bar (height 56px, total sticky <= 13% on 844px) */}
      <nav
        aria-label="Mobile Navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-30 bg-[#101b18]/95 border-t border-white/12 pb-safe"
      >
        <div className="grid grid-cols-4 h-14">
          {(
            [
              ['play', strings.tabPlay, Gamepad2],
              ['levels', strings.tabLevels, Grid2x2],
              ['notebook', strings.tabNotebook, BookOpen],
              ['profile', strings.tabProfile, UserCircle2],
            ] as const
          ).map(([tabId, label, Icon]) => {
            const active = activeTab === tabId;
            return (
              <button
                key={tabId}
                type="button"
                onClick={() => setActiveTab(tabId)}
                aria-current={active ? 'page' : undefined}
                className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] transition-colors cursor-pointer ${
                  active ? 'text-[#9bd6aa]' : 'text-[#8ea99c] hover:text-[#dce9e1]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[10px] font-semibold tracking-tight whitespace-nowrap truncate max-w-[84px]">
                  {label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>

      {/* Focused Game Modals */}
      {screen === 'paused' && (
        <PauseModal
          strings={strings}
          score={progress.score}
          streak={progress.streak}
          levelId={session.levelId}
          onResume={() => setScreen('playing')}
          onRestartWord={handleRestartWord}
          onReturnTitle={() => setScreen('title')}
        />
      )}

      {(screen === 'level_clear' || screen === 'all_clear') && (
        <LevelClearModal
          strings={strings}
          clearedLevelId={clearedLevelId ?? session.levelId}
          score={progress.score}
          totalCompleted={totalCompleted}
          allClear={screen === 'all_clear'}
          onContinue={handleContinueAfterClear}
        />
      )}

      {showResetModal && (
        <ResetConfirmModal
          strings={strings}
          onCancel={() => setShowResetModal(false)}
          onConfirm={() => {
            const fresh = createDefaultProgress(progress.profileName, progress.lang);
            setProgress(fresh);
            setShowResetModal(false);
            setActiveTab('play');
          }}
        />
      )}

      {showApkGuide && (
        <ApkGuideModal strings={strings} onClose={() => setShowApkGuide(false)} />
      )}

      <OfflineBanner message={strings.offlineBanner} />
    </div>
  );
}
