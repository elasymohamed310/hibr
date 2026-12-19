import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useLiveQuery } from 'dexie-react-hooks';
import { db, putPenPal } from '../db/db';
import { useSettings } from '../hooks/useSettings';
import { PageHeader, Card, EmptyState, Chip } from '../components/ui';
import { IconFriends, IconPlus } from '../components/Icons';
import { PenPalForm, type PenPalDraft } from '../components/PenPalForm';
import { daysSince, newId } from '../lib/text';
import { langLabel, pluralLabel, sincePhrase } from '../lib/i18n';

export function FriendsPage() {
  const { t, lang } = useSettings();
  const [adding, setAdding] = useState(false);

  const penPals = useLiveQuery(() => db.penPals.toArray(), [], []);
  const letters = useLiveQuery(() => db.letters.toArray(), [], []);

  const stats = new Map<string, { count: number; last: string | null }>();
  for (const letter of letters) {
    const entry = stats.get(letter.penPalId) ?? { count: 0, last: null };
    entry.count += 1;
    if (!entry.last || letter.date > entry.last) entry.last = letter.date;
    stats.set(letter.penPalId, entry);
  }

  async function add(draft: PenPalDraft) {
    await putPenPal({
      id: newId('penpal'),
      name: draft.name,
      country: draft.country,
      nativeLang: draft.nativeLang,
      notes: [],
      facts: [],
      boundaries: [],
      interests: [],
      createdAt: new Date().toISOString(),
    });
    setAdding(false);
  }

  return (
    <div>
      <PageHeader
        title={t('friends.title')}
        action={
          <button
            type="button"
            className="btn btn-primary shrink-0 px-3 py-2 text-[13px]"
            onClick={() => setAdding((current) => !current)}
          >
            <IconPlus className="h-4 w-4" />
            {t('friends.add')}
          </button>
        }
      />

      {adding ? (
        <Card className="mb-3 p-3.5">
          <PenPalForm
            submitLabel={t('paste.createPenPal')}
            onCancel={() => setAdding(false)}
            onSubmit={add}
          />
        </Card>
      ) : null}

      {penPals.length === 0 && !adding ? (
        <EmptyState
          icon={<IconFriends className="h-9 w-9" />}
          title={t('friends.title')}
          body={t('friends.empty')}
          action={
            <button type="button" className="btn btn-primary mt-1" onClick={() => setAdding(true)}>
              {t('friends.add')}
            </button>
          }
        />
      ) : (
        <ul className="space-y-2.5">
          {penPals.map((penPal) => {
            const stat = stats.get(penPal.id);
            return (
              <li key={penPal.id}>
                <Link to={`/friends/${penPal.id}`} className="block">
                  <Card className="flex items-center gap-3 p-3.5 transition hover:border-paper-300 dark:hover:border-ink-600">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-ink-700/10 text-[15px] font-bold text-ink-700 dark:bg-paper-50/10 dark:text-paper-100">
                      {penPal.name.trim().charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-[15px] font-bold text-ink-800 dark:text-paper-50">
                        {penPal.name}
                      </p>
                      <p className="truncate text-[12.5px] text-ink-500 dark:text-ink-400">
                        {[penPal.country, langLabel(penPal.nativeLang, lang)].filter(Boolean).join(' · ')}
                      </p>
                    </div>
                    <div className="shrink-0 text-end">
                      <p className="text-[12px] font-semibold text-ink-600 dark:text-paper-200">
                        {pluralLabel('letters', stat?.count ?? 0, lang)}
                      </p>
                      {stat?.last ? (
                        <p className="text-[11px] text-ink-400 dark:text-ink-400">
                          {sincePhrase(daysSince(stat.last), lang)}
                        </p>
                      ) : null}
                    </div>
                  </Card>
                </Link>
              </li>
            );
          })}
        </ul>
      )}

      <Card className="mt-3 border-dashed p-3.5">
        <p className="text-[12.5px] leading-relaxed text-ink-500 dark:text-ink-400">
          {t('friends.profileNext')}
        </p>
      </Card>

      {penPals.some((penPal) => penPal.demo) ? (
        <p className="mt-3 text-center text-[11.5px] text-ink-400 dark:text-ink-400">
          <Chip tone="ink">{t('common.demo')}</Chip>
        </p>
      ) : null}
    </div>
  );
}
