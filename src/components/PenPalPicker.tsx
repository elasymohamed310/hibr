import { useState } from 'react';
import type { PenPal } from '../lib/types';
import { useSettings } from '../hooks/useSettings';
import { IconPlus } from './Icons';
import { PenPalForm, type PenPalDraft } from './PenPalForm';

export function PenPalPicker({
  penPals,
  value,
  onChange,
  onCreate,
}: {
  penPals: PenPal[];
  value?: string;
  onChange: (id: string) => void;
  onCreate: (draft: PenPalDraft) => Promise<string>;
}) {
  const { t } = useSettings();
  const [open, setOpen] = useState<boolean | null>(null);
  const isOpen = open ?? penPals.length === 0;

  return (
    <div className="space-y-2">
      <label className="label" htmlFor="penpal">
        {t('paste.penpal')}
      </label>

      {penPals.length > 0 ? (
        <div className="flex gap-2">
          <select
            id="penpal"
            className="field"
            value={value ?? ''}
            onChange={(event) => onChange(event.target.value)}
          >
            <option value="" disabled>
              {t('paste.choose')}
            </option>
            {penPals.map((penPal) => (
              <option key={penPal.id} value={penPal.id}>
                {penPal.name}
                {penPal.country ? ` — ${penPal.country}` : ''}
              </option>
            ))}
          </select>
          <button
            type="button"
            className="btn btn-ghost shrink-0"
            onClick={() => setOpen(!isOpen)}
            aria-expanded={isOpen}
          >
            <IconPlus className="h-4 w-4" />
            {t('paste.newPenPal')}
          </button>
        </div>
      ) : null}

      {isOpen ? (
        <div className="card p-3.5">
          <PenPalForm
            submitLabel={t('paste.createPenPal')}
            onCancel={penPals.length > 0 ? () => setOpen(false) : undefined}
            onSubmit={async (draft) => {
              const id = await onCreate(draft);
              onChange(id);
              setOpen(false);
            }}
          />
        </div>
      ) : null}
    </div>
  );
}
