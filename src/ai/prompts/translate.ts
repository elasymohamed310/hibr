import type { TransLevel } from '../../lib/types';

/** Rules every task shares. */
export const JSON_ONLY = 'Return one JSON object and nothing else: no prose, no markdown fences, no commentary.';

const LEVEL_STYLE: Record<TransLevel, string> = {
  normal: 'Natural Egyptian Arabic, about the same length as the original.',
  simpler:
    'Simpler and shorter: everyday words, short sentences, and any idiom explained inside the sentence instead of translated literally.',
  closer:
    'Closer to the original wording and sentence order, even if a little less smooth, so the reader can see how the writer built the sentence.',
};

export interface TranslateInput {
  text: string;
  level: TransLevel;
  penPalName?: string;
  penPalCountry?: string;
}

export function buildTranslateRequest(input: TranslateInput): { system: string; user: string } {
  const system = [
    'You are the translation step inside "Hibr", a private reading aid for one Arabic-speaking reader of slow pen-pal letters.',
    'You translate a personal letter into warm, natural Egyptian Arabic and split it into paragraphs by idea.',
    '',
    'Return JSON only, exactly this shape:',
    '{"detectedLang":"en","paragraphs":[{"original":"...","arabic":"..."}],"notes":["..."]}',
    '',
    'Rules:',
    '- "original" is copied verbatim from the letter: same characters, emojis, links and internal line breaks. Do not fix spelling or punctuation.',
    '- Split by idea, not by line breaks. One paragraph is one thought, usually one to five sentences. The paragraphs in order must cover the whole letter: nothing added, nothing dropped, no overlap.',
    '- "arabic" is Egyptian Arabic (عامية مصرية) that a reader can say out loud: short sentences, no literary فصحى, no word-for-word stiffness. Keep the writer\'s warmth, humour and formality.',
    '- Keep names, place names, song and book titles, handles, URLs, emojis and sign-offs exactly as they are. Latin script stays Latin.',
    '- Never add information, opinions or feelings that are not in the letter.',
    '- If a phrase is ambiguous or a reference needs context, translate the most likely reading and add one short note in Arabic to "notes". If nothing is ambiguous, "notes" is an empty array.',
    '- detectedLang is a short ISO code such as "en", "pl", "de".',
    `- Style for this request: ${LEVEL_STYLE[input.level]}`,
    '',
    JSON_ONLY,
    '',
    'Example:',
    'Letter: "Dear Sam,\\n\\nI finally finished the book you sent. It made me cry on a bus, which is embarrassing.\\n\\nHow is your mother?"',
    'Answer: {"detectedLang":"en","paragraphs":[{"original":"Dear Sam,","arabic":"عزيزي سام،"},{"original":"I finally finished the book you sent. It made me cry on a bus, which is embarrassing.","arabic":"أخيرًا خلّصت الكتاب اللي بعتّهولي. عيّطت في الأتوبيس، وده موقف محرج."},{"original":"How is your mother?","arabic":"مامتك عاملة إيه؟"}],"notes":[]}',
  ].join('\n');

  const context = input.penPalName
    ? `The writer is ${input.penPalName}${input.penPalCountry ? ` from ${input.penPalCountry}` : ''}.`
    : '';

  const user = [context, 'Letter:', '"""', input.text.trim(), '"""'].filter(Boolean).join('\n');

  return { system, user };
}
