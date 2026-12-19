import { JSON_ONLY } from './translate';

export function buildDigestRequest(input: { text: string; penPalName?: string }): {
  system: string;
  user: string;
} {
  const system = [
    'You read one personal letter and return a compact digest that helps the reader remember it and answer it well.',
    '',
    'Return JSON only, exactly this shape:',
    '{"questions":[{"text":"..."}],"news":["..."],"details":[{"type":"pet","value":"..."}],"links":[{"url":"...","purpose":"..."}],"emotions":[{"label":"...","evidence":"..."}]}',
    '',
    'Rules:',
    '- Use only what is written in the letter. If a list has nothing, return an empty array. Never invent a detail to fill a card.',
    '- questions: every question the writer asks the reader, phrased in Egyptian Arabic as it was meant, one short question each. Count faithfully: three questions in the letter means three entries.',
    '- news: events, plans and updates the writer shared, one short Egyptian-Arabic sentence each.',
    '- details: specifics worth remembering. "type" is one of pet, song, book, place, person, study, work, other. "value" stays as written in the letter (Latin names stay Latin) with a short Arabic gloss in parentheses when it helps.',
    '- links: every URL in the letter with a short Arabic purpose. Copy each URL character for character, including query strings.',
    '- emotions: feelings the writer shows, each with the exact sentence from the letter as "evidence", copied verbatim in the original language. Prefer few and real. Never diagnose, label the person, or guess intentions.',
    '- No advice, no interpretation of the writer, no invented content.',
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
