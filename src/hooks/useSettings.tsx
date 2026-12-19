import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { loadSettings, saveSettings } from '../db/db';
import { DEFAULT_SETTINGS, type AppSettings } from '../lib/types';
import { translate, type TKey, type UiLang } from '../lib/i18n';

interface SettingsContextValue {
  settings: AppSettings;
  ready: boolean;
  update: (patch: Partial<AppSettings>) => Promise<void>;
  replace: (next: AppSettings) => Promise<void>;
  t: (key: TKey, vars?: Record<string, string | number>) => string;
  lang: UiLang;
  dir: 'rtl' | 'ltr';
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

export function SettingsProvider({ children }: { children: ReactNode }) {
  const [settings, setSettings] = useState<AppSettings>({ ...DEFAULT_SETTINGS });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let alive = true;
    loadSettings()
      .then((loaded) => {
        if (alive) setSettings(loaded);
      })
      .finally(() => {
        if (alive) setReady(true);
      });
    return () => {
      alive = false;
    };
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    root.lang = settings.uiLang;
    root.dir = settings.uiLang === 'ar' ? 'rtl' : 'ltr';
    root.classList.toggle('dark', settings.theme === 'dark');
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', settings.theme === 'dark' ? '#0f1c2b' : '#fdfaf4');
  }, [settings.uiLang, settings.theme]);

  const update = useCallback(async (patch: Partial<AppSettings>) => {
    setSettings((current) => {
      const next = { ...current, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const replace = useCallback(async (next: AppSettings) => {
    setSettings(next);
    await saveSettings(next);
  }, []);

  const value = useMemo<SettingsContextValue>(() => {
    const lang = settings.uiLang;
    return {
      settings,
      ready,
      update,
      replace,
      lang,
      dir: lang === 'ar' ? 'rtl' : 'ltr',
      t: (key, vars) => translate(lang, key, vars),
    };
  }, [settings, ready, update, replace]);

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
}

export function useSettings(): SettingsContextValue {
  const context = useContext(SettingsContext);
  if (!context) throw new Error('useSettings must be used inside SettingsProvider');
  return context;
}
