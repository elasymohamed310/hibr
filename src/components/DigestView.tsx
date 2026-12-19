import type { Digest, DigestQuestion } from '../lib/types';
import { useSettings } from '../hooks/useSettings';
import { fmtNum } from '../lib/i18n';
import { IconCheck, IconLink } from './Icons';
import { SectionTitle } from './ui';
import { hostOf } from '../lib/text';

function Card({ title, count, children }: { title: string; count: number; children: React.ReactNode }) {
  return (
    <section className="card p-4">
      <SectionTitle count={count}>{title}</SectionTitle>
      {count === 0 ? (
        <p className="text-[13px] text-ink-400 dark:text-ink-400">—</p>
      ) : (
        children
      )}
    </section>
  );
}

export function DigestView({
  digest,
  onToggleQuestion,
}: {
  digest: Digest;
  onToggleQuestion?: (question: DigestQuestion) => void;
}) {
  const { t, lang } = useSettings();
  const answered = digest.questions.filter((q) => q.answered).length;

  return (
    <div className="space-y-3">
      <Card title={t('digest.questions')} count={digest.questions.length}>
        <ol className="space-y-2">
          {digest.questions.map((question, index) => (
            <li key={question.id} className="flex items-start gap-2.5">
              <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink-700/10 text-[12px] font-bold text-ink-700 dark:bg-paper-50/10 dark:text-paper-100">
                {index + 1}
              </span>
              <div className="min-w-0 flex-1">
                <p
                  className={
                    question.answered
                      ? 'text-[14.5px] text-ink-400 line-through dark:text-ink-400'
                      : 'text-[14.5px] text-ink-800 dark:text-paper-100'
                  }
                >
                  {question.text}
                </p>
              </div>
              <button
                type="button"
                onClick={() => onToggleQuestion?.(question)}
                disabled={!onToggleQuestion}
                className={[
                  'chip shrink-0 transition',
                  question.answered
                    ? 'border-ink-500/30 bg-ink-500/10 text-ink-600 dark:text-paper-200'
                    : 'border-seal/30 bg-seal/10 text-seal dark:text-[#e8b79c]',
                ].join(' ')}
                aria-pressed={question.answered}
              >
                {question.answered ? (
                  <>
                    <IconCheck className="h-3.5 w-3.5" />
                    {t('digest.answered')}
                  </>
                ) : (
                  t('digest.unanswered')
                )}
              </button>
            </li>
          ))}
        </ol>
        {digest.questions.length > 0 ? (
          <p className="mt-3 text-[12px] text-ink-400 dark:text-ink-400">
            {lang === 'ar'
              ? `${fmtNum(answered, lang)} من ${fmtNum(digest.questions.length, lang)} اتجاوبوا`
              : `${answered} of ${digest.questions.length} answered`}
          </p>
        ) : null}
      </Card>

      <Card title={t('digest.news')} count={digest.news.length}>
        <ul className="space-y-1.5">
          {digest.news.map((item, index) => (
            <li key={index} className="flex gap-2 text-[14.5px] text-ink-800 dark:text-paper-100">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-seal/70" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t('digest.details')} count={digest.details.length}>
        <ul className="space-y-2">
          {digest.details.map((detail, index) => (
            <li key={index} className="flex items-start gap-2">
              <span className="chip shrink-0">{t(`digest.type.${detail.type}` as never)}</span>
              <span className="text-[14.5px] text-ink-800 dark:text-paper-100">{detail.value}</span>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t('digest.links')} count={digest.links.length}>
        <ul className="space-y-2">
          {digest.links.map((link, index) => (
            <li key={index}>
              <a
                href={link.url}
                target="_blank"
                rel="noreferrer noopener"
                className="flex items-start gap-2 rounded-lg p-1.5 transition hover:bg-paper-100 dark:hover:bg-ink-700/50"
              >
                <IconLink className="mt-0.5 h-4 w-4 shrink-0 text-seal" />
                <span className="min-w-0">
                  <span className="block text-[14px] font-semibold text-ink-700 dark:text-paper-100">
                    {hostOf(link.url)}
                  </span>
                  <span className="block text-[13px] text-ink-500 dark:text-ink-400">{link.purpose}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </Card>

      <Card title={t('digest.emotions')} count={digest.emotions.length}>
        <ul className="space-y-3">
          {digest.emotions.map((emotion, index) => (
            <li key={index}>
              <p className="text-[14.5px] font-semibold text-ink-800 dark:text-paper-100">{emotion.label}</p>
              <p
                dir="auto"
                className="mt-1 border-s-2 border-seal/40 ps-2.5 text-[13px] italic text-ink-500 dark:text-ink-400"
              >
                “{emotion.evidence}”
              </p>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
