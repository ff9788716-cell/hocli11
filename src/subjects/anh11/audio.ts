import { useEffect, useState } from 'react';

export type EnglishAccent = 'en-US' | 'en-GB';

export interface EnglishAudioPrefs {
  accent: EnglishAccent;
  voiceName: string;
  rate: number;
}

const AUDIO_KEY = 'ta11_gs_audio_v1';
const VOICE_BLACKLIST = [
  'zarvox',
  'trinoids',
  'bubbles',
  'bells',
  'albert',
  'bad news',
  'good news',
  'bahh',
  'boing',
  'cellos',
  'hysterical',
  'whisper',
  'organ',
  'wobble',
  'fred',
  'junior',
  'ralph',
];

const PREFERRED_VOICES: Record<EnglishAccent, string[]> = {
  'en-US': [
    'microsoft aria online (natural)',
    'microsoft jenny online (natural)',
    'microsoft guy online (natural)',
    'samantha (enhanced)',
    'ava (premium)',
    'google us english',
    'samantha',
    'alex',
  ],
  'en-GB': [
    'microsoft sonia online (natural)',
    'microsoft ryan online (natural)',
    'daniel (enhanced)',
    'serena (enhanced)',
    'google uk english female',
    'google uk english male',
    'daniel',
    'martha',
  ],
};

const DEFAULT_PREFS: EnglishAudioPrefs = {
  accent: 'en-US',
  voiceName: '',
  rate: 0.95,
};

const listeners = new Set<() => void>();
let cachedPrefs: EnglishAudioPrefs | null = null;

function notify() {
  listeners.forEach((fn) => fn());
}

export function getAudioPrefs(): EnglishAudioPrefs {
  if (cachedPrefs) return cachedPrefs;
  try {
    const raw = localStorage.getItem(AUDIO_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<EnglishAudioPrefs>;
      const accent: EnglishAccent = parsed.accent === 'en-GB' ? 'en-GB' : 'en-US';
      const rate =
        typeof parsed.rate === 'number' && Number.isFinite(parsed.rate)
          ? Math.max(0.6, Math.min(1.2, parsed.rate))
          : 0.95;
      const voiceName = typeof parsed.voiceName === 'string' ? parsed.voiceName : '';
      cachedPrefs = { accent, voiceName, rate };
      return cachedPrefs;
    }
  } catch {
    // ignore storage errors
  }
  cachedPrefs = { ...DEFAULT_PREFS };
  return cachedPrefs;
}

function savePrefs(next: EnglishAudioPrefs) {
  cachedPrefs = next;
  try {
    localStorage.setItem(AUDIO_KEY, JSON.stringify(next));
  } catch {
    // ignore storage errors
  }
  notify();
}

export function setAudioAccent(accent: EnglishAccent) {
  const cur = getAudioPrefs();
  savePrefs({ ...cur, accent, voiceName: '' });
}

export function setAudioRate(rate: number) {
  const cur = getAudioPrefs();
  const clamped = Math.max(0.6, Math.min(1.2, Number(rate) || 0.95));
  savePrefs({ ...cur, rate: Math.round(clamped * 100) / 100 });
}

export function setAudioVoiceName(voiceName: string) {
  const cur = getAudioPrefs();
  savePrefs({ ...cur, voiceName });
}

export function scoreVoice(v: SpeechSynthesisVoice, target: EnglishAccent): number {
  const n = v.name.toLowerCase();
  if (VOICE_BLACKLIST.some((b) => n.includes(b))) return -1000;
  let score = 0;
  const lang = v.lang.replace('_', '-').toLowerCase();
  if (lang.startsWith(target.toLowerCase())) score += 100;
  else if (lang.startsWith('en')) score += 20;
  else return -1000;

  const prefs = PREFERRED_VOICES[target] ?? [];
  const idx = prefs.findIndex((p) => n.includes(p));
  if (idx !== -1) score += 500 - idx * 30;
  if (n.includes('natural') || n.includes('neural') || n.includes('online')) score += 150;
  if (n.includes('enhanced') || n.includes('premium')) score += 120;
  if (n.includes('google')) score += 80;
  return score;
}

export function isStarredVoice(name: string): boolean {
  const n = name.toLowerCase();
  return (
    n.includes('natural') ||
    n.includes('neural') ||
    n.includes('enhanced') ||
    n.includes('google')
  );
}

export function getEnglishVoices(accent: EnglishAccent = getAudioPrefs().accent): SpeechSynthesisVoice[] {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return [];
  const raw = window.speechSynthesis.getVoices();
  return raw
    .filter(
      (v) =>
        v.lang.toLowerCase().startsWith('en') &&
        !VOICE_BLACKLIST.some((b) => v.name.toLowerCase().includes(b)),
    )
    .sort((a, b) => scoreVoice(b, accent) - scoreVoice(a, accent));
}

export function cleanTextForSpeech(text: string): string {
  let s = String(text ?? '')
    .replace(/\[([^\]]+)\]/g, '$1')
    .replace(/\([^)]*\)/g, ' ')
    .replace(/\+\s*V-ing/gi, ' ')
    .replace(/\bone's\b/gi, 'your')
    .replace(/\.\.\./g, ' ')
    .replace(/[_—–-]+/g, ' ');
  if (s.includes('/')) s = s.split('/')[0];
  return s.replace(/\s+/g, ' ').trim();
}

export function stopEnglishAudio(): void {
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export function speakEnglish(text: string, isSlow = false): boolean {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const clean = cleanTextForSpeech(text);
    if (!clean) return false;
    const prefs = getAudioPrefs();
    const voices = getEnglishVoices(prefs.accent);
    const utterance = new SpeechSynthesisUtterance(clean);
    utterance.lang = prefs.accent;
    const chosen =
      voices.find((v) => v.name === prefs.voiceName) ?? (voices.length > 0 ? voices[0] : undefined);
    if (chosen) utterance.voice = chosen;
    utterance.rate = isSlow ? 0.72 : prefs.rate;
    utterance.pitch = isSlow ? 1.02 : 1.0;
    window.speechSynthesis.speak(utterance);
    return true;
  } catch {
    return false;
  }
}

export function useEnglishAudio() {
  const [prefs, setPrefs] = useState<EnglishAudioPrefs>(() => getAudioPrefs());
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => getEnglishVoices(getAudioPrefs().accent));
  const supported = typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    const sync = () => {
      const next = getAudioPrefs();
      setPrefs(next);
      setVoices(getEnglishVoices(next.accent));
    };
    listeners.add(sync);

    if (supported) {
      window.speechSynthesis.addEventListener?.('voiceschanged', sync);
      const prev = window.speechSynthesis.onvoiceschanged;
      window.speechSynthesis.onvoiceschanged = sync;
      sync();
      return () => {
        listeners.delete(sync);
        window.speechSynthesis.removeEventListener?.('voiceschanged', sync);
        if (window.speechSynthesis.onvoiceschanged === sync) {
          window.speechSynthesis.onvoiceschanged = prev;
        }
      };
    }
    return () => {
      listeners.delete(sync);
    };
  }, [supported]);

  return {
    prefs,
    voices,
    supported,
    setAccent: setAudioAccent,
    setRate: setAudioRate,
    setVoiceName: setAudioVoiceName,
    speak: speakEnglish,
    stop: stopEnglishAudio,
  };
}
