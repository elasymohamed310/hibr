/**
 * Cheap, offline language detection for the paste screen. It is only a hint
 * shown to the user; the model reports the real language in its answer.
 */
const SCRIPT_TESTS: { code: string; re: RegExp }[] = [
  { code: 'ar', re: /[\u0600-\u06FF]/ },
  { code: 'ru', re: /[\u0400-\u04FF]/ },
  { code: 'ja', re: /[\u3040-\u30FF]/ },
  { code: 'zh', re: /[\u4E00-\u9FFF]/ },
  { code: 'ko', re: /[\uAC00-\uD7AF]/ },
  { code: 'he', re: /[\u0590-\u05FF]/ },
  { code: 'el', re: /[\u0370-\u03FF]/ },
];

/** Letter-frequency profiles for the Latin-script languages we care about. */
const LATIN_PROFILES: { code: string; letters: string }[] = [
  { code: 'en', letters: 'etaoinshrdlucmfwypvbgkjqxz' },
  { code: 'pl', letters: 'aioenwrzsctkydpmuljbghłfąęśćżźóń' },
  { code: 'de', letters: 'enisratdhulgomcbwfkpzäöüß' },
  { code: 'fr', letters: 'esaitnrulodcpmvqfgbhxjyèéàç' },
  { code: 'es', letters: 'eaosrnidlctumpbgvyqóíáñ' },
  { code: 'it', letters: 'eaionlrtscdupmvghfbzq' },
  { code: 'pt', letters: 'aeosrinmdutclpvgqãçõ' },
  { code: 'tr', letters: 'aeinrlıkdmyutsobgçşhz' },
];

const COMMON_WORDS: Record<string, string[]> = {
  en: ['the', 'and', 'you', 'that', 'with', 'have', 'for', 'was', 'this', 'but', 'your', 'will', 'dear'],
  pl: ['nie', 'się', 'jest', 'tak', 'jak', 'ale', 'dla', 'mnie', 'bardzo', 'ciebie', 'jestem', 'które'],
  de: ['und', 'der', 'ich', 'nicht', 'das', 'ist', 'mit', 'auch', 'wir', 'sehr', 'dich', 'habe'],
  fr: ['les', 'des', 'est', 'que', 'pour', 'dans', 'avec', 'vous', 'nous', 'mais', 'très'],
  es: ['que', 'los', 'las', 'por', 'con', 'para', 'una', 'esto', 'pero', 'muy', 'estoy'],
  it: ['che', 'non', 'per', 'con', 'una', 'sono', 'questo', 'anche', 'molto', 'ciao'],
  pt: ['que', 'não', 'para', 'com', 'uma', 'está', 'muito', 'você', 'também'],
  tr: ['bir', 've', 'bu', 'için', 'çok', 'ama', 'ben', 'sen', 'değil'],
};

export function detectLanguage(text: string): string {
  const sample = (text || '').trim();
  if (sample.length < 3) return 'unknown';

  for (const test of SCRIPT_TESTS) {
    if (test.re.test(sample)) return test.code;
  }

  const lower = sample.toLowerCase();
  const words = lower.match(/[\p{L}']+/gu) ?? [];
  if (words.length === 0) return 'unknown';

  let best = 'unknown';
  let bestScore = 0;

  for (const [code, list] of Object.entries(COMMON_WORDS)) {
    const hits = words.filter((w) => list.includes(w)).length;
    const score = hits / Math.max(words.length, 1);
    if (hits >= 2 && score > bestScore) {
      bestScore = score;
      best = code;
    }
  }
  if (best !== 'unknown') return best;

  // Fall back to character-profile overlap.
  const counts = new Map<string, number>();
  for (const ch of lower) {
    if (/\p{L}/u.test(ch)) counts.set(ch, (counts.get(ch) ?? 0) + 1);
  }
  const ranked = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12);
  for (const profile of LATIN_PROFILES) {
    const score = ranked.reduce((acc, [ch]) => acc + (profile.letters.includes(ch) ? 1 : 0), 0);
    if (score > bestScore) {
      bestScore = score;
      best = profile.code;
    }
  }
  return best;
}
