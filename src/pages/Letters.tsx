import { Link, useNavigate } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, EmptyState, Chip } from '../components/ui';
import { IconLetters, IconPlus } from '../components/Icons';
import { daysSince, formatDate, snippet } from '../lib/text';
import { lastLetterPhrase, pluralLabel } from '../lib/i18n';
import { groupThreads } from '../lib/threads';

export function LettersPage() {
  const { t, lang } = useSettings();
  const navigate = useNavigate();

  const letters = useLiveQuery(() => db.letters.orderBy('createdAt').reverse().toArray(), [], []);
  const penPals = useLiveQuery(() => db.penPals.toArray(), [], []);
  const penPalById = new Map(penPals.map((penPal) => [penPal.id, penPal]));

  // One card per exchange: your letter and their reply stay together.
  const threads = groupThreads(letters);
  const newest = threads[0]?.newest;

  return (
    <div>
      <PageHeader
        title={t('letters.title')}
        subtitle={
          newest ? lastLetterPhrase(daysSince(newest.createdAt), lang) : t('app.tagline')
        }
        action={
          <Link to="/paste" className="btn btn-primary shrink-0 px-3 py-2 text-[13px]">
            <IconPlus className="h-4 w-4" />
            {t('letters.paste')}
          </Link>
        }
      />

      {threads.length === 0 ? (
        <EmptyState
          icon={<IconLetters className="h-9 w-9" />}
          title={t('letters.empty.title')}
          body={t('letters.empty.body')}
          action={
            <div className="mt-1 flex w-full flex-col gap-2">
              <button type="button" className="btn btn-primary" onClick={() => navigate('/paste')}>
                {t('letters.paste')}
              </button>
              <button type="button" className="btn btn-ghost" onClick={() => navigate('/write')}>
                {t('letters.start')}
              </button>
            </div>
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {threads.map((thread) => {
            const penPal = penPalById.get(thread.penPalId);
            const letter = thread.newest;
            const paragraphs = letter.translation?.paragraphs ?? [];
            const body =
              paragraphs.find((paragraph) => paragraph.arabic.length > 45)?.arabic ??
              paragraphs[0]?.arabic ??
              letter.originalText;
            const questionCount = letter.digest?.questions.length ?? 0;
            return (
              <li key={thread.rootId}>
                <Link to={`/letter/${letter.id}`} className="block">
                  <Card className="p-3.5 transition hover:border-paper-300 dark:hover:border-ink-600">
                    <div className="mb-1 flex items-baseline justify-between gap-2">
                      <p className="truncate text-[15px] font-bold text-ink-800 dark:text-paper-50">
                        {penPal?.name ?? t('letters.from')}
                      </p>
                      <p className="shrink-0 text-[12px] text-ink-400 dark:text-ink-400">
                        {formatDate(letter.date, lang)}
                      </p>
                    </div>
                    <p
                      dir="auto"
                      className="line-clamp-2 text-start text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400"
                    >
                      {snippet(body, 150)}
                    </p>
                    <div className="mt-2 flex flex-wrap items-center gap-1.5">
                      {thread.state === 'draft' ? <Chip>{t('letters.draft')}</Chip> : null}
                      {thread.state === 'waiting' ? (
                        <Chip tone="seal">{t('letters.waiting')}</Chip>
                      ) : null}
                      {thread.state === 'replied' && thread.startedByYou ? (
                        <Chip tone="seal">{t('letters.replied')}</Chip>
                      ) : null}
                      {questionCount > 0 ? (
                        <Chip tone="seal">{pluralLabel('questions', questionCount, lang)}</Chip>
                      ) : null}
                      {letter.detectedLang ? <Chip>{letter.detectedLang.toUpperCase()}</Chip> : null}
                      {letter.demo ? <Chip tone="ink">{t('common.demo')}</Chip> : null}
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      {threads.length > 0 ? (
        <Card className="mt-3 border-dashed p-3.5">
          <p className="text-[12.5px] leading-relaxed text-ink-500 dark:text-ink-400">
            {t('letters.startHint')}
          </p>
          <Link to="/write" className="btn btn-ghost mt-2 w-full text-[13px]">
            {t('letters.start')}
          </Link>
        </Card>
      ) : null}
    </div>
  );
}
