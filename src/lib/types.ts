export type Direction = 'in' | 'out';
export type TransLevel = 'normal' | 'simpler' | 'closer';
/**
 * draft: a letter you wrote and saved, waiting for the other side to answer.
 * new/analyzed/failed: a letter that came in, from the moment it is pasted.
 */
export type LetterStatus = 'draft' | 'new' | 'analyzed' | 'failed';
export type Confidence = 'low' | 'med' | 'high';

export type DetailType = 'pet' | 'song' | 'book' | 'place' | 'person' | 'study' | 'work' | 'other';

export interface Paragraph {
  original: string;
  arabic: string;
}

export interface Translation {
  level: TransLevel;
  detectedLang: string;
  paragraphs: Paragraph[];
  notes: string[];
  createdAt: string;
}

export interface DigestQuestion {
  id: string;
  text: string;
  answered: boolean;
}

export interface Digest {
  questions: DigestQuestion[];
  news: string[];
  details: { type: DetailType; value: string }[];
  links: { url: string; purpose: string }[];
  emotions: { label: string; evidence: string }[];
}

export interface Letter {
  id: string;
  penPalId: string;
  direction: Direction;
  /** Calendar date the letter is dated, ISO yyyy-mm-dd. */
  date: string;
  createdAt: string;
  originalText: string;
  detectedLang: string;
  translation?: Translation;
  digest?: Digest;
  /** Where the analysis came from: a live model, or the bundled demo. */
  analysisSource?: 'ai' | 'demo';
  status: LetterStatus;
  /**
   * The exchange this letter belongs to: the id of the letter that opened it.
   * The opening letter carries its own id. Missing on older, standalone letters.
   */
  threadId?: string;
  /**
   * When you marked the letter as sent. Copying is not sending, so this is only
   * set by an explicit tap; until then the letter is a saved draft.
   */
  sentAt?: string;
  demo?: boolean;
}

export interface PenPal {
  id: string;
  name: string;
  country: string;
  nativeLang: string;
  notes: string[];
  facts: string[];
  boundaries: string[];
  interests: string[];
  createdAt: string;
  demo?: boolean;
}

export type ProviderId = 'anthropic' | 'gemini' | 'proxy';

export interface AppSettings {
  provider: ProviderId;
  apiKey: string;
  model: string;
  proxyUrl: string;
  uiLang: 'ar' | 'en';
  theme: 'paper' | 'dark';
  onboarded: boolean;
  seeded: boolean;
}

export const DEFAULT_MODELS: Record<ProviderId, string> = {
  anthropic: 'claude-sonnet-5-5',
  gemini: 'gemini-4-neon',
  proxy: 'claude-sonnet-5-5',
};

export const DEFAULT_SETTINGS: AppSettings = {
  provider: 'anthropic',
  apiKey: '',
  model: DEFAULT_MODELS.anthropic,
  proxyUrl: '',
  uiLang: 'ar',
  theme: 'paper',
  onboarded: false,
  seeded: false,
};
