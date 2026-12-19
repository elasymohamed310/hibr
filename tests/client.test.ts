import { afterEach, describe, expect, it, vi } from 'vitest';
import { AiError, callModel, testConnection } from '../src/ai/client';

const CONFIG = { provider: 'anthropic' as const, apiKey: 'test-key', model: 'claude-sonnet-5-5', proxyUrl: '' };

function response(payload: unknown, status = 200): Response {
  return {
    ok: status >= 200 && status < 300,
    status,
    text: async () => JSON.stringify(payload),
  } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('anthropic provider', () => {
  it('sends the browser-safe headers and the model', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response({ content: [{ type: 'text', text: 'hello' }] }));
    vi.stubGlobal('fetch', fetchMock);

    const text = await callModel(CONFIG, { system: 'sys', user: 'usr', temperature: 0.2, maxTokens: 100 });
    expect(text).toBe('hello');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://api.anthropic.com/v1/messages');
    expect(init.headers['anthropic-dangerous-direct-browser-access']).toBe('true');
    expect(init.headers['anthropic-version']).toBe('2023-06-01');
    expect(init.headers['x-api-key']).toBe('test-key');

    const body = JSON.parse(init.body);
    expect(body.model).toBe('claude-sonnet-5-5');
    expect(body.system).toBe('sys');
    expect(body.messages[0]).toEqual({ role: 'user', content: 'usr' });
    expect(body.max_tokens).toBe(100);
  });

  it('joins several text blocks', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue(
        response({ content: [{ type: 'text', text: 'one' }, { type: 'text', text: 'two' }] }),
      ),
    );
    expect(await callModel(CONFIG, { system: 's', user: 'u' })).toBe('one\ntwo');
  });

  it('maps 401 to an auth error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: 'bad key' }, 401)));
    await expect(callModel(CONFIG, { system: 's', user: 'u' })).rejects.toMatchObject({
      kind: 'auth',
    });
  });

  it('maps 429 to a rate error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ error: 'slow down' }, 429)));
    await expect(callModel(CONFIG, { system: 's', user: 'u' })).rejects.toMatchObject({
      kind: 'rate',
    });
  });

  it('reports an empty answer as a format error', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ content: [] })));
    await expect(callModel(CONFIG, { system: 's', user: 'u' })).rejects.toBeInstanceOf(AiError);
  });

  it('refuses to call without a key', async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal('fetch', fetchMock);
    await expect(callModel({ ...CONFIG, apiKey: '' }, { system: 's', user: 'u' })).rejects.toMatchObject({
      kind: 'config',
    });
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe('gemini provider', () => {
  it('uses generateContent with a JSON response mode', async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      response({ candidates: [{ content: { parts: [{ text: '{"ok":true}' }] } }] }),
    );
    vi.stubGlobal('fetch', fetchMock);

    const config = { ...CONFIG, provider: 'gemini' as const, model: 'gemini-4-neon' };
    const text = await callModel(config, { system: 'sys', user: 'usr' });
    expect(text).toBe('{"ok":true}');

    const [url, init] = fetchMock.mock.calls[0];
    expect(String(url)).toContain('/models/gemini-4-neon:generateContent');
    const body = JSON.parse(init.body);
    expect(body.systemInstruction.parts[0].text).toBe('sys');
    expect(body.contents[0].parts[0].text).toBe('usr');
    expect(body.generationConfig.responseMimeType).toBe('application/json');
  });
});

describe('proxy provider', () => {
  it('posts the prompt and reads text back', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response({ text: 'from proxy' }));
    vi.stubGlobal('fetch', fetchMock);

    const config = { ...CONFIG, provider: 'proxy' as const, proxyUrl: 'https://proxy.example/x' };
    expect(await callModel(config, { system: 'sys', user: 'usr' })).toBe('from proxy');

    const [url, init] = fetchMock.mock.calls[0];
    expect(url).toBe('https://proxy.example/x');
    const body = JSON.parse(init.body);
    expect(body.user).toBe('usr');
    expect(body.system).toBe('sys');
  });
});

describe('testConnection', () => {
  it('passes on {"ok":true} and fails on anything else', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ content: [{ type: 'text', text: '{"ok":true}' }] })));
    await expect(testConnection(CONFIG)).resolves.toBeUndefined();

    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(response({ content: [{ type: 'text', text: 'sure!' }] })));
    await expect(testConnection(CONFIG)).rejects.toMatchObject({ kind: 'format' });
  });
});
