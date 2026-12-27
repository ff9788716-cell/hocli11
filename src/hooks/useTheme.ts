import { useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';
export type FontScale = 0.875 | 0.9375 | 1 | 1.0625 | 1.125 | 1.25 | 1.375;

export interface FontScaleOption {
  value: FontScale;
  px: number;
  label: string;
}

export const FONT_SCALE_OPTIONS: FontScaleOption[] = [
  { value: 0.875, px: 14, label: 'Nhỏ' },
  { value: 0.9375, px: 15, label: 'Gọn' },
  { value: 1, px: 16, label: 'Mặc định' },
  { value: 1.0625, px: 17, label: 'Vừa lớn' },
  { value: 1.125, px: 18, label: 'Lớn' },
  { value: 1.25, px: 20, label: 'Rất lớn' },
  { value: 1.375, px: 22, label: 'Siêu lớn' },
];

const THEME_KEY = 'vatli11_theme';
const FONT_SCALE_KEY = 'vatli11_font_scale';

export function resolveTheme(mode: ThemeMode, systemPrefersDark: boolean): 'light' | 'dark' {
  if (mode === 'light') return 'light';
  if (mode === 'dark') return 'dark';
  return systemPrefersDark ? 'dark' : 'light';
}

function readStoredTheme(): ThemeMode {
  try {
    const val = localStorage.getItem(THEME_KEY);
    if (val === 'light' || val === 'dark' || val === 'system') return val;
  } catch {
    // ignore storage errors
  }
  return 'system';
}

function readStoredFontScale(): FontScale {
  try {
    const val = localStorage.getItem(FONT_SCALE_KEY);
    if (val === '1.12') return 1.125; // migrate legacy value
    const num = Number(val);
    const matched = FONT_SCALE_OPTIONS.find((opt) => opt.value === num);
    if (matched) return matched.value;
  } catch {
    // ignore storage errors
  }
  return 1;
}

export function stepFontScaleValue(current: FontScale, delta: -1 | 1): FontScale {
  const idx = FONT_SCALE_OPTIONS.findIndex((o) => o.value === current);
  const safeIdx = idx === -1 ? 2 : idx;
  const nextIdx = Math.max(0, Math.min(FONT_SCALE_OPTIONS.length - 1, safeIdx + delta));
  return FONT_SCALE_OPTIONS[nextIdx].value;
}

export function useTheme() {
  const [theme, setThemeState] = useState<ThemeMode>(readStoredTheme);
  const [fontScale, setFontScaleState] = useState<FontScale>(readStoredFontScale);
  const [systemDark, setSystemDark] = useState<boolean>(() =>
    typeof window !== 'undefined' ? window.matchMedia('(prefers-color-scheme: dark)').matches : false,
  );

  const resolvedTheme = resolveTheme(theme, systemDark);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e: MediaQueryListEvent) => setSystemDark(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', resolvedTheme === 'dark');
    const meta = document.getElementById('meta-theme-color');
    if (meta) meta.setAttribute('content', resolvedTheme === 'dark' ? '#020617' : '#F8FAFC');
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      // ignore
    }
  }, [theme, resolvedTheme]);

  useEffect(() => {
    document.documentElement.style.setProperty('--font-scale', String(fontScale));
    try {
      localStorage.setItem(FONT_SCALE_KEY, String(fontScale));
    } catch {
      // ignore
    }
  }, [fontScale]);

  const toggleQuick = () => {
    setThemeState(resolvedTheme === 'dark' ? 'light' : 'dark');
  };

  return {
    theme,
    resolvedTheme,
    setTheme: setThemeState,
    toggleQuick,
    fontScale,
    setFontScale: setFontScaleState,
  };
}
