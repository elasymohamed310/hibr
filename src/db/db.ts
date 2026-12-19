import Dexie, { type Table } from 'dexie';
import type { AppSettings, Letter, PenPal } from '../lib/types';
import { DEFAULT_SETTINGS } from '../lib/types';

export interface SettingRow {
  key: string;
  value: unknown;
}

export class HibrDatabase extends Dexie {
  penPals!: Table<PenPal, string>;
  letters!: Table<Letter, string>;
  settings!: Table<SettingRow, string>;

  constructor(name = 'hibr') {
    super(name);
    this.version(1).stores({
      penPals: 'id, name, createdAt',
      letters: 'id, penPalId, createdAt, direction, status',
      settings: 'key',
    });
    // v2 adds the exchange a letter belongs to (outbound-first correspondence).
    // Existing letters keep working: a missing threadId means the letter is
    // its own exchange.
    this.version(2).stores({
      penPals: 'id, name, createdAt',
      letters: 'id, penPalId, createdAt, direction, status, threadId',
      settings: 'key',
    });
  }
}

export const db = new HibrDatabase();

const SETTINGS_KEY = 'app';

export async function loadSettings(): Promise<AppSettings> {
  const row = await db.settings.get(SETTINGS_KEY);
  if (!row) return { ...DEFAULT_SETTINGS };
  return { ...DEFAULT_SETTINGS, ...(row.value as Partial<AppSettings>) };
}

export async function saveSettings(settings: AppSettings): Promise<void> {
  await db.settings.put({ key: SETTINGS_KEY, value: settings });
}

export async function listPenPals(): Promise<PenPal[]> {
  return db.penPals.orderBy('createdAt').reverse().toArray();
}

export async function listLetters(): Promise<Letter[]> {
  return db.letters.orderBy('createdAt').reverse().toArray();
}

export async function lettersOf(penPalId: string): Promise<Letter[]> {
  const all = await db.letters.where('penPalId').equals(penPalId).toArray();
  return all.sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}

export async function putPenPal(penPal: PenPal): Promise<void> {
  await db.penPals.put(penPal);
}

export async function putLetter(letter: Letter): Promise<void> {
  await db.letters.put(letter);
}

export async function deleteLetter(id: string): Promise<void> {
  await db.letters.delete(id);
}

export async function deletePenPal(id: string): Promise<void> {
  await db.transaction('rw', db.penPals, db.letters, async () => {
    await db.letters.where('penPalId').equals(id).delete();
    await db.penPals.delete(id);
  });
}

export async function clearAll(): Promise<void> {
  await db.transaction('rw', db.penPals, db.letters, db.settings, async () => {
    await db.letters.clear();
    await db.penPals.clear();
    await db.settings.clear();
  });
}

export interface Backup {
  app: 'hibr';
  version: 1;
  exportedAt: string;
  settings: AppSettings;
  penPals: PenPal[];
  letters: Letter[];
}

export async function exportBackup(): Promise<Backup> {
  return {
    app: 'hibr',
    version: 1,
    exportedAt: new Date().toISOString(),
    settings: await loadSettings(),
    penPals: await db.penPals.toArray(),
    letters: await db.letters.toArray(),
  };
}

export async function importBackup(backup: Backup): Promise<void> {
  if (backup?.app !== 'hibr') throw new Error('not a hibr backup');
  await db.transaction('rw', db.penPals, db.letters, db.settings, async () => {
    await db.penPals.bulkPut(backup.penPals ?? []);
    await db.letters.bulkPut(backup.letters ?? []);
    if (backup.settings) await saveSettings({ ...DEFAULT_SETTINGS, ...backup.settings });
  });
}
