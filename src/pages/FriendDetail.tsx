import { useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, deletePenPal } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, Chip, EmptyState, ErrorNote, Spinner } from '../components/ui';
import { IconBack, IconTrash } from '../components/Icons';
import { formatDate, snippet } from '../lib/text';
import { langLabel, pluralLabel } from '../lib/i18n';

export function FriendDetailPage() {
  const { t, lang } = useSettings();
  const { id } = useParams();
  const navigate = useNavigate();
  const [confirm, setConfirm] = useState(false);

  const penPal = useLiveQuery(() => (id ? db.penPals.get(id) : undefined), [id]);
  const letters = useLiveQuery(
    () => (id ? db.letters.where('penPalId').equals(id).toArray() : []),
    [id],
    [],
  );

  if (!penPal) {
    return (
      <div className="py-10 text-center text-ink-500 dark:text-ink-400">
        <Spinner className="mx-auto h-5 w-5" />
      </div>
    );
  }

  const sorted = [...letters].sort((a, b) => (a.date < b.date ? 1 : -1));

  return (
    <div>
      <PageHeader
        title={penPal.name}
        subtitle={[penPal.country, langLabel(penPal.nativeLang, lang)].filter(Boolean).join(' · ')}
        back={
          <Link to="/friends" className="btn btn-quiet -ms-2 p-1.5" aria-label={t('common.back')}>
            <IconBack className="h-5 w-5 rtl:rotate-180" />
          </Link>
        }
        action={
          <button
            type="button"
            className="btn btn-quiet p-2 text-ink-400"
            onClick={() => setConfirm(true)}
            aria-label={t('common.delete')}
          >
            <IconTrash className="h-[18px] w-[18px]" />
          </button>
        }
      />

      {confirm ? (
        <div className="mb-3">
          <ErrorNote
            message={t('settings.clearConfirm')}
            action={
              <div className="flex gap-2">
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-[12px]"
                  onClick={async () => {
                    await deletePenPal(penPal.id);
                    navigate('/friends', { replace: true });
                  }}
                >
                  {t('common.delete')}
                </button>
                <button
                  type="button"
                  className="btn btn-ghost px-3 py-1.5 text-[12px]"
                  onClick={() => setConfirm(false)}
                >
                  {t('common.cancel')}
                </button>
              </div>
            }
          />
        </div>
      ) : null}

      <div className="mb-3 flex flex-wrap gap-1.5">
        <Chip>{pluralLabel('letters', sorted.length, lang)}</Chip>
        {penPal.demo ? <Chip tone="ink">{t('common.demo')}</Chip> : null}
      </div>

      {sorted.length === 0 ? (
        <EmptyState title={t('friends.none')} body={t('letters.empty.body')} />
      ) : (
        <ul className="space-y-2.5">
          {sorted.map((letter) => (
            <li key={letter.id}>
              <Link to={`/letter/${letter.id}`} className="block">
                <Card className="p-3.5 transition hover:border-paper-300 dark:hover:border-ink-600">
                  <div className="mb-1 flex items-baseline justify-between gap-2">
                    <p className="text-[13px] font-semibold text-ink-600 dark:text-paper-200">
                      {letter.direction === 'in' ? t('letters.from') : t('letters.to')}
                    </p>
                    <p className="text-[12px] text-ink-400 dark:text-ink-400">
                      {formatDate(letter.date, lang)}
                    </p>
                  </div>
                  <p
                    dir="auto"
                    className="line-clamp-2 text-start text-[13.5px] leading-relaxed text-ink-500 dark:text-ink-400"
                  >
                    {snippet(letter.translation?.paragraphs?.[0]?.arabic ?? letter.originalText, 150)}
                  </p>
                </Card>
              </Link>
            </li>
          ))}
        </ul>
      )}

      <Card className="mt-3 border-dashed p-3.5">
        <p className="text-[12.5px] leading-relaxed text-ink-500 dark:text-ink-400">
          {t('friends.profileNext')}
        </p>
      </Card>
    </div>
  );
}
