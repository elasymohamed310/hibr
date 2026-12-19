import { afterEach, describe, expect, it, vi } from 'vitest';
import { z } from 'zod';
import { runStructured } from '../src/ai/run';

const CONFIG = { provider: 'anthropic' as const, apiKey: 'k', model: 'm', proxyUrl: '' };
const Schema = z.object({ value: z.number() });

function reply(text: string): Response {
  return {
    ok: true,
    status: 200,
    text: async () => JSON.stringify({ content: [{ type: 'text', text }] }),
  } as unknown as Response;
}

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('runStructured', () => {
  it('accepts a valid first answer with one call', async () => {
    const fetchMock = vi.fn().mockResolvedValue(reply('{"value":7}'));
    vi.stubGlobal('fetch', fetchMock);

    const result = await runStructured({
      config: CONFIG,
      system: 's',
      user: 'u',
      schema: Schema,
      task: 'test',
    });
    expect(result).toEqual({ value: 7 });
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it('repairs once when the answer breaks the schema', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply('{"value":"seven"}'))
      .mockResolvedValueOnce(reply('{"value":7}'));
    vi.stubGlobal('fetch', fetchMock);

    const result = await runStructured({
      config: CONFIG,
      system: 's',
      user: 'u',
      schema: Schema,
      task: 'test',
    });
    expect(result).toEqual({ value: 7 });
    expect(fetchMock).toHaveBeenCalledTimes(2);

    const repairBody = JSON.parse(fetchMock.mock.calls[1][1].body);
    expect(repairBody.messages[0].content).toContain('did not match the required JSON schema');
    expect(repairBody.temperature).toBe(0);
  });

  it('throws a format error after a failed repair', async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(reply('nope'))
      .mockResolvedValueOnce(reply('still nope'));
    vi.stubGlobal('fetch', fetchMock);

    await expect(
      runStructured({ config: CONFIG, system: 's', user: 'u', schema: Schema, task: 'test' }),
    ).rejects.toMatchObject({ kind: 'format' });
    expect(fetchMock).toHaveBeenCalledTimes(2);
  });
});
