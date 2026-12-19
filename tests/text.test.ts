import { describe, expect, it } from 'vitest';
import { countWords, daysSince, snippet, splitParagraphs, todayIso } from '../src/lib/text';

describe('countWords', () => {
  it('counts words in mixed Arabic and English', () => {
    expect(countWords('hello dear friend')).toBe(3);
    expect(countWords('عزيزي محمد، الشتا وصل')).toBe(4);
    expect(countWords('   ')).toBe(0);
  });
});

describe('splitParagraphs', () => {
  it('splits on blank lines first', () => {
    const text = 'First paragraph.\nStill first.\n\nSecond paragraph.';
    expect(splitParagraphs(text)).toEqual(['First paragraph.\nStill first.', 'Second paragraph.']);
  });

  it('falls back to single line breaks', () => {
    expect(splitParagraphs('One\nTwo\nThree')).toEqual(['One', 'Two', 'Three']);
  });

  it('returns an empty list for empty text', () => {
    expect(splitParagraphs('  \n ')).toEqual([]);
  });
});

describe('snippet', () => {
  it('keeps short text and truncates long text with an ellipsis', () => {
    expect(snippet('short', 20)).toBe('short');
    const out = snippet('a'.repeat(60), 20);
    expect(out.length).toBeLessThanOrEqual(20);
    expect(out.endsWith('…')).toBe(true);
  });
});

describe('daysSince', () => {
  it('counts whole days and never goes negative', () => {
    const now = new Date('2026-12-19T12:00:00.000Z');
    expect(daysSince('2026-12-16T12:00:00.000Z', now)).toBe(3);
    expect(daysSince('2026-12-20T12:00:00.000Z', now)).toBe(0);
  });
});

describe('todayIso', () => {
  it('is a plain yyyy-mm-dd date', () => {
    expect(todayIso()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
  });
});
