import type { Letter } from './types';

/**
 * Outbound-first correspondence.
 *
 * A thread is one exchange with one pen pal. You open it by writing the first
 * letter yourself, and the exchange stays "waiting" until their reply arrives;
 * only the reply gets translated and digested. Letters saved before this
 * feature have no `threadId`, so each one is its own thread.
 */

export type ThreadState = 'empty' | 'draft' | 'waiting' | 'replied';

export interface Thread {
  /** Id of the letter that opened the exchange. */
  rootId: string;
  penPalId: string;
  /** Oldest first. */
  letters: Letter[];
  /** The newest letter in the exchange. */
  newest: Letter;
  state: ThreadState;
  /** True when the exchange has at least one letter you wrote. */
  startedByYou: boolean;
}

function byCreatedAt(a: Letter, b: Letter): number {
  if (a.createdAt !== b.createdAt) return a.createdAt < b.createdAt ? -1 : 1;
  // Same millisecond (a fast reply, or a test): your letter still comes first.
  if (a.direction !== b.direction) return a.direction === 'out' ? -1 : 1;
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0;
}

export function threadIdOf(letter: Letter): string {
  return letter.threadId || letter.id;
}

/** The letters of one exchange, oldest first. */
export function inThread(letters: Letter[], rootId: string): Letter[] {
  return letters.filter((letter) => threadIdOf(letter) === rootId).sort(byCreatedAt);
}

/**
 * "draft" means the newest letter is yours and you have not marked it as sent.
 * "waiting" means it is yours and marked sent, so the ball is with them.
 * "replied" means their letter is the newest one.
 */
export function threadState(letters: Letter[]): ThreadState {
  if (letters.length === 0) return 'empty';
  const newest = [...letters].sort(byCreatedAt)[letters.length - 1];
  if (newest.direction !== 'out') return 'replied';
  return newest.sentAt ? 'waiting' : 'draft';
}

/** One thread per exchange, newest exchange first. */
export function groupThreads(letters: Letter[]): Thread[] {
  const buckets = new Map<string, Letter[]>();
  for (const letter of letters) {
    const rootId = threadIdOf(letter);
    const bucket = buckets.get(rootId);
    if (bucket) bucket.push(letter);
    else buckets.set(rootId, [letter]);
  }

  const threads: Thread[] = [];
  for (const [rootId, bucket] of buckets) {
    const ordered = [...bucket].sort(byCreatedAt);
    const newest = ordered[ordered.length - 1];
    threads.push({
      rootId,
      penPalId: newest.penPalId,
      letters: ordered,
      newest,
      state: threadState(ordered),
      startedByYou: ordered.some((letter) => letter.direction === 'out'),
    });
  }

  return threads.sort(byCreatedAtNewestFirst);
}

function byCreatedAtNewestFirst(a: Thread, b: Thread): number {
  if (a.newest.createdAt === b.newest.createdAt) return 0;
  return a.newest.createdAt < b.newest.createdAt ? 1 : -1;
}

/** The reply that arrived after this letter, if any. */
export function replyAfter(letters: Letter[], letter: Letter): Letter | undefined {
  const ordered = inThread(letters, threadIdOf(letter));
  const index = ordered.findIndex((item) => item.id === letter.id);
  if (index < 0) return undefined;
  return ordered.slice(index + 1).find((item) => item.direction === 'in');
}
