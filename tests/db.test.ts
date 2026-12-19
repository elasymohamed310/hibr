import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { db, clearAll, deletePenPal, exportBackup, importBackup, lettersOf, listPenPals, putLetter, putPenPal } from '../src/db/db';
import type { Letter, PenPal } from '../src/lib/types';

const penPal: PenPal = {
  id: 'penpal_1',
  name: 'Marta',
  country: 'Poland',
  nativeLang: 'en',
  notes: [],
  facts: [],
  boundaries: [],
  interests: [],
  createdAt: '2026-12-01T00:00:00.000Z',
};

const letter: Letter = {
  id: 'letter_1',
  penPalId: 'penpal_1',
  direction: 'in',
  date: '2026-12-16',
  createdAt: '2026-12-16T10:00:00.000Z',
  originalText: 'Dear Mohamed, winter is here.',
  detectedLang: 'en',
  status: 'analyzed',
};

beforeEach(async () => {
  await db.letters.clear();
  await db.penPals.clear();
  await db.settings.clear();
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('pen pals and letters', () => {
  it('stores and lists pen pals', async () => {
    await putPenPal(penPal);
    const all = await listPenPals();
    expect(all).toHaveLength(1);
    expect(all[0].name).toBe('Marta');
  });

  it('returns a pen pal’s letters newest first', async () => {
    await putPenPal(penPal);
    await putLetter(letter);
    await putLetter({ ...letter, id: 'letter_2', date: '2026-10-01', createdAt: '2026-10-01T10:00:00.000Z' });

    const letters = await lettersOf('penpal_1');
    expect(letters.map((item) => item.id)).toEqual(['letter_1', 'letter_2']);
  });

  it('keeps the letter text and analysis after a reload', async () => {
    await putPenPal(penPal);
    await putLetter({
      ...letter,
      translation: {
        level: 'normal',
        detectedLang: 'en',
        paragraphs: [{ original: 'Dear Mohamed,', arabic: 'عزيزي محمد،' }],
        notes: [],
        createdAt: '2026-12-16T10:00:00.000Z',
      },
    });

    const stored = await db.letters.get('letter_1');
    expect(stored?.originalText).toContain('winter');
    expect(stored?.translation?.paragraphs[0].arabic).toBe('عزيزي محمد،');
  });

  it('deletes a pen pal with their letters', async () => {
    await putPenPal(penPal);
    await putLetter(letter);
    await deletePenPal('penpal_1');
    expect(await db.penPals.count()).toBe(0);
    expect(await db.letters.count()).toBe(0);
  });
});

describe('backup', () => {
  it('exports and re-imports everything', async () => {
    await putPenPal(penPal);
    await putLetter(letter);

    const backup = await exportBackup();
    expect(backup.app).toBe('hibr');
    expect(backup.letters).toHaveLength(1);

    await clearAll();
    expect(await db.letters.count()).toBe(0);

    await importBackup(backup);
    expect(await db.letters.count()).toBe(1);
    expect(await db.penPals.count()).toBe(1);
  });

  it('rejects a file that is not a hibr backup', async () => {
    await expect(importBackup({ app: 'other' } as never)).rejects.toThrow();
  });
});
