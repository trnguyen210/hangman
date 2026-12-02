let audioCtx: AudioContext | null = null;

function getContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  if (!audioCtx) {
    const Ctor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!Ctor) return null;
    audioCtx = new Ctor();
  }
  if (audioCtx.state === 'suspended') {
    void audioCtx.resume();
  }
  return audioCtx;
}

function tone(freq: number, duration: number, type: OscillatorType, gainPeak: number, delay = 0) {
  const ctx = getContext();
  if (!ctx) return;
  try {
    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  } catch {
    // Ignore audio context errors when browser blocks autoplay
  }
}

export function playCorrectSound(enabled: boolean) {
  if (!enabled) return;
  tone(523.25, 0.11, 'triangle', 0.07);
  tone(659.25, 0.14, 'triangle', 0.06, 0.06);
}

export function playWrongSound(enabled: boolean) {
  if (!enabled) return;
  tone(220, 0.14, 'sine', 0.075);
  tone(174.61, 0.18, 'sine', 0.06, 0.08);
}

export function playWinSound(enabled: boolean) {
  if (!enabled) return;
  tone(523.25, 0.13, 'triangle', 0.08, 0);
  tone(659.25, 0.13, 'triangle', 0.08, 0.08);
  tone(783.99, 0.22, 'triangle', 0.09, 0.16);
}

export function playLoseSound(enabled: boolean) {
  if (!enabled) return;
  tone(293.66, 0.18, 'sine', 0.08, 0);
  tone(246.94, 0.22, 'sine', 0.08, 0.14);
  tone(196.0, 0.3, 'sine', 0.07, 0.28);
}

export function playLevelUpSound(enabled: boolean) {
  if (!enabled) return;
  [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
    tone(freq, 0.18, 'triangle', 0.085, i * 0.085);
  });
}

export function speakEnglishWord(word: string, accent: 'en-GB' | 'en-US' = 'en-GB'): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(word);
    utter.lang = accent;
    utter.rate = 0.92;
    const voices = window.speechSynthesis.getVoices();
    const preferred = voices.find((v) => v.lang.toLowerCase().startsWith(accent.toLowerCase()));
    if (preferred) utter.voice = preferred;
    window.speechSynthesis.speak(utter);
    return true;
  } catch {
    return false;
  }
}
