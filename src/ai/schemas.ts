import { z } from 'zod';

/** Every AI task answers with one of these shapes; anything else is repaired once. */

export const TranslationSchema = z.object({
  detectedLang: z.string().min(2).max(40),
  paragraphs: z
    .array(
      z.object({
        original: z.string().min(1),
        arabic: z.string().min(1),
      }),
    )
    .min(1),
  notes: z.array(z.string()).default([]),
});

export const DigestSchema = z.object({
  questions: z.array(z.object({ text: z.string().min(1) })).default([]),
  news: z.array(z.string().min(1)).default([]),
  details: z
    .array(
      z.object({
        type: z.enum(['pet', 'song', 'book', 'place', 'person', 'study', 'work', 'other']),
        value: z.string().min(1),
      }),
    )
    .default([]),
  links: z
    .array(z.object({ url: z.string().min(1), purpose: z.string().min(1) }))
    .default([]),
  emotions: z
    .array(z.object({ label: z.string().min(1), evidence: z.string().min(1) }))
    .default([]),
});

export const ObservationsSchema = z.object({
  observations: z
    .array(
      z.object({
        text: z.string().min(1),
        evidence: z.string().min(1),
        confidence: z.enum(['low', 'med', 'high']),
      }),
    )
    .default([]),
});

export type TranslationPayload = z.infer<typeof TranslationSchema>;
export type DigestPayload = z.infer<typeof DigestSchema>;
export type ObservationsPayload = z.infer<typeof ObservationsSchema>;

/** Pulls JSON out of a model answer, tolerating code fences and stray prose. */
export function parseJsonLoose(raw: string): unknown {
  if (typeof raw !== 'string') return null;
  let text = raw.trim();
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) text = fence[1].trim();
  const first = text.indexOf('{');
  const last = text.lastIndexOf('}');
  if (first === -1 || last === -1 || last <= first) return null;
  const slice = text.slice(first, last + 1);
  try {
    return JSON.parse(slice);
  } catch {
    // A trailing comma before a closing brace is the most common near-miss.
    try {
      return JSON.parse(slice.replace(/,\s*([}\]])/g, '$1'));
    } catch {
      return null;
    }
  }
}
