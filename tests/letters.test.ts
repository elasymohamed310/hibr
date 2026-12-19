import { beforeEach, describe, expect, it } from 'vitest';
import { newInboundLetter, newOutboundLetter } from '../src/lib/letters';
import { DEMO_LETTERS, findDemoAnalysis } from '../src/lib/demo';
import { inThread, threadState } from '../src/lib/threads';
import { db, putLetter } from '../src/db/db';
import type { Digest, Translation } from '../src/lib/types';

const translation: Translation = {
  level: 'normal',
  detectedLang: 'en',
  paragraphs: [{ original: 'Dear Sam,', arabic: 'عزيزي سام،' }],
  notes: [],
  createdAt: '2026-10-28T09:00:00.000Z',
};

const digest: Digest = {
  questions: [{ id: 'q_1', text: 'بدأت تتعلم جيتار؟', answered: false }],
  news: [],
  details: [],
  links: [],
  emotions: [],
};

beforeEach(async () => {
  await db.letters.clear();
  await db.penPals.clear();
});

describe('the letter you start with', () => {
  it('is yours, saved as a draft, and opens its own exchange', () => {
    const out = newOutboundLetter({
      text: '  Dear Marta, I went to the mountains.  ',
      penPalId: 'p1',
      date: '2026-10-20',
      now: new Date('2026-10-20T09:00:00.000Z'),
    });

    expect(out.direction).toBe('out');
    expect(out.status).toBe('draft');
    // Saving is not sending: nothing is marked sent until the user says so.
    expect(out.sentAt).toBeUndefined();
    expect(threadState([out])).toBe('draft');
    expect(out.threadId).toBe(out.id);
    expect(out.originalText).toBe('Dear Marta, I went to the mountains.');
    expect(out.detectedLang).toBe('en');
    expect(out.translation).toBeUndefined();
    expect(out.digest).toBeUndefined();
    expect(out.date).toBe('2026-10-20');
  });
});

describe('the reply that comes back', () => {
  it('is analysed and attached to the exchange it answers', () => {
    const out = newOutboundLetter({ text: 'Dear Marta, hello from Cairo.', penPalId: 'p1' });
    const reply = newInboundLetter({
      text: 'Dear Sam, thank you for the letter.',
      penPalId: 'p1',
      threadId: out.id,
      translation,
      digest,
      analysisSource: 'ai',
    });

    expect(reply.direction).toBe('in');
    expect(reply.status).toBe('analyzed');
    expect(reply.threadId).toBe(out.id);
    expect(reply.detectedLang).toBe('en');
    expect(threadState([out, reply])).toBe('replied');
  });

  it('stays unanalysed when no analysis was produced', () => {
    const reply = newInboundLetter({ text: 'A letter that failed to analyse.', penPalId: 'p1' });
    expect(reply.status).toBe('new');
    expect(reply.translation).toBeUndefined();
  });
});

describe('storage', () => {
  it('finds both letters of an exchange through the exchange id', async () => {
    const out = newOutboundLetter({ text: 'Dear Marta, this is my first letter.', penPalId: 'p1' });
    const reply = newInboundLetter({
      text: 'Dear Sam, I got it.',
      penPalId: 'p1',
      threadId: out.id,
      translation,
      digest,
      analysisSource: 'demo',
    });
    await putLetter(out);
    await putLetter(reply);

    const stored = await db.letters.where('threadId').equals(out.id).toArray();
    expect(stored.map((letter) => letter.direction).sort()).toEqual(['in', 'out']);
    expect(inThread(stored, out.id).map((letter) => letter.id)).toEqual([out.id, reply.id]);
  });
});

describe('the bundled demo', () => {
  const demoOut = DEMO_LETTERS.find((letter) => letter.id === 'letter_demo_out_1');

  it('opens the Marta exchange with a letter you wrote, not one she sent', () => {
    expect(demoOut?.direction).toBe('out');
    expect(demoOut?.translation).toBeUndefined();
    expect(demoOut?.digest).toBeUndefined();
    expect(demoOut?.originalText).toContain('Dear Marta,');
    expect(demoOut?.sentAt).toBeTruthy();
  });

  it('ties her reply to that letter, so the exchange reads in order', () => {
    const demoReply = DEMO_LETTERS.find((letter) => letter.id === 'letter_demo_2');
    expect(demoReply?.threadId).toBe('letter_demo_out_1');
    const thread = inThread(DEMO_LETTERS, 'letter_demo_out_1');
    expect(thread.map((letter) => letter.direction)).toEqual(['out', 'in']);
    expect(threadState(thread)).toBe('replied');
  });

  it('still resolves the saved analysis for the demo letters with no key', () => {
    const demoReply = DEMO_LETTERS.find((letter) => letter.id === 'letter_demo_2');
    const found = findDemoAnalysis(
      (demoReply?.originalText ?? '').replace(/\s+/g, ' ').trim().toLowerCase(),
    );
    expect(found?.digest.questions).toHaveLength(1);
  });
});
