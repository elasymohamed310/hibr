import { describe, expect, it } from 'vitest';
import { detectLanguage } from '../src/lib/lang';

describe('detectLanguage', () => {
  it('detects Arabic script', () => {
    expect(detectLanguage('الشتا وصل وارسو أخيرًا، والمدينة ابيضّت')).toBe('ar');
  });

  it('detects English from common words', () => {
    expect(
      detectLanguage('Dear friend, the winter is here and you should come with your family'),
    ).toBe('en');
  });

  it('detects Polish from diacritics and common words', () => {
    expect(detectLanguage('Nie wiem czy wiesz, ale jest bardzo zimno i śnieg')).toBe('pl');
  });

  it('returns unknown for very short input', () => {
    expect(detectLanguage('hi')).toBe('unknown');
    expect(detectLanguage('')).toBe('unknown');
  });
});
