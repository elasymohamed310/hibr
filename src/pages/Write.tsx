import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, putLetter, putPenPal } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card } from '../components/ui';
import { PenPalPicker } from '../components/PenPalPicker';
import { IconPen, IconSpark } from '../components/Icons';
import { newOutboundLetter } from '../lib/letters';
import { countWords, newId } from '../lib/text';
import { detectLanguage } from '../lib/lang';
import { langLabel, pluralLabel } from '../lib/i18n';

/**
 * Outbound-first: you open the exchange with your own letter. Nothing is
 * translated or digested here, because there is nothing to understand yet;
 * that starts when their reply is pasted into the same exchange.
 */
export function WritePage() {
  const { t, lang } = useSettings();
  const navigate = useNavigate();

  const penPals = useLiveQuery(() => db.penPals.toArray(), [], []);
  const [text, setText] = useState('');
  const [penPalId, setPenPalId] = useState<string | undefined>();
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!penPalId && penPals.length > 0) setPenPalId(penPals[0].id);
  }, [penPals, penPalId]);

  const detected = useMemo(() => detectLanguage(text), [text]);
  const words = countWords(text);
  const canSave = text.trim().length >= 10 && !!penPalId && !saving;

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

  async function save() {
    if (!canSave) return;
    setSaving(true);
    try {
      const letter = newOutboundLetter({ text, penPalId: penPalId as string });
      await putLetter(letter);
      navigate(`/letter/${letter.id}`, { replace: true });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div>
      <PageHeader
        title={t('start.title')}
        subtitle={t('start.subtitle')}
        action={
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-seal/10 text-seal">
            <IconPen className="h-[18px] w-[18px]" />
          </span>
        }
      />

      <Card className="p-3.5">
        <label className="label" htmlFor="start-text">
          {t('start.letter')}
        </label>
        <textarea
          id="start-text"
          className="field min-h-[190px] resize-y leading-relaxed"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder={t('start.placeholder')}
          dir="auto"
          spellCheck={false}
        />
        <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
          {text.trim().length > 3 ? (
            <span className="chip">{t('paste.detected', { lang: langLabel(detected, lang) })}</span>
          ) : (
            <span />
          )}
          {words > 0 ? (
            <span className="text-[12px] text-ink-400 dark:text-ink-400">
              {pluralLabel('words', words, lang)}
            </span>
          ) : null}
        </div>
      </Card>

      <div className="mt-3">
        <PenPalPicker penPals={penPals} value={penPalId} onChange={setPenPalId} onCreate={createPenPal} />
      </div>

      <button
        type="button"
        className="btn btn-primary mt-4 w-full py-3"
        onClick={save}
        disabled={!canSave}
      >
        <IconSpark className="h-4 w-4" />
        {t('start.save')}
      </button>

      <p className="mt-2 px-1 text-start text-[11.5px] leading-relaxed text-ink-400 dark:text-ink-400">
        {t('start.noSend')}
      </p>

      <Card className="mt-3 p-4">
        <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
          {t('start.how.title')}
        </p>
        <ol className="space-y-2">
          {(['start.how.1', 'start.how.2', 'start.how.3'] as const).map((key, index) => (
            <li
              key={key}
              className="flex items-start gap-2.5 text-[13.5px] leading-relaxed text-ink-700 dark:text-paper-100"
            >
              <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-ink-700/10 text-[11px] font-bold text-ink-700 dark:bg-paper-50/10 dark:text-paper-100">
                {index + 1}
              </span>
              {t(key)}
            </li>
          ))}
        </ol>
      </Card>

      <p className="mt-3 text-center text-[12px] leading-relaxed text-ink-400 dark:text-ink-400">
        {t('start.next')}
      </p>
    </div>
  );
}
