/** Text helpers shared by the paste screen, the fallback splitter and the tests. */

export function countWords(text: string): number {
  const trimmed = (text || '').trim();
  if (!trimmed) return 0;
  return (trimmed.match(/[\p{L}\p{N}'’-]+/gu) ?? []).length;
}

/**
 * Splits a letter into paragraphs by blank lines, falling back to single line
 * breaks when the text has no blank lines. Used when the model's paragraph
 * split has to be repaired, and in the demo importer.
 */
export function splitParagraphs(text: string): string[] {
  const normalised = (text || '').replace(/\r\n/g, '\n').trim();
  if (!normalised) return [];
  const byBlank = normalised
    .split(/\n\s*\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  if (byBlank.length > 1) return byBlank;
  const byLine = normalised
    .split(/\n+/)
    .map((p) => p.trim())
    .filter(Boolean);
  return byLine.length > 0 ? byLine : [normalised];
}

export function snippet(text: string, max = 130): string {
  const flat = (text || '').replace(/\s+/g, ' ').trim();
  return flat.length <= max ? flat : `${flat.slice(0, max - 1).trimEnd()}…`;
}

export function daysSince(iso: string, now = new Date()): number {
  const then = new Date(iso);
  if (Number.isNaN(then.getTime())) return 0;
  const ms = now.getTime() - then.getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}

export function formatDate(iso: string, lang: 'ar' | 'en'): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return new Intl.DateTimeFormat(lang === 'ar' ? 'ar-EG' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(d);
}

export function todayIso(): string {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function newId(prefix = 'id'): string {
  const rand =
    typeof crypto !== 'undefined' && 'randomUUID' in crypto
      ? crypto.randomUUID().replace(/-/g, '').slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return `${prefix}_${rand}`;
}

export function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return url;
  }
}
