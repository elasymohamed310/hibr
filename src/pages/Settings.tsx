import { useEffect, useRef, useState } from 'react';
import { useLiveQuery } from 'dexie-react-hooks';
import { clearAll, db, exportBackup, importBackup, saveSettings } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, ErrorNote, Spinner } from '../components/ui';
import { IconCheck, IconDownload, IconEye, IconMoon, IconSun } from '../components/Icons';
import { testConnection } from '../ai/client';
import { toAiConfig } from '../ai/analyze';
import { DEFAULT_MODELS, DEFAULT_SETTINGS, type AppSettings, type ProviderId } from '../lib/types';

function downloadJson(filename: string, data: unknown) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  anchor.remove();
  URL.revokeObjectURL(url);
}

const PROVIDERS: { id: ProviderId; label: string }[] = [
  { id: 'anthropic', label: 'Anthropic (Claude)' },
  { id: 'gemini', label: 'Google Gemini' },
  { id: 'proxy', label: 'Proxy' },
];

export function SettingsPage() {
  const { t, lang, settings, update, replace } = useSettings();
  const [draft, setDraft] = useState<AppSettings>(settings);
  const [showKey, setShowKey] = useState(false);
  const [saved, setSaved] = useState(false);
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string } | null>(null);
  const [confirmClear, setConfirmClear] = useState(false);
  const [importError, setImportError] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => setDraft(settings), [settings]);

  const letterCount = useLiveQuery(() => db.letters.count(), [], 0);
  const friendCount = useLiveQuery(() => db.penPals.count(), [], 0);

  const dirty =
    draft.provider !== settings.provider ||
    draft.apiKey !== settings.apiKey ||
    draft.model !== settings.model ||
    draft.proxyUrl !== settings.proxyUrl;

  async function save() {
    await replace({ ...draft });
    setSaved(true);
    setTimeout(() => setSaved(false), 1800);
  }

  async function runTest() {
    setTesting(true);
    setTestResult(null);
    try {
      await testConnection(toAiConfig(draft));
      setTestResult({ ok: true, message: t('settings.testOk') });
    } catch (error) {
      setTestResult({
        ok: false,
        message: `${t('settings.testFail')}: ${error instanceof Error ? error.message.slice(0, 220) : ''}`,
      });
    } finally {
      setTesting(false);
    }
  }

  async function backup() {
    const data = await exportBackup();
    const stamp = new Date().toISOString().slice(0, 10);
    downloadJson(`hibr-backup-${stamp}.json`, data);
  }

  async function restore(file: File) {
    setImportError(null);
    try {
      const parsed = JSON.parse(await file.text());
      await importBackup(parsed);
      const reloaded = await db.settings.get('app');
      if (reloaded) await replace({ ...DEFAULT_SETTINGS, ...(reloaded.value as AppSettings) });
    } catch (error) {
      setImportError(error instanceof Error ? error.message : String(error));
    }
  }

  async function wipe() {
    await clearAll();
    // Keep the install flagged as seeded so the demo letters do not come back.
    await saveSettings({ ...DEFAULT_SETTINGS, seeded: true, onboarded: true });
    await replace({ ...DEFAULT_SETTINGS, seeded: true, onboarded: true });
    setConfirmClear(false);
  }

  return (
    <div>
      <PageHeader title={t('settings.title')} />

      <Card className="mb-3 space-y-3 p-4">
        <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('settings.ai')}
        </p>

        <div>
          <label className="label" htmlFor="provider">
            {t('settings.provider')}
          </label>
          <select
            id="provider"
            className="field"
            value={draft.provider}
            onChange={(event) => {
              const provider = event.target.value as ProviderId;
              setDraft({
                ...draft,
                provider,
                model: DEFAULT_MODELS[provider],
              });
            }}
          >
            {PROVIDERS.map((provider) => (
              <option key={provider.id} value={provider.id}>
                {provider.label}
              </option>
            ))}
          </select>
        </div>

        {draft.provider === 'proxy' ? (
          <div>
            <label className="label" htmlFor="proxy">
              {t('settings.proxy')}
            </label>
            <input
              id="proxy"
              className="field"
              dir="ltr"
              value={draft.proxyUrl}
              onChange={(event) => setDraft({ ...draft, proxyUrl: event.target.value })}
              placeholder="https://hibr-proxy.example.workers.dev"
              autoComplete="off"
              spellCheck={false}
            />
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-400 dark:text-ink-400">
              {t('settings.proxyHint')}
            </p>
          </div>
        ) : (
          <div>
            <label className="label" htmlFor="apikey">
              {t('settings.key')}
            </label>
            <div className="flex gap-2">
              <input
                id="apikey"
                className="field"
                dir="ltr"
                type={showKey ? 'text' : 'password'}
                value={draft.apiKey}
                onChange={(event) => setDraft({ ...draft, apiKey: event.target.value })}
                placeholder="sk-…"
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="btn btn-ghost shrink-0 px-3"
                onClick={() => setShowKey((current) => !current)}
                aria-label={t('settings.key')}
                aria-pressed={showKey}
              >
                <IconEye className="h-4 w-4" />
              </button>
            </div>
            <p className="mt-1 text-[11.5px] leading-relaxed text-ink-400 dark:text-ink-400">
              {t('settings.keyHint')}
            </p>
          </div>
        )}

        <div>
          <label className="label" htmlFor="model">
            {t('settings.model')}
          </label>
          <input
            id="model"
            className="field"
            dir="ltr"
            value={draft.model}
            onChange={(event) => setDraft({ ...draft, model: event.target.value })}
            placeholder={DEFAULT_MODELS[draft.provider]}
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button type="button" className="btn btn-ghost text-[13px]" onClick={runTest} disabled={testing}>
            {testing ? <Spinner className="h-3.5 w-3.5" /> : null}
            {testing ? t('settings.testing') : t('settings.test')}
          </button>
          <button type="button" className="btn btn-primary text-[13px]" onClick={save} disabled={!dirty}>
            {saved ? <IconCheck className="h-4 w-4" /> : null}
            {saved ? t('settings.saved') : t('settings.save')}
          </button>
        </div>

        {testResult ? (
          <p
            className={
              testResult.ok
                ? 'text-[12.5px] font-semibold text-ink-600 dark:text-paper-200'
                : 'text-[12.5px] font-semibold text-seal dark:text-[#e8b79c]'
            }
          >
            {testResult.message}
          </p>
        ) : null}
      </Card>

      <Card className="mb-3 space-y-3 p-4">
        <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('settings.look')}
        </p>
        <div>
          <p className="label">{t('settings.uiLang')}</p>
          <div className="seg w-full">
            {(['ar', 'en'] as const).map((code) => (
              <button
                key={code}
                type="button"
                className={`seg-item flex-1 ${settings.uiLang === code ? 'seg-item-active' : ''}`}
                onClick={() => void update({ uiLang: code })}
              >
                {code === 'ar' ? 'العربية' : 'English'}
              </button>
            ))}
          </div>
        </div>
        <div>
          <p className="label">{t('settings.theme')}</p>
          <div className="seg w-full">
            <button
              type="button"
              className={`seg-item flex flex-1 items-center justify-center gap-1.5 ${settings.theme === 'paper' ? 'seg-item-active' : ''}`}
              onClick={() => void update({ theme: 'paper' })}
            >
              <IconSun className="h-4 w-4" />
              {t('settings.theme.paper')}
            </button>
            <button
              type="button"
              className={`seg-item flex flex-1 items-center justify-center gap-1.5 ${settings.theme === 'dark' ? 'seg-item-active' : ''}`}
              onClick={() => void update({ theme: 'dark' })}
            >
              <IconMoon className="h-4 w-4" />
              {t('settings.theme.dark')}
            </button>
          </div>
        </div>
      </Card>

      <Card className="mb-3 p-4">
        <p className="mb-1.5 text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('settings.privacy')}
        </p>
        <p className="text-[13px] leading-relaxed text-ink-500 dark:text-ink-400">
          {t('settings.privacyBody')}
        </p>
      </Card>

      <Card className="space-y-3 p-4">
        <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('settings.data')}
        </p>
        <p className="text-[12.5px] text-ink-500 dark:text-ink-400">
          {letterCount} {t('nav.letters')} · {friendCount} {t('nav.friends')}
        </p>
        <p className="text-[11.5px] leading-relaxed text-ink-400 dark:text-ink-400">
          {t('settings.demoData')}
        </p>

        <div className="flex flex-wrap gap-2">
          <button type="button" className="btn btn-ghost text-[13px]" onClick={backup}>
            <IconDownload className="h-4 w-4" />
            {t('settings.export')}
          </button>
          <button
            type="button"
            className="btn btn-ghost text-[13px]"
            onClick={() => fileRef.current?.click()}
          >
            {t('settings.import')}
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            className="hidden"
            onChange={(event) => {
              const file = event.target.files?.[0];
              if (file) void restore(file);
              event.target.value = '';
            }}
          />
        </div>

        {importError ? (
          <ErrorNote message={`${t('error.unknown')} (${importError.slice(0, 120)})`} />
        ) : null}

        {confirmClear ? (
          <ErrorNote
            message={t('settings.clearConfirm')}
            action={
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost px-3 py-1.5 text-[12px]" onClick={wipe}>
                  {t('common.delete')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-[12px]"
                  onClick={() => setConfirmClear(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            }
          />
        ) : (
          <button
            type="button"
            className="btn text-[13px] text-seal hover:bg-seal/10 dark:text-[#e8b79c]"
            onClick={() => setConfirmClear(true)}
          >
            {t('settings.clear')}
          </button>
        )}
      </Card>

      <p className="mt-4 text-center text-[11px] text-ink-400 dark:text-ink-400">
        {lang === 'ar' ? 'حبر — المرحلة ٠ و١' : 'Hibr — phases 0 and 1'}
      </p>
    </div>
  );
}
