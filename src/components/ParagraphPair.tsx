import { useState } from 'react';
import type { Paragraph } from '../lib/types';
import { useSettings } from '../hooks/useSettings';

/**
 * Paragraph alignment: every paragraph is a pair, so the reader can see which
 * Arabic sentence belongs to which English one. Tapping a pair highlights it.
 */
export function ParagraphPair({ paragraphs }: { paragraphs: Paragraph[] }) {
  const { t } = useSettings();
  const [active, setActive] = useState<number | null>(null);
  const [mode, setMode] = useState<'both' | 'translation'>('both');

  return (
    <div>
      <div className="mb-3 flex justify-start">
        <div className="seg" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'both'}
            className={`seg-item ${mode === 'both' ? 'seg-item-active' : ''}`}
            onClick={() => setMode('both')}
          >
            {t('letter.sideBySide')}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'translation'}
            className={`seg-item ${mode === 'translation' ? 'seg-item-active' : ''}`}
            onClick={() => setMode('translation')}
          >
            {t('letter.arabicOnly')}
          </button>
        </div>
      </div>

      <ol className="space-y-3">
        {paragraphs.map((paragraph, index) => {
          const isActive = active === index;
          return (
            <li key={`${index}-${paragraph.original.slice(0, 12)}`}>
              <button
                type="button"
                onClick={() => setActive(isActive ? null : index)}
                className={[
                  'card w-full cursor-pointer p-3.5 text-start transition',
                  isActive
                    ? 'border-seal/40 ring-1 ring-seal/25'
                    : 'hover:border-paper-300 dark:hover:border-ink-600',
                ].join(' ')}
                aria-expanded={mode === 'translation' ? isActive : undefined}
              >
                <div
                  className={
                    mode === 'both'
                      ? 'grid gap-3 md:grid-cols-2 md:gap-5'
                      : 'grid gap-3'
                  }
                >
                  <p className="arabic-body min-w-0 text-[15.5px] text-ink-800 dark:text-paper-100">
                    {paragraph.arabic}
                  </p>
                  {mode === 'both' || isActive ? (
                    <p className="letter-body min-w-0 text-[15px] text-ink-500 dark:text-ink-400">
                      {paragraph.original}
                    </p>
                  ) : null}
                </div>
              </button>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
