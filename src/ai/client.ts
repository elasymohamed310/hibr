import type { ProviderId } from '../lib/types';

export type AiErrorKind = 'auth' | 'rate' | 'network' | 'format' | 'config' | 'unknown';

export class AiError extends Error {
  kind: AiErrorKind;

  constructor(kind: AiErrorKind, message: string) {
    super(message);
    this.name = 'AiError';
    this.kind = kind;
  }
}

export interface AiConfig {
  provider: ProviderId;
  apiKey: string;
  model: string;
  proxyUrl: string;
}

export interface CallOptions {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
  signal?: AbortSignal;
}

const ANTHROPIC_URL = 'https://api.anthropic.com/v1/messages';
const ANTHROPIC_VERSION = '2023-06-01';
const GEMINI_BASE = 'https://generativelanguage.googleapis.com/v1beta/models';

function assertConfigured(config: AiConfig): void {
  if (config.provider === 'proxy') {
    if (!config.proxyUrl.trim()) throw new AiError('config', 'Proxy URL is missing.');
    return;
  }
  if (!config.apiKey.trim()) throw new AiError('config', 'API key is missing.');
  if (!config.model.trim()) throw new AiError('config', 'Model is missing.');
}

function mapHttpError(status: number, body: string): AiError {
  const detail = body.slice(0, 300);
  if (status === 401 || status === 403) return new AiError('auth', `Provider rejected the key (${status}). ${detail}`);
  if (status === 429) return new AiError('rate', `Provider rate limit (429). ${detail}`);
  if (status === 400 && /api[_ ]?key|credential/i.test(body)) {
    return new AiError('auth', `Provider rejected the key (400). ${detail}`);
  }
  if (status >= 500) return new AiError('network', `Provider unavailable (${status}). ${detail}`);
  return new AiError('unknown', `Provider error (${status}). ${detail}`);
}

async function readJson(response: Response): Promise<any> {
  const text = await response.text();
  if (!response.ok) throw mapHttpError(response.status, text);
  try {
    return JSON.parse(text);
  } catch {
    throw new AiError('format', 'Provider returned a non-JSON body.');
  }
}

function joinTextParts(parts: unknown): string {
  if (!Array.isArray(parts)) return '';
  return parts
    .map((part: any) => (typeof part?.text === 'string' ? part.text : ''))
    .filter(Boolean)
    .join('\n')
    .trim();
}

async function callAnthropic(config: AiConfig, opts: CallOptions): Promise<string> {
  const response = await fetch(ANTHROPIC_URL, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': config.apiKey.trim(),
      'anthropic-version': ANTHROPIC_VERSION,
      // Required for direct calls from a browser origin.
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: config.model.trim(),
      max_tokens: opts.maxTokens ?? 2600,
      temperature: opts.temperature ?? 0.2,
      system: opts.system,
      messages: [{ role: 'user', content: opts.user }],
    }),
    signal: opts.signal,
  });
  const data = await readJson(response);
  const text = joinTextParts(data?.content);
  if (!text) throw new AiError('format', 'Empty answer from the provider.');
  return text;
}

async function callGemini(config: AiConfig, opts: CallOptions): Promise<string> {
  const url = `${GEMINI_BASE}/${encodeURIComponent(config.model.trim())}:generateContent`;
  const response = await fetch(url, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-goog-api-key': config.apiKey.trim(),
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: opts.system }] },
      contents: [{ role: 'user', parts: [{ text: opts.user }] }],
      generationConfig: {
        temperature: opts.temperature ?? 0.2,
        maxOutputTokens: opts.maxTokens ?? 2600,
        responseMimeType: 'application/json',
      },
    }),
    signal: opts.signal,
  });
  const data = await readJson(response);
  const parts = data?.candidates?.[0]?.content?.parts;
  const text = joinTextParts(parts);
  if (!text) {
    const reason = data?.candidates?.[0]?.finishReason;
    throw new AiError('format', `Empty answer from the provider${reason ? ` (${reason})` : ''}.`);
  }
  return text;
}

/**
 * A proxy keeps the key off the device: it accepts the same body and returns
 * { text } (or an Anthropic-shaped { content: [...] }).
 */
async function callProxy(config: AiConfig, opts: CallOptions): Promise<string> {
  const response = await fetch(config.proxyUrl.trim(), {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      model: config.model.trim(),
      system: opts.system,
      user: opts.user,
      temperature: opts.temperature ?? 0.2,
      maxTokens: opts.maxTokens ?? 2600,
      json: true,
    }),
    signal: opts.signal,
  });
  const data = await readJson(response);
  if (typeof data?.text === 'string' && data.text.trim()) return data.text.trim();
  const joined = joinTextParts(data?.content);
  if (joined) return joined;
  throw new AiError('format', 'Empty answer from the proxy.');
}

export async function callModel(config: AiConfig, opts: CallOptions): Promise<string> {
  assertConfigured(config);
  try {
    if (config.provider === 'gemini') return await callGemini(config, opts);
    if (config.provider === 'proxy') return await callProxy(config, opts);
    return await callAnthropic(config, opts);
  } catch (error) {
    if (error instanceof AiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    const message = error instanceof Error ? error.message : String(error);
    throw new AiError('network', message);
  }
}

/** Smallest possible request: proves the key, the model and CORS all work. */
export async function testConnection(config: AiConfig): Promise<void> {
  const answer = await callModel(config, {
    system: 'You answer with JSON only.',
    user: 'Reply with exactly {"ok":true} and nothing else.',
    temperature: 0,
    maxTokens: 32,
  });
  if (!/"ok"\s*:\s*true/.test(answer)) {
    throw new AiError('format', 'The provider answered, but not in the expected shape.');
  }
}
