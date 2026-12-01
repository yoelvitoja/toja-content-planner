import { createContext, useCallback, useContext, useMemo, type ReactNode } from 'react';
import { en, type TranslationKey } from './en';
import { es } from './es';
import type { Lang } from '../core/storage';

export type { TranslationKey };
export const DICTIONARIES = { en, es } as const;
export const LOCALES: Record<Lang, string> = { en: 'en-GB', es: 'es-ES' };

export type TFunction = (key: TranslationKey, vars?: Record<string, string | number>) => string;

/** Translate `key`, replacing `{name}` placeholders. Falls back to English, then to the key. */
export function translate(lang: Lang, key: TranslationKey, vars?: Record<string, string | number>): string {
  const raw: string = DICTIONARIES[lang][key] ?? en[key] ?? key;
  return vars ? raw.replace(/\{(\w+)\}/g, (m, k: string) => (k in vars ? String(vars[k]) : m)) : raw;
}

interface I18nValue {
  lang: Lang;
  locale: string;
  t: TFunction;
}

const I18nContext = createContext<I18nValue>({ lang: 'en', locale: LOCALES.en, t: (k, v) => translate('en', k, v) });

export function I18nProvider({ lang, children }: { lang: Lang; children: ReactNode }) {
  const t = useCallback<TFunction>((key, vars) => translate(lang, key, vars), [lang]);
  const value = useMemo(() => ({ lang, locale: LOCALES[lang], t }), [lang, t]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export const useI18n = () => useContext(I18nContext);
