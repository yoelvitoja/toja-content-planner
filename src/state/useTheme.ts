import { useEffect } from 'react';
import type { ThemePref } from '../core/storage';

/** Apply the preferred theme to <html data-theme>. `system` removes the attribute so CSS media query rules apply. */
export function useTheme(pref: ThemePref) {
  useEffect(() => {
    const root = document.documentElement;
    if (pref === 'system') delete root.dataset.theme;
    else root.dataset.theme = pref;
  }, [pref]);
}
