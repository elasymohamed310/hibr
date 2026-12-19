import type { AppSettings, Digest, Letter, PenPal, TransLevel, Translation } from '../lib/types';
import { newId, splitParagraphs } from '../lib/text';
import { AiError, type AiConfig } from './client';
import { DigestSchema, TranslationSchema } from './schemas';
import { runStructured } from './run';
import { buildTranslateRequest } from './prompts/translate';
import { buildDigestRequest } from './prompts/digest';
import { findDemoAnalysis } from '../lib/demo';

export type AnalyzeStep = 'translate' | 'digest';

export interface AnalyzeInput {
  text: string;
  penPal?: Pick<PenPal, 'name' | 'country'>;
  settings: AppSettings;
  onStep?: (step: AnalyzeStep) => void;
  signal?: AbortSignal;
}

export interface AnalyzeResult {
  translation: Translation;
  digest: Digest;
  source: 'ai' | 'demo';
}

export function toAiConfig(settings: AppSettings): AiConfig {
  return {
    provider: settings.provider,
    apiKey: settings.apiKey,
    model: settings.model,
    proxyUrl: settings.proxyUrl,
  };
}

export function hasUsableKey(settings: AppSettings): boolean {
  if (settings.provider === 'proxy') return settings.proxyUrl.trim().length > 0;
  return settings.apiKey.trim().length > 0;
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function normalise(text: string): string {
  return text.replace(/\s+/g, ' ').trim().toLowerCase();
}

/**
 * Phase 1 heart: one translation call, one digest call. The demo letters get
 * their saved analysis instead, so the app can be explored with no key at all.
 */
export async function analyzeLetter(input: AnalyzeInput): Promise<AnalyzeResult> {
  const text = input.text.trim();
  const demo = findDemoAnalysis(normalise(text));
  if (demo) {
    input.onStep?.('translate');
    await wait(450);
    input.onStep?.('digest');
    await wait(550);
    return {
      translation: { ...demo.translation, createdAt: new Date().toISOString() },
      digest: demo.digest,
      source: 'demo',
    };
  }

  if (!hasUsableKey(input.settings)) {
    throw new AiError('config', 'No API key configured.');
  }

  const config = toAiConfig(input.settings);

  input.onStep?.('translate');
  const translateRequest = buildTranslateRequest({
    text,
    level: 'normal',
    penPalName: input.penPal?.name,
    penPalCountry: input.penPal?.country,
  });
  const translated = await runStructured({
    config,
    schema: TranslationSchema,
    task: 'translation',
    temperature: 0.2,
    maxTokens: 3000,
    signal: input.signal,
    ...translateRequest,
  });

  input.onStep?.('digest');
  const digestRequest = buildDigestRequest({ text, penPalName: input.penPal?.name });
  const digest = await runStructured({
    config,
    schema: DigestSchema,
    task: 'digest',
    temperature: 0.2,
    maxTokens: 1600,
    signal: input.signal,
    ...digestRequest,
  });

  return {
    translation: {
      level: 'normal',
      detectedLang: translated.detectedLang,
      paragraphs: translated.paragraphs,
      notes: translated.notes ?? [],
      createdAt: new Date().toISOString(),
    },
    digest: {
      questions: (digest.questions ?? []).map((q) => ({ id: newId('q'), text: q.text, answered: false })),
      news: digest.news ?? [],
      details: digest.details ?? [],
      links: digest.links ?? [],
      emotions: digest.emotions ?? [],
    },
    source: 'ai',
  };
}

/** Re-runs only the translation at another level, keeping the digest as it is. */
export async function retranslateLetter(input: {
  letter: Letter;
  level: TransLevel;
  settings: AppSettings;
  penPal?: Pick<PenPal, 'name' | 'country'>;
}): Promise<Translation> {
  const demo = findDemoAnalysis(normalise(input.letter.originalText));
  if (demo) {
    await wait(400);
    if (input.level === 'normal') return { ...demo.translation, createdAt: new Date().toISOString() };
    // The bundled demo carries one level; a second level falls back to a
    // re-split of the saved paragraphs so the control still does something.
    return {
      ...demo.translation,
      level: input.level,
      paragraphs: demo.translation.paragraphs,
      createdAt: new Date().toISOString(),
    };
  }

  if (!hasUsableKey(input.settings)) throw new AiError('config', 'No API key configured.');

  const request = buildTranslateRequest({
    text: input.letter.originalText,
    level: input.level,
    penPalName: input.penPal?.name,
    penPalCountry: input.penPal?.country,
  });

  const translated = await runStructured({
    config: toAiConfig(input.settings),
    schema: TranslationSchema,
    task: 'translation',
    temperature: 0.2,
    maxTokens: 3000,
    ...request,
  });

  return {
    level: input.level,
    detectedLang: translated.detectedLang,
    paragraphs: translated.paragraphs,
    notes: translated.notes ?? [],
    createdAt: new Date().toISOString(),
  };
}

/** Last-resort split used by tests and by the demo importer. */
export function fallbackParagraphs(text: string): { original: string; arabic: string }[] {
  return splitParagraphs(text).map((original) => ({ original, arabic: '' }));
}
