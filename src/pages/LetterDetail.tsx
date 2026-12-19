import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, deleteLetter, putLetter } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, Chip, ErrorNote, Spinner } from '../components/ui';
import { ParagraphPair } from '../components/ParagraphPair';
import { DigestView } from '../components/DigestView';
import { ThreadStrip } from '../components/ThreadStrip';
import { IconBack, IconCheck, IconCopy, IconSpark, IconTrash } from '../components/Icons';
import { analyzeLetter, retranslateLetter, type AnalyzeStep } from '../ai/analyze';
import { AiError } from '../ai/client';
import { countWords, formatDate, snippet } from '../lib/text';
import { newInboundLetter } from '../lib/letters';
import { inThread, replyAfter, threadIdOf } from '../lib/threads';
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
  const allLetters = useLiveQuery(() => db.letters.toArray(), [], []);

  const [tab, setTab] = useState<Tab>('translation');
  const [busy, setBusy] = useState<TransLevel | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [large, setLarge] = useState(false);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [replyStep, setReplyStep] = useState<AnalyzeStep | null>(null);
  const [replyError, setReplyError] = useState<{ kind: string; message: string } | null>(null);

  if (!letter) {
    return (
      <div className="py-10 text-center text-ink-500 dark:text-ink-400">
        <Spinner className="mx-auto h-5 w-5" />
      </div>
    );
  }

  const translation = letter.translation;
  const isOutbound = letter.direction === 'out';
  const thread = inThread(allLetters, threadIdOf(letter));
  const arrived = isOutbound ? replyAfter(allLetters, letter) : undefined;
  const sent = !!letter.sentAt;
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

  async function copyText(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      setError(t('error.unknown'));
    }
  }

  function copyTranslation() {
    if (!translation) return;
    void copyText(translation.paragraphs.map((paragraph) => paragraph.arabic).join('\n\n'));
  }

  /** Their reply arrives here: analysed once, then attached to this exchange. */
  async function analyseReply() {
    if (!letter || replyText.trim().length < 10 || replyStep !== null) return;
    setReplyError(null);
    try {
      const result = await analyzeLetter({
        text: replyText,
        penPal: penPal ? { name: penPal.name, country: penPal.country } : undefined,
        settings,
        onStep: setReplyStep,
      });
      const reply = newInboundLetter({
        text: replyText,
        penPalId: letter.penPalId,
        threadId: threadIdOf(letter),
        translation: result.translation,
        digest: result.digest,
        analysisSource: result.source,
      });
      await putLetter(reply);
      navigate(`/letter/${reply.id}`, { replace: true });
    } catch (caught) {
      const kind = caught instanceof AiError ? caught.kind : 'unknown';
      setReplyError({ kind, message: caught instanceof Error ? caught.message : String(caught) });
    } finally {
      setReplyStep(null);
    }
  }

  /** Copying is not sending, so this is the only thing that marks a letter sent. */
  async function markSent() {
    if (!letter || letter.sentAt) return;
    await putLetter({ ...letter, sentAt: new Date().toISOString() });
  }

  async function unmarkSent() {
    if (!letter) return;
    const next = { ...letter };
    delete next.sentAt;
    await putLetter(next);
  }

  async function remove() {
    await deleteLetter(letter!.id);
    navigate('/letters', { replace: true });
  }

  const replyBusy = replyStep !== null;

  return (
    <div>
      <PageHeader
        title={penPal?.name ?? t('letters.from')}
        subtitle={
          isOutbound
            ? `${t('letters.out')} · ${formatDate(letter.date, lang)}، ${pluralLabel('words', countWords(letter.originalText), lang)}`
            : `${formatDate(letter.date, lang)}، ${pluralLabel('words', countWords(letter.originalText), lang)}`
        }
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
        {isOutbound ? <Chip tone="ink">{t('letters.out')}</Chip> : null}
        {isOutbound && !arrived && !sent ? <Chip>{t('letters.draft')}</Chip> : null}
        {isOutbound && !arrived && sent ? <Chip tone="seal">{t('letters.waiting')}</Chip> : null}
        {isOutbound && arrived ? <Chip tone="seal">{t('letters.replied')}</Chip> : null}
        {!isOutbound && translation ? <Chip tone="ink">{levelLabel(translation.level)}</Chip> : null}
        {letter.detectedLang ? <Chip>{letter.detectedLang.toUpperCase()}</Chip> : null}
        {letter.analysisSource === 'demo' ? <Chip tone="seal">{t('common.demo')}</Chip> : null}
      </div>

      {error ? (
        <div className="mb-3">
          <ErrorNote message={error} />
        </div>
      ) : null}

      <ThreadStrip letters={thread} currentId={letter.id} penPalName={penPal?.name} />

      {isOutbound ? (
        <div className="space-y-3">
          <Card className="p-4">
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
                {t('letter.yourWords')}
              </p>
              <button
                type="button"
                className="btn btn-quiet text-[12px]"
                onClick={() => copyText(letter.originalText)}
              >
                <IconCopy className="h-4 w-4" />
                {copied ? t('common.copied') : t('letter.copyLetter')}
              </button>
            </div>
            <div className="letter-body auto-dir" dir="auto">
              {letter.originalText}
            </div>
          </Card>

          {!arrived && !sent ? (
            <Card className="p-4">
              <p className="mb-1 text-[15px] font-bold text-ink-800 dark:text-paper-50">
                {t('letter.draftTitle')}
              </p>
              <p className="text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400">
                {t('letter.draftBody')}
              </p>
              <button
                type="button"
                className="btn btn-ghost mt-3 w-full py-2.5 text-[13px]"
                onClick={markSent}
              >
                <IconCheck className="h-4 w-4" />
                {t('letter.markSent')}
              </button>
            </Card>
          ) : null}

          {!arrived && sent ? (
            <div className="flex flex-wrap items-center justify-between gap-2 px-1">
              <p className="text-[12px] text-ink-500 dark:text-ink-400">
                {t('letter.sentOn', { date: formatDate(letter.sentAt as string, lang) })}
              </p>
              <button type="button" className="btn btn-quiet text-[12px]" onClick={unmarkSent}>
                {t('letter.unmarkSent')}
              </button>
            </div>
          ) : null}

          {arrived ? (
            <Card className="p-4">
              <p className="mb-1 text-[13px] font-bold text-ink-800 dark:text-paper-50">
                {t('letters.replied')}
              </p>
              <p
                dir="auto"
                className="text-start text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400"
              >
                {snippet(
                  arrived.translation?.paragraphs.find((paragraph) => paragraph.arabic.length > 30)?.arabic ??
                    arrived.originalText,
                  140,
                )}
              </p>
              <Link
                to={`/letter/${arrived.id}`}
                className="btn btn-ghost mt-2.5 w-full text-[13px]"
              >
                {t('letter.translation')}
              </Link>
            </Card>
          ) : replyOpen ? (
            <Card className="p-4">
              <label className="label" htmlFor="reply-text">
                {t('thread.pasteReply')}
              </label>
              <textarea
                id="reply-text"
                className="field min-h-[150px] resize-y leading-relaxed"
                value={replyText}
                onChange={(event) => setReplyText(event.target.value)}
                placeholder={t('thread.replyPlaceholder', { name: penPal?.name ?? '' })}
                dir="auto"
                spellCheck={false}
                autoFocus
              />

              {replyBusy ? (
                <ul className="mt-3 space-y-2 text-[13.5px]">
                  <li className="flex items-center gap-2 text-ink-700 dark:text-paper-100">
                    {replyStep === 'translate' ? (
                      <Spinner className="h-4 w-4 text-seal" />
                    ) : (
                      <span className="h-4 w-4 rounded-full bg-seal/20" />
                    )}
                    {t('paste.step.translate')}
                  </li>
                  <li
                    className={
                      replyStep === 'digest'
                        ? 'flex items-center gap-2 text-ink-700 dark:text-paper-100'
                        : 'flex items-center gap-2 text-ink-400 dark:text-ink-400'
                    }
                  >
                    {replyStep === 'digest' ? (
                      <Spinner className="h-4 w-4 text-seal" />
                    ) : (
                      <span className="h-4 w-4 rounded-full border border-paper-300 dark:border-ink-600" />
                    )}
                    {t('paste.step.digest')}
                  </li>
                </ul>
              ) : null}

              {replyError ? (
                <div className="mt-3">
                  <ErrorNote
                    message={
                      replyError.kind === 'config' && !settings.apiKey && settings.provider !== 'proxy'
                        ? t('paste.noKey')
                        : t(`error.${replyError.kind}` as never)
                    }
                    action={
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="btn btn-ghost px-3 py-1.5 text-[12px]"
                          onClick={analyseReply}
                        >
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

              <div className="mt-3 flex gap-2">
                <button
                  type="button"
                  className="btn btn-primary flex-1 py-2.5 text-[13px]"
                  onClick={analyseReply}
                  disabled={replyText.trim().length < 10 || replyBusy}
                >
                  <IconSpark className="h-4 w-4" />
                  {t('thread.analyseReply')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-2.5 text-[13px]"
                  onClick={() => {
                    setReplyOpen(false);
                    setReplyError(null);
                  }}
                >
                  {t('common.cancel')}
                </button>
              </div>
            </Card>
          ) : (
            <Card className="p-4">
              <p className="mb-1 text-[15px] font-bold text-ink-800 dark:text-paper-50">
                {t('thread.replyTitle')}
              </p>
              <p className="text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400">
                {t('thread.replyBody')}
              </p>
              <button
                type="button"
                className="btn btn-primary mt-3 w-full py-2.5 text-[13px]"
                onClick={() => setReplyOpen(true)}
              >
                {t('thread.pasteReply')}
              </button>
            </Card>
          )}
        </div>
      ) : (
        <>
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
        </>
      )}
    </div>
  );
}
