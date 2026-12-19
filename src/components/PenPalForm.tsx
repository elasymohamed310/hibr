import { useState } from 'react';
import { useSettings } from '../hooks/useSettings';

export const LANG_OPTIONS = [
  { code: 'en', ar: 'إنجليزي', en: 'English' },
  { code: 'pl', ar: 'بولندي', en: 'Polish' },
  { code: 'de', ar: 'ألماني', en: 'German' },
  { code: 'fr', ar: 'فرنسي', en: 'French' },
  { code: 'es', ar: 'إسباني', en: 'Spanish' },
  { code: 'it', ar: 'إيطالي', en: 'Italian' },
  { code: 'tr', ar: 'تركي', en: 'Turkish' },
  { code: 'pt', ar: 'برتغالي', en: 'Portuguese' },
  { code: 'ru', ar: 'روسي', en: 'Russian' },
  { code: 'ja', ar: 'ياباني', en: 'Japanese' },
];

export interface PenPalDraft {
  name: string;
  country: string;
  nativeLang: string;
}

export function PenPalForm({
  onSubmit,
  submitLabel,
  onCancel,
  initial,
}: {
  onSubmit: (draft: PenPalDraft) => Promise<void> | void;
  submitLabel: string;
  onCancel?: () => void;
  initial?: Partial<PenPalDraft>;
}) {
  const { t, lang } = useSettings();
  const [name, setName] = useState(initial?.name ?? '');
  const [country, setCountry] = useState(initial?.country ?? '');
  const [nativeLang, setNativeLang] = useState(initial?.nativeLang ?? 'en');
  const [saving, setSaving] = useState(false);

  async function submit() {
    if (!name.trim() || saving) return;
    setSaving(true);
    try {
      await onSubmit({ name: name.trim(), country: country.trim(), nativeLang });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="space-y-3">
      <div>
        <label className="label" htmlFor="pp-name">
          {t('paste.name')}
        </label>
        <input
          id="pp-name"
          className="field"
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder={lang === 'ar' ? 'مثال: مارتا كوفالسكا' : 'e.g. Marta Kowalska'}
          autoComplete="off"
        />
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="label" htmlFor="pp-country">
            {t('paste.country')}
          </label>
          <input
            id="pp-country"
            className="field"
            value={country}
            onChange={(event) => setCountry(event.target.value)}
            placeholder={lang === 'ar' ? 'بولندا' : 'Poland'}
            autoComplete="off"
          />
        </div>
        <div>
          <label className="label" htmlFor="pp-lang">
            {t('paste.lang')}
          </label>
          <select
            id="pp-lang"
            className="field"
            value={nativeLang}
            onChange={(event) => setNativeLang(event.target.value)}
          >
            {LANG_OPTIONS.map((option) => (
              <option key={option.code} value={option.code}>
                {lang === 'ar' ? option.ar : option.en}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="flex gap-2">
        {onCancel ? (
          <button type="button" className="btn btn-quiet" onClick={onCancel}>
            {t('common.cancel')}
          </button>
        ) : null}
        <button
          type="button"
          className="btn btn-primary flex-1"
          onClick={submit}
          disabled={!name.trim() || saving}
        >
          {submitLabel}
        </button>
      </div>
    </div>
  );
}
