import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, putLetter, putPenPal } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, ErrorNote, Spinner } from '../components/ui';
import { PenPalPicker } from '../components/PenPalPicker';
import { IconCheck, IconSpark } from '../components/Icons';
import { analyzeLetter, type AnalyzeStep } from '../ai/analyze';
import { AiError } from '../ai/client';
import { countWords, newId, todayIso } from '../lib/text';
import { detectLanguage } from '../lib/lang';
import { langLabel } from '../lib/i18n';
import { demoLetterText, DEMO_PEN_PAL } from '../lib/demo';
import type { Letter } from '../lib/types';

export function PastePage() {
  const { t, lang, settings } = useSettings();
  const navigate = useNavigate();

  const penPals = useLiveQuery(() => db.penPals.toArray(), [], []);
  const [text, setText] = useState('');
  const [penPalId, setPenPalId] = useState<string | undefined>();
  const [step, setStep] = useState<AnalyzeStep | null>(null);
  const [error, setError] = useState<{ kind: string; message: string } | null>(null);

  useEffect(() => {
    if (!penPalId && penPals.length > 0) setPenPalId(penPals[0].id);
  }, [penPals, penPalId]);

  const detected = useMemo(() => detectLanguage(text), [text]);
  const words = countWords(text);
  const busy = step !== null;
  const canAnalyse = text.trim().length > 20 && !!penPalId && !busy;

  async function createPenPal(draft: { name: string; country: string; nativeLang: string }) {
    const id = newId('penpal');
    await putPenPal({
      id,
      name: draft.name,
      country: draft.country,
      nativeLang: draft.nativeLang,
      notes: [],
      facts: [],
      boundaries: [],
      interests: [],
      createdAt: new Date().toISOString(),
    });
    return id;
  }

  async function fillDemo() {
    setText(demoLetterText(0));
    const existing = penPals.find((penPal) => penPal.id === DEMO_PEN_PAL.id);
    if (existing) {
      setPenPalId(existing.id);
    } else {
      await putPenPal(DEMO_PEN_PAL);
      setPenPalId(DEMO_PEN_PAL.id);
    }
    setError(null);
  }

  async function analyse() {
    if (!canAnalyse) return;
    setError(null);
    const penPal = penPals.find((candidate) => candidate.id === penPalId);
    try {
      const result = await analyzeLetter({
        text,
        penPal: penPal ? { name: penPal.name, country: penPal.country } : undefined,
        settings,
        onStep: setStep,
      });
      const letter: Letter = {
        id: newId('letter'),
        penPalId: penPalId as string,
        direction: 'in',
        date: todayIso(),
        createdAt: new Date().toISOString(),
        originalText: text.trim(),
        detectedLang: result.translation.detectedLang || detected,
        translation: result.translation,
        digest: result.digest,
        analysisSource: result.source,
        status: 'analyzed',
      };
      await putLetter(letter);
      navigate(`/letter/${letter.id}`, { replace: true });
    } catch (caught) {
      const kind = caught instanceof AiError ? caught.kind : 'unknown';
      setError({ kind, message: caught instanceof Error ? caught.message : String(caught) });
    } finally {
      setStep(null);
    }
  }

  return (
    <div>
      <PageHeader
        title={t('paste.title')}
        subtitle={words > 0 ? `${words} ${t('common.words')}` : undefined}
      />

      <Card className="p-3.5">
        <label className="label" htmlFor="letter-text">
          {t('paste.letter')}
        </label>
        <textarea
          id="letter-text"
          className="field min-h-[190px] resize-y leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('paste.placeholder')}
          dir="auto"
          spellCheck={false}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {text.trim().length > 3 ? (
            <span className="chip">
              {t('paste.detected', { lang: langLabel(detected, lang) })}
            </span>
          ) : (
            <span />
          )}
          <button type="button" className="btn btn-quiet text-[12px]" onClick={fillDemo}>
            {t('paste.demoFill')}
          </button>
        </div>
      </Card>

      <div className="mt-3">
        <PenPalPicker
          penPals={penPals}
          value={penPalId}
          onChange={setPenPalId}
          onCreate={createPenPal}
        />
      </div>

      {busy ? (
        <Card className="mt-3 p-4">
          <ul className="space-y-2.5 text-[14px]">
            <li className="flex items-center gap-2 text-ink-700 dark:text-paper-100">
              {step === 'translate' ? (
                <Spinner className="h-4 w-4 text-seal" />
              ) : (
                <IconCheck className="h-4 w-4 text-ink-500" />
              )}
              {t('paste.step.translate')}
            </li>
            <li
              className={
                step === 'digest'
                  ? 'flex items-center gap-2 text-ink-700 dark:text-paper-100'
                  : 'flex items-center gap-2 text-ink-400 dark:text-ink-400'
              }
            >
              {step === 'digest' ? (
                <Spinner className="h-4 w-4 text-seal" />
              ) : (
                <span className="h-4 w-4 rounded-full border border-paper-300 dark:border-ink-600" />
              )}
              {t('paste.step.digest')}
            </li>
          </ul>
        </Card>
      ) : null}

      {error ? (
        <div className="mt-3">
          <ErrorNote
            message={
              error.kind === 'config' && !settings.apiKey && settings.provider !== 'proxy'
                ? t('paste.noKey')
                : t(`error.${error.kind}` as never)
            }
            action={
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost px-3 py-1.5 text-[12px]" onClick={analyse}>
                  {t('common.retry')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-[12px]"
                  onClick={() => navigate('/settings')}
                >
                  {t('nav.settings')}
                </button>
              </div>
            }
          />
        </div>
      ) : null}

      <button
        type="button"
        className="btn btn-primary mt-4 w-full py-3"
        onClick={analyse}
        disabled={!canAnalyse}
      >
        <IconSpark className="h-4 w-4" />
        {t('paste.analyse')}
      </button>

      <p className="mt-2 px-1 text-start text-[11.5px] leading-relaxed text-ink-400 dark:text-ink-400">
        {t('settings.privacyBody')}
      </p>
    </div>
  );
}
