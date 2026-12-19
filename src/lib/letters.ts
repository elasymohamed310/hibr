import type { Digest, Letter, Translation } from './types';
import { detectLanguage } from './lang';
import { newId, todayIso } from './text';

/**
 * Letter builders shared by the screens and the tests. The paste screen and
 * the reply flow must produce exactly the same shape, so it lives here once.
 */

export interface OutboundLetterInput {
  text: string;
  penPalId: string;
  /** Calendar date, ISO yyyy-mm-dd. Defaults to today. */
  date?: string;
  now?: Date;
}

/**
 * The first letter of an exchange: your own words, no translation and no
 * digest, because there is nothing to understand yet. It opens the thread.
 */
export function newOutboundLetter(input: OutboundLetterInput): Letter {
  const text = input.text.trim();
  const id = newId('letter');
  return {
    id,
    penPalId: input.penPalId,
    direction: 'out',
    date: input.date ?? todayIso(),
    createdAt: (input.now ?? new Date()).toISOString(),
    originalText: text,
    detectedLang: detectLanguage(text),
    status: 'draft',
    threadId: id,
  };
}

export interface InboundLetterInput {
  text: string;
  penPalId: string;
  translation?: Translation;
  digest?: Digest;
  analysisSource?: 'ai' | 'demo';
  /** The exchange this letter answers. Omit for a letter that opens its own. */
  threadId?: string;
  date?: string;
  now?: Date;
}

/**
 * A letter that came in: analysed, and attached to an exchange when it is a
 * reply. The thread keeps the id of the letter that opened it.
 */
export function newInboundLetter(input: InboundLetterInput): Letter {
  const text = input.text.trim();
  const id = newId('letter');
  const analysed = !!input.translation && !!input.digest;
  return {
    id,
    penPalId: input.penPalId,
    direction: 'in',
    date: input.date ?? todayIso(),
    createdAt: (input.now ?? new Date()).toISOString(),
    originalText: text,
    detectedLang: input.translation?.detectedLang || detectLanguage(text),
    translation: input.translation,
    digest: input.digest,
    analysisSource: input.analysisSource,
    status: analysed ? 'analyzed' : 'new',
    threadId: input.threadId,
  };
}
