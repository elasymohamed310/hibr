import { describe, expect, it } from 'vitest';
import { groupThreads, inThread, replyAfter, threadIdOf, threadState } from '../src/lib/threads';
import type { Letter } from '../src/lib/types';

function letter(patch: Partial<Letter> & Pick<Letter, 'id' | 'direction' | 'createdAt'>): Letter {
  return {
    penPalId: 'p1',
    date: '2026-10-20',
    originalText: 'text',
    detectedLang: 'en',
    status: patch.direction === 'out' ? 'draft' : 'analyzed',
    ...patch,
  } as Letter;
}

const out = letter({
  id: 'out_1',
  direction: 'out',
  createdAt: '2026-10-20T09:00:00.000Z',
  threadId: 'out_1',
});
const reply = letter({
  id: 'in_1',
  direction: 'in',
  createdAt: '2026-10-28T09:00:00.000Z',
  threadId: 'out_1',
});
const older = letter({
  id: 'in_0',
  direction: 'in',
  createdAt: '2026-09-01T09:00:00.000Z',
});

describe('threadIdOf', () => {
  it('uses the stored exchange, and its own id for an older standalone letter', () => {
    expect(threadIdOf(out)).toBe('out_1');
    expect(threadIdOf(older)).toBe('in_0');
  });
});

describe('inThread', () => {
  it('returns one exchange oldest first and leaves other letters out', () => {
    expect(inThread([reply, older, out], 'out_1').map((item) => item.id)).toEqual(['out_1', 'in_1']);
  });
});

describe('threadState', () => {
  it('is a draft while the newest letter is yours and not marked sent', () => {
    expect(threadState([out])).toBe('draft');
    expect(threadState([])).toBe('empty');
  });

  it('is waiting only after you marked the letter as sent', () => {
    expect(threadState([{ ...out, sentAt: '2026-10-21T09:00:00.000Z' }])).toBe('waiting');
  });

  it('is replied once their letter is the newest one', () => {
    expect(threadState([out, reply])).toBe('replied');
  });
});

describe('groupThreads', () => {
  it('groups letters into exchanges, newest exchange first', () => {
    const threads = groupThreads([older, out, reply]);
    expect(threads).toHaveLength(2);
    expect(threads[0].rootId).toBe('out_1');
    expect(threads[0].letters.map((item) => item.id)).toEqual(['out_1', 'in_1']);
    expect(threads[0].state).toBe('replied');
    expect(threads[0].startedByYou).toBe(true);
    expect(threads[1].rootId).toBe('in_0');
    expect(threads[1].startedByYou).toBe(false);
  });

  it('keeps a saved letter as a draft when no reply has arrived', () => {
    expect(groupThreads([out])[0].state).toBe('draft');
    expect(groupThreads([{ ...out, sentAt: '2026-10-21T09:00:00.000Z' }])[0].state).toBe('waiting');
  });
});

describe('replyAfter', () => {
  it('finds the reply that came after the letter you wrote', () => {
    expect(replyAfter([out, reply], out)?.id).toBe('in_1');
  });

  it('finds nothing while the exchange is still waiting', () => {
    expect(replyAfter([out], out)).toBeUndefined();
  });
});
