import { useCallback, useEffect, useState } from 'react';

type Mode = 'light' | 'dark';

const STORAGE_KEY = 'resilience-theme-mode';

/**
 * Toggles a `data-theme` attribute on <html> (light is the default, calm look).
 * The accent palette lives in the `.theme-ocean` class on the root container;
 * this hook only flips light/dark mode within that palette.
 */
export function useTheme() {
  const [mode, setMode] = useState<Mode>(() => {
    if (typeof window === 'undefined') return 'light';
    return (localStorage.getItem(STORAGE_KEY) as Mode) || 'light';
  });

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', mode);
    document.body.classList.add('theme-transition');
    try {
      localStorage.setItem(STORAGE_KEY, mode);
    } catch {
      /* storage unavailable — fine, mode just won't persist */
    }
  }, [mode]);

  const toggleTheme = useCallback(() => {
    setMode((m) => (m === 'light' ? 'dark' : 'light'));
  }, []);

  return { mode, toggleTheme, setMode };
}
