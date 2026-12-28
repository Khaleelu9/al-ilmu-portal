import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

/**
 * Light / Dark mode. The choice is persisted and applied as `.dark` on <html>,
 * which is what Tailwind's `dark:` variant keys off (see index.css).
 * Default follows the operating system until the user picks one.
 */
const ThemeContext = createContext(null);

const STORAGE_KEY = 'alilmu.theme';

function readStored() {
  try {
    const v = window.localStorage.getItem(STORAGE_KEY);
    if (v === 'light' || v === 'dark') return v;
  } catch {
    /* storage blocked */
  }
  const prefersDark = window.matchMedia?.('(prefers-color-scheme: dark)')?.matches;
  return prefersDark ? 'dark' : 'light';
}

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState(readStored);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', theme === 'dark');
    root.style.colorScheme = theme;
    try {
      window.localStorage.setItem(STORAGE_KEY, theme);
    } catch {
      /* storage blocked — theme just won't persist */
    }
  }, [theme]);

  const toggle = useCallback(() => setTheme((t) => (t === 'dark' ? 'light' : 'dark')), []);
  const set = useCallback((v) => setTheme(v === 'dark' ? 'dark' : 'light'), []);

  const value = useMemo(() => ({ theme, isDark: theme === 'dark', toggle, set }), [theme, toggle, set]);
  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
