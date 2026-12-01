import { normalizeItem } from './items';
import type { ContentItem } from './types';

const ITEMS_KEY = 'tcp:items:v1';
const PREFS_KEY = 'tcp:prefs:v1';

export type ThemePref = 'light' | 'dark' | 'system';
export type Lang = 'en' | 'es';
export interface Prefs {
  theme: ThemePref;
  lang: Lang;
  view: 'calendar' | 'board' | 'list';
  /** True once the user has loaded or dismissed the demo data. */
  seeded: boolean;
}

export const DEFAULT_PREFS: Prefs = { theme: 'system', lang: 'en', view: 'calendar', seeded: false };

function read(key: string): unknown {
  try {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function write(key: string, value: unknown): boolean {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false; // storage full / disabled (private mode)
  }
}

export function loadItems(): ContentItem[] {
  const data = read(ITEMS_KEY);
  if (!Array.isArray(data)) return [];
  return data.map((r) => normalizeItem(r)).filter((i): i is ContentItem => i !== null);
}
export const saveItems = (items: ContentItem[]): boolean => write(ITEMS_KEY, items);

export function loadPrefs(): Prefs {
  const d = read(PREFS_KEY) as Partial<Prefs> | null;
  const p = { ...DEFAULT_PREFS };
  if (d && typeof d === 'object') {
    if (d.theme === 'light' || d.theme === 'dark' || d.theme === 'system') p.theme = d.theme;
    if (d.lang === 'en' || d.lang === 'es') p.lang = d.lang;
    else if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es')) p.lang = 'es';
    if (d.view === 'calendar' || d.view === 'board' || d.view === 'list') p.view = d.view;
    p.seeded = d.seeded === true;
  } else if (typeof navigator !== 'undefined' && navigator.language?.toLowerCase().startsWith('es')) {
    p.lang = 'es';
  }
  return p;
}
export const savePrefs = (p: Prefs): boolean => write(PREFS_KEY, p);
