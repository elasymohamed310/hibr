import { describe, expect, it } from 'vitest';
import { buildTranslateRequest } from '../src/ai/prompts/translate';
import { buildDigestRequest } from '../src/ai/prompts/digest';
import { buildObservationsRequest } from '../src/ai/prompts/observations';

describe('translation prompt', () => {
  it('carries the letter and the JSON contract', () => {
    const request = buildTranslateRequest({ text: 'Dear Sam, hello.', level: 'normal' });
    expect(request.user).toContain('Dear Sam, hello.');
    expect(request.system).toContain('"paragraphs"');
    expect(request.system).toContain('Egyptian Arabic');
  });

  it('changes the style line with the level', () => {
    const simpler = buildTranslateRequest({ text: 'x', level: 'simpler' }).system;
    const closer = buildTranslateRequest({ text: 'x', level: 'closer' }).system;
    expect(simpler).toContain('Simpler and shorter');
    expect(closer).toContain('Closer to the original wording');
    expect(simpler).not.toBe(closer);
  });

  it('mentions the pen pal when known', () => {
    const request = buildTranslateRequest({ text: 'x', level: 'normal', penPalName: 'Marta', penPalCountry: 'Poland' });
    expect(request.user).toContain('Marta');
    expect(request.user).toContain('Poland');
  });
});

describe('digest prompt', () => {
  it('asks for every digest card and forbids invention', () => {
    const request = buildDigestRequest({ text: 'Three questions. How are you?', penPalName: 'Marta' });
    for (const key of ['questions', 'news', 'details', 'links', 'emotions']) {
      expect(request.system).toContain(key);
    }
    expect(request.system).toContain('Never invent');
    expect(request.user).toContain('How are you?');
  });
});

describe('observations prompt', () => {
  it('forbids diagnoses and requires evidence', () => {
    const request = buildObservationsRequest({ text: 'I take my time to rest.' });
    expect(request.system).toContain('diagnosis');
    expect(request.system).toContain('evidence');
    expect(request.system).toContain('confidence');
  });
});
