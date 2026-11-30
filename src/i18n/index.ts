import { createContext, createElement, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { en, type Dictionary, type TranslationKey } from './en';
import { fil } from './fil';
import { ceb } from './ceb';

export type Language = 'en' | 'fil' | 'ceb';

const DICTIONARIES: Record<Language, Dictionary> = { en, fil, ceb };
const STORAGE_KEY = 'wt.language';

export const LANGUAGE_OPTIONS: Array<{ value: Language; label: string; native: string }> = [
  { value: 'en', label: 'English', native: 'English' },
  { value: 'fil', label: 'Filipino', native: 'Filipino' },
  { value: 'ceb', label: 'Cebuano', native: 'Bisaya' },
];

function detectLanguage(): Language {
  const stored = localStorage.getItem(STORAGE_KEY);
  if (stored === 'en' || stored === 'fil' || stored === 'ceb') return stored;
  return 'en';
}

function interpolate(template: string, vars?: Record<string, string | number>): string {
  if (!vars) return template;
  return template.replace(/\{(\w+)\}/g, (_, key: string) =>
    vars[key] !== undefined ? String(vars[key]) : `{${key}}`,
  );
}

/** Translate outside the React context, e.g. a toast in the language of the account that just signed in. */
export function translate(
  language: Language,
  key: TranslationKey,
  vars?: Record<string, string | number>,
): string {
  return interpolate(DICTIONARIES[language][key] ?? en[key] ?? key, vars);
}

interface I18nValue {
  language: Language;
  setLanguage: (language: Language) => void;
  t: (key: TranslationKey, vars?: Record<string, string | number>) => string;
  options: typeof LANGUAGE_OPTIONS;
}

const I18nContext = createContext<I18nValue | null>(null);

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<Language>(() => detectLanguage());

  useEffect(() => {
    document.documentElement.lang = language === 'fil' ? 'tl' : language;
    localStorage.setItem(STORAGE_KEY, language);
  }, [language]);

  const setLanguage = useCallback((next: Language) => setLanguageState(next), []);

  const t = useCallback(
    (key: TranslationKey, vars?: Record<string, string | number>) =>
      translate(language, key, vars),
    [language],
  );

  const value = useMemo<I18nValue>(
    () => ({ language, setLanguage, t, options: LANGUAGE_OPTIONS }),
    [language, setLanguage, t],
  );

  return createElement(I18nContext.Provider, { value }, children);
}

export function useI18n(): I18nValue {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error('useI18n must be used inside <I18nProvider>');
  return ctx;
}

export type { TranslationKey };
