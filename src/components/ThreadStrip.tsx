import { Link } from 'react-router-dom';
import type { Letter } from '../lib/types';
import { useSettings } from '../hooks/useSettings';
import { Card } from './ui';
import { formatDate, snippet } from '../lib/text';

/**
 * One exchange, oldest first: your letter, their reply. Each row links to the
 * other letters of the same exchange, so the two are never separated.
 */
export function ThreadStrip({
  letters,
  currentId,
  penPalName,
}: {
  letters: Letter[];
  currentId: string;
  penPalName?: string;
}) {
  const { t, lang } = useSettings();
  if (letters.length < 2) return null;

  return (
    <Card className="mb-3 p-3">
      <p className="mb-2 text-[12px] font-bold uppercase tracking-wide text-ink-500 dark:text-ink-400">
        {t('thread.title')}
      </p>
      <ol className="space-y-1">
        {letters.map((letter) => {
          const mine = letter.direction === 'out';
          const body = mine
            ? letter.originalText
            : (letter.translation?.paragraphs.find((paragraph) => paragraph.arabic.length > 30)?.arabic ??
              letter.translation?.paragraphs[0]?.arabic ??
              letter.originalText);
          const current = letter.id === currentId;
          const row = (
            <div
              className={`flex items-start gap-2 rounded-xl px-2.5 py-2 ${
                current ? 'bg-ink-700/10 dark:bg-paper-50/10' : ''
              }`}
            >
              <span className="mt-0.5 shrink-0 rounded-md bg-paper-200 px-1.5 py-0.5 text-[10.5px] font-bold text-ink-600 dark:bg-ink-700 dark:text-paper-200">
                {mine ? t('thread.you') : (penPalName ?? t('letters.from'))}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  dir="auto"
                  className="line-clamp-2 text-start text-[12.5px] leading-relaxed text-ink-600 dark:text-paper-200"
                >
                  {snippet(body, 90)}
                </p>
                <p dir="auto" className="mt-0.5 text-[11px] text-ink-400 dark:text-ink-400">
                  {formatDate(letter.date, lang)}
                </p>
              </div>
            </div>
          );

          return (
            <li key={letter.id}>
              {current ? (
                row
              ) : (
                <Link to={`/letter/${letter.id}`} className="block rounded-xl transition hover:bg-ink-700/5 dark:hover:bg-paper-50/5">
                  {row}
                </Link>
              )}
            </li>
          );
        })}
      </ol>
    </Card>
  );
}
