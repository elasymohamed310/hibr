import { db, saveSettings, loadSettings } from './db';
import { DEMO_LETTERS, DEMO_PEN_PAL } from '../lib/demo';

/**
 * Seeds the fictional demo pen pal and their two letters once per install, so
 * the app can be opened and understood without an API key. Idempotent.
 */
export async function seedDemoData(): Promise<void> {
  const settings = await loadSettings();
  if (settings.seeded) return;

  await db.transaction('rw', db.penPals, db.letters, db.settings, async () => {
    const existingPenPal = await db.penPals.get(DEMO_PEN_PAL.id);
    if (!existingPenPal) await db.penPals.put(DEMO_PEN_PAL);
    for (const letter of DEMO_LETTERS) {
      const existing = await db.letters.get(letter.id);
      if (!existing) await db.letters.put(letter);
    }
  });

  await saveSettings({ ...settings, seeded: true });
}
