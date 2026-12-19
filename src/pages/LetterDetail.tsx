import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, deleteLetter, putLetter } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, Chip, ErrorNote, Spinner } from '../components/ui';
import { ParagraphPair } from '../components/ParagraphPair';
import { DigestView } from '../components/DigestView';
import { IconBack, IconCopy, IconTrash } from '../components/Icons';
import { retranslateLetter } from '../ai/analyze';
import { AiError } from '../ai/client';
import { countWords, formatDate } from '../lib/text';
import { pluralLabel } from '../lib/i18n';
import type { DigestQuestion, TransLevel } from '../lib/types';

type Tab = 'translation' | 'digest' | 'original';

export function LetterDetailPage() {
  const { t, lang, settings } = useSettings();
  const { id } = useParams();
  const navigate = useNavigate();

  const letter = useLiveQuery(() => (id ? db.letters.get(id) : undefined), [id]);
  const penPal = useLiveQuery(
    () => (letter ? db.penPals.get(letter.penPalId) : undefined),
    [letter?.penPalId],
  );

  const [tab, setTab] = useState<Tab>('translation');
  const [busy, setBusy] = useState<TransLevel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [large, setLarge] = useState(false);

  if (!letter) {
    return (
      <div className="py-10 text-center text-ink-500 dark:text-ink-400">
        <Spinner className="mx-auto h-5 w-5" />
      </div>
    );
  }

  const translation = letter.translation;
  const levelLabel = (level: TransLevel) =>
    level === 'normal'
      ? t('letter.level.normal')
      : level === 'simpler'
        ? t('letter.level.simpler')
        : t('letter.level.closer');

  async function changeLevel(level: TransLevel) {
    if (!letter || busy) return;
    setBusy(level);
    setError(null);
    try {
      const next = await retranslateLetter({
        letter,
        level,
        settings,
        penPal: penPal ? { name: penPal.name, country: penPal.country } : undefined,
      });
      await putLetter({ ...letter, translation: next });
    } catch (caught) {
      const kind = caught instanceof AiError ? caught.kind : 'unknown';
      setError(t(`error.${kind}` as never));
    } finally {
      setBusy(null);
    }
  }

  async function toggleQuestion(question: DigestQuestion) {
    if (!letter?.digest) return;
    await putLetter({
      ...letter,
      digest: {
        ...letter.digest,
        questions: letter.digest.questions.map((item) =>
          item.id === question.id ? { ...item, answered: !item.answered } : item,
        ),
      },
    });
  }

  async function copyTranslation() {
    if (!translation) return;
    const text = translation.paragraphs.map((paragraph) => paragraph.arabic).join('\n\n');
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError(t('error.unknown'));
    }
  }

  async function remove() {
    await deleteLetter(letter!.id);
    navigate('/letters', { replace: true });
  }

  return (
    <div>
      <PageHeader
        title={penPal?.name ?? t('letters.from')}
        subtitle={`${formatDate(letter.date, lang)}، ${pluralLabel('words', countWords(letter.originalText), lang)}`}
        back={
          <Link to="/letters" className="btn btn-quiet -ms-2 p-1.5" aria-label={t('common.back')}>
            <IconBack className="h-5 w-5 rtl:rotate-180" />
          </Link>
        }
        action={
          <button
            type="button"
            className="btn btn-quiet p-2 text-ink-400"
            onClick={() => setConfirmDelete(true)}
            aria-label={t('common.delete')}
          >
            <IconTrash className="h-[18px] w-[18px]" />
          </button>
        }
      />

      {confirmDelete ? (
        <div className="mb-3">
          <ErrorNote
            message={t('settings.clearConfirm')}
            action={
              <div className="flex gap-2">
                <button type="button" className="btn btn-ghost px-3 py-1.5 text-[12px]" onClick={remove}>
                  {t('common.delete')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-[12px]"
                  onClick={() => setConfirmDelete(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            }
          />
        </div>
      ) : null}

      <div className="mb-3 flex flex-wrap items-center gap-1.5">
        {translation ? <Chip tone="ink">{levelLabel(translation.level)}</Chip> : null}
        {letter.detectedLang ? <Chip>{letter.detectedLang.toUpperCase()}</Chip> : null}
        {letter.analysisSource === 'demo' ? <Chip tone="seal">{t('common.demo')}</Chip> : null}
      </div>

      <div className="seg mb-3 flex w-full">
        {(
          [
            ['translation', t('letter.translation')],
            ['digest', t('letter.digest')],
            ['original', t('letter.original')],
          ] as [Tab, string][]
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            role="tab"
            aria-selected={tab === key}
            className={`seg-item flex-1 ${tab === key ? 'seg-item-active' : ''}`}
            onClick={() => setTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {error ? (
        <div className="mb-3">
          <ErrorNote message={error} />
        </div>
      ) : null}

      {tab === 'translation' ? (
        translation ? (
          <div className="space-y-3">
            <ParagraphPair paragraphs={translation.paragraphs} />

            {translation.notes.length > 0 ? (
              <Card className="p-3.5">
                <p className="mb-1 text-[12px] font-bold text-ink-500 dark:text-ink-400">
                  {t('letter.notes')}
                </p>
                <ul className="list-disc space-y-1 ps-4 text-[13px] text-ink-600 dark:text-paper-200">
                  {translation.notes.map((note, index) => (
                    <li key={index}>{note}</li>
                  ))}
                </ul>
              </Card>
            ) : null}

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                className="btn btn-ghost flex-1 text-[13px]"
                onClick={() => changeLevel('simpler')}
                disabled={busy !== null}
              >
                {busy === 'simpler' ? <Spinner className="h-3.5 w-3.5" /> : null}
                {t('letter.simpler')}
              </button>
              <button
                type="button"
                className="btn btn-ghost flex-1 text-[13px]"
                onClick={() => changeLevel('closer')}
                disabled={busy !== null}
              >
                {busy === 'closer' ? <Spinner className="h-3.5 w-3.5" /> : null}
                {t('letter.closer')}
              </button>
              <button
                type="button"
                className="btn btn-ghost text-[13px]"
                onClick={copyTranslation}
                aria-label={t('common.copy')}
              >
                <IconCopy className="h-4 w-4" />
                {copied ? t('common.copied') : t('common.copy')}
              </button>
            </div>
          </div>
        ) : (
          <ErrorNote message={t('error.format')} />
        )
      ) : null}

      {tab === 'digest' ? (
        letter.digest ? (
          <DigestView digest={letter.digest} onToggleQuestion={toggleQuestion} />
        ) : (
          <ErrorNote message={t('error.format')} />
        )
      ) : null}

      {tab === 'original' ? (
        <Card className="p-4">
          <div className="mb-2 flex justify-start">
            <button
              type="button"
              className="btn btn-quiet text-[12px]"
              onClick={() => setLarge((current) => !current)}
              aria-pressed={large}
            >
              {t('letter.readingMode')}
            </button>
          </div>
          <div className={`letter-body ${large ? 'text-[19px] leading-[2]' : ''}`}>
            {letter.originalText}
          </div>
        </Card>
      ) : null}
    </div>
  );
}
