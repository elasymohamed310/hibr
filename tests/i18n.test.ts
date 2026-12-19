import { describe, expect, it } from 'vitest';
import { fmtNum, langLabel, pluralLabel, sincePhrase, translate } from '../src/lib/i18n';

describe('Arabic plurals', () => {
  it('uses the right form for 1, 2, 3-10 and 11+', () => {
    expect(pluralLabel('questions', 1, 'ar')).toBe('سؤال واحد');
    expect(pluralLabel('questions', 2, 'ar')).toBe('سؤالين');
    expect(pluralLabel('questions', 3, 'ar')).toBe('٣ أسئلة');
    expect(pluralLabel('questions', 11, 'ar')).toBe('١١ سؤال');

    expect(pluralLabel('letters', 1, 'ar')).toBe('رسالة واحدة');
    expect(pluralLabel('letters', 2, 'ar')).toBe('رسالتين');
    expect(pluralLabel('letters', 5, 'ar')).toBe('٥ رسائل');

    expect(pluralLabel('days', 2, 'ar')).toBe('يومين');
    expect(pluralLabel('days', 4, 'ar')).toBe('٤ أيام');
    expect(pluralLabel('days', 20, 'ar')).toBe('٢٠ يوم');
  });

  it('uses English forms in the English UI', () => {
    expect(pluralLabel('questions', 1, 'en')).toBe('1 question');
    expect(pluralLabel('questions', 3, 'en')).toBe('3 questions');
    expect(pluralLabel('letters', 2, 'en')).toBe('2 letters');
  });

  it('formats digits per language', () => {
    expect(fmtNum(356, 'ar')).toBe('٣٥٦');
    expect(fmtNum(356, 'en')).toBe('356');
  });

  it('phrases a since line', () => {
    expect(sincePhrase(0, 'ar')).toBe('النهاردة');
    expect(sincePhrase(3, 'ar')).toBe('من ٣ أيام');
    expect(sincePhrase(3, 'en')).toBe('3 days ago');
  });
});

describe('ui strings', () => {
  it('falls back to a known label for unknown languages', () => {
    expect(langLabel('unknown', 'ar')).toBe('مش معروف');
    expect(langLabel('pl', 'ar')).toBe('بولندي');
    expect(langLabel('de', 'en')).toBe('German');
  });

  it('interpolates variables', () => {
    expect(translate('ar', 'letters.questions', { n: 3 })).toContain('3');
    expect(translate('en', 'nav.letters')).toBe('Letters');
  });
});
