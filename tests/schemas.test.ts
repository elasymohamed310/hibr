import { describe, expect, it } from 'vitest';
import { DigestSchema, ObservationsSchema, TranslationSchema, parseJsonLoose } from '../src/ai/schemas';
import { DEMO_LETTERS } from '../src/lib/demo';

describe('parseJsonLoose', () => {
  it('reads plain JSON', () => {
    expect(parseJsonLoose('{"a":1}')).toEqual({ a: 1 });
  });

  it('reads JSON inside a markdown fence', () => {
    expect(parseJsonLoose('```json\n{"a":2}\n```')).toEqual({ a: 2 });
  });

  it('ignores prose around the object', () => {
    expect(parseJsonLoose('Here you go:\n{"a":3}\nHope it helps')).toEqual({ a: 3 });
  });

  it('repairs a trailing comma', () => {
    expect(parseJsonLoose('{"a":4,}')).toEqual({ a: 4 });
  });

  it('returns null when there is no object', () => {
    expect(parseJsonLoose('no json here')).toBeNull();
  });
});

describe('TranslationSchema', () => {
  it('accepts a valid payload', () => {
    const parsed = TranslationSchema.safeParse({
      detectedLang: 'en',
      paragraphs: [{ original: 'Dear Sam,', arabic: 'عزيزي سام،' }],
      notes: [],
    });
    expect(parsed.success).toBe(true);
  });

  it('rejects an empty paragraph list', () => {
    const parsed = TranslationSchema.safeParse({ detectedLang: 'en', paragraphs: [], notes: [] });
    expect(parsed.success).toBe(false);
  });

  it('rejects a paragraph with an empty translation', () => {
    const parsed = TranslationSchema.safeParse({
      detectedLang: 'en',
      paragraphs: [{ original: 'Hello', arabic: '' }],
    });
    expect(parsed.success).toBe(false);
  });
});

describe('DigestSchema', () => {
  it('fills missing lists with empty arrays', () => {
    const parsed = DigestSchema.parse({ questions: [{ text: 'How are you?' }] });
    expect(parsed.news).toEqual([]);
    expect(parsed.links).toEqual([]);
  });

  it('rejects an unknown detail type', () => {
    const parsed = DigestSchema.safeParse({
      details: [{ type: 'spaceship', value: 'x' }],
    });
    expect(parsed.success).toBe(false);
  });
});

describe('ObservationsSchema', () => {
  it('requires a confidence level', () => {
    expect(
      ObservationsSchema.safeParse({ observations: [{ text: 't', evidence: 'e' }] }).success,
    ).toBe(false);
    expect(
      ObservationsSchema.safeParse({
        observations: [{ text: 't', evidence: 'e', confidence: 'med' }],
      }).success,
    ).toBe(true);
  });
});

describe('demo data', () => {
  it('every analysed demo letter carries a schema-valid translation and digest', () => {
    // The demo also ships the letter that opens the exchange, which is your own
    // words and has nothing to translate until the reply arrives.
    const analysed = DEMO_LETTERS.filter((letter) => letter.translation && letter.digest);
    expect(analysed.length).toBe(2);
    for (const letter of analysed) {
      expect(letter.translation).toBeTruthy();
      expect(letter.digest).toBeTruthy();
      const translation = TranslationSchema.safeParse({
        detectedLang: letter.translation!.detectedLang,
        paragraphs: letter.translation!.paragraphs,
        notes: letter.translation!.notes,
      });
      expect(translation.success).toBe(true);
      const digest = DigestSchema.safeParse({
        questions: letter.digest!.questions.map((question) => ({ text: question.text })),
        news: letter.digest!.news,
        details: letter.digest!.details,
        links: letter.digest!.links,
        emotions: letter.digest!.emotions,
      });
      expect(digest.success).toBe(true);
    }
  });

  it('the demo letter covers three questions and one link', () => {
    const first = DEMO_LETTERS[0];
    expect(first.digest!.questions.length).toBe(3);
    expect(first.digest!.links[0].url).toContain('open.spotify.com');
  });
});
