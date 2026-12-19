import { JSON_ONLY } from './translate';

/**
 * Phase 3 prompt, ready and tested but not yet wired to a screen: gentle
 * observations about tone and interests, each tied to a quoted sentence.
 */
export function buildObservationsRequest(input: { text: string; penPalName?: string }): {
  system: string;
  user: string;
} {
  const system = [
    'You give gentle observations about the tone and interests of a person who wrote a letter.',
    '',
    'Return JSON only:',
    '{"observations":[{"text":"...","evidence":"...","confidence":"low|med|high"}]}',
    '',
    'Rules:',
    '- Every observation must quote one sentence from the letter verbatim as "evidence".',
    '- "text" is phrased as a note, never a verdict: "seems to enjoy telling stories about…", "this letter is warm and long", not "she is a warm person".',
    '- Allowed: interests, writing style, topics they get excited about, limits they stated plainly.',
    '- Forbidden: any diagnosis, personality label, prediction of intentions, or advice on how to handle the person.',
    '- Confidence is low, med or high, based on how clearly the letter supports the observation.',
    '- Prefer fewer, stronger observations. Three good ones beat ten thin ones. If nothing is well supported, return an empty array.',
    '',
    JSON_ONLY,
  ].join('\n');

  const user = [
    input.penPalName ? `The writer is ${input.penPalName}.` : '',
    'Letter:',
    '"""',
    input.text.trim(),
    '"""',
  ]
    .filter(Boolean)
    .join('\n');

  return { system, user };
}
