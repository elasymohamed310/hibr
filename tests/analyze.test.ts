import { afterEach, describe, expect, it, vi } from 'vitest';
import { analyzeLetter, hasUsableKey, retranslateLetter } from '../src/ai/analyze';
import { DEMO_LETTERS } from '../src/lib/demo';
import { DEFAULT_SETTINGS, type AppSettings } from '../src/lib/types';

const baseSettings: AppSettings = {
  ...DEFAULT_SETTINGS,
  provider: 'anthropic',
  apiKey: 'test-key',
  model: 'claude-sonnet-5-5',
};

function reply(text: string): Response {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ content: [{ type: 'text', text }] }),
  } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('hasUsableKey', () => {
  it('needs a key for a provider and a URL for a proxy', () => {
    expect(hasUsableKey({ ...DEFAULT_SETTINGS, apiKey: '' })).toBe(false);
    expect(hasUsableKey({ ...DEFAULT_SETTINGS, apiKey: 'x' })).toBe(true);
    expect(hasUsableKey({ ...DEFAULT_SETTINGS, provider: 'proxy', proxyUrl: '' })).toBe(false);
    expect(hasUsableKey({ ...DEFAULT_SETTINGS, provider: 'proxy', proxyUrl: 'https://p' })).toBe(true);
  });
});

describe('demo analysis', () => {
  it('returns the saved demo analysis with no network call', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);

    const steps: string[] = [];
    const result = await analyzeLetter({
      text: DEMO_LETTERS[0].originalText,
      settings: { ...DEFAULT_SETTINGS, apiKey: '' },
      onStep: (step) => steps.push(step),
    });

    expect(result.source).toBe('demo');
    expect(result.translation.paragraphs.length).toBeGreaterThan(5);
    expect(result.digest.questions).toHaveLength(3);
    expect(steps).toEqual(['translate', 'digest']);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('matches the demo letter even with different whitespace', async () => {
    const messy = `  ${DEMO_LETTERS[1].originalText.replace(/\n/g, '\n\n')}  `;
    const result = await analyzeLetter({ text: messy, settings: { ...DEFAULT_SETTINGS, apiKey: '' } });
    expect(result.source).toBe('demo');
  });

  it('refuses a new letter with no key', async () => {
    await expect(
      analyzeLetter({ text: 'A brand new letter that is not the demo.', settings: { ...DEFAULT_SETTINGS, apiKey: '' } }),
    ).rejects.toMatchObject({ kind: 'config' });
  });
});

describe('live analysis', () => {
  it('runs translation then digest and gives every question an id', async () => {
    const translation = {
      detectedLang: 'en',
      paragraphs: [{ original: 'Dear Mohamed,', arabic: 'عزيزي محمد،' }],
      notes: ['ملاحظة'],
    };
    const digest = {
      questions: [{ text: 'هل بدأت تتعلم ألماني؟' }],
      news: ['بدأت شغل جديد.'],
      details: [{ type: 'pet', value: 'قطة اسمها مروتشيك' }],
      links: [],
      emotions: [{ label: 'حماس', evidence: 'I love it.' }],
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply(JSON.stringify(translation)))
      .mockResolvedValueOnce(reply(JSON.stringify(digest)));
    vi.stubGlobal('fetch', fetchMock);

    const result = await analyzeLetter({
      text: 'Dear Mohamed, I love it.',
      settings: baseSettings,
      penPal: { name: 'Marta', country: 'Poland' },
    });

    expect(result.source).toBe('ai');
    expect(result.translation.level).toBe('normal');
    expect(result.digest.questions[0].answered).toBe(false);
    expect(result.digest.questions[0].id).toMatch(/^q_/);
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it('re-runs only the translation for another level', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      reply(
        JSON.stringify({
          detectedLang: 'en',
          paragraphs: [{ original: 'Hi', arabic: 'أهلاً' }],
          notes: [],
        }),
      ),
    );
    vi.stubGlobal('fetch', fetchMock);

    const result = await retranslateLetter({
      letter: {
        id: 'l1',
        penPalId: 'p1',
        direction: 'in',
        date: '2026-12-16',
        createdAt: '2026-12-16T00:00:00.000Z',
        originalText: 'Hi there, this is a letter.',
        detectedLang: 'en',
        status: 'analyzed',
      },
      level: 'simpler',
      settings: baseSettings,
    });

    expect(result.level).toBe('simpler');
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body.system).toContain('Simpler and shorter');
  });
});
