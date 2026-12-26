import { useEffect, useState } from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';
export type FontScale = 1 | 1.12 | 1.25;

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
    if (val === '1.12') return 1.12;
    if (val === '1.25') return 1.25;
  } catch {
    // ignore storage errors
  }
  return 1;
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
