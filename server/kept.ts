/*
 * The words of the pages, written ahead. A scheduled run (wrangler.jsonc →
 * triggers) works them out and leaves them in Workers KV; a visit only reads
 * them. If that work ever goes over the free plan's CPU time it is the run
 * that is cut, never somebody's page.
 *
 * Each run does one small thing, because its own CPU time is as short as a
 * visit's: the words of one language, or one table of tides.
 */
const MINUTE = 60_000;

/** The part of a Workers KV binding used here. */
export interface WordStore {
  get(key: string, options: { type: 'text'; cacheTtl?: number }): Promise<string | null>;
  put(key: string, value: string, options: { expirationTtl: number }): Promise<void>;
}

/** The store drops the words by itself after an hour: old weather is worse than none. */
export const WORDS_LIFE_S = 60 * 60;
/** A table is written up to a day ahead, for one day. */
export const TIDES_LIFE_S = 48 * 60 * 60;

/** How often a run comes, in minutes, and the language whose turn it is. */
const EVERY = 5;

export type Turn =
  | { readonly kind: 'words'; readonly lang: 'es' | 'en' }
  /** The nth table, counting without end: the caller takes the remainder. */
  | { readonly kind: 'tides'; readonly nth: number };

/** What the run of this minute is for: words on the fives (each language every ten), tides between. */
export function turnAt(ms: number): Turn {
  const minutes = Math.floor(ms / MINUTE);
  const nth = Math.floor(minutes / EVERY);
  if (minutes % EVERY !== 0) return { kind: 'tides', nth };
  return { kind: 'words', lang: nth % 2 === 0 ? 'es' : 'en' };
}

const memory = new Map<string, { readonly text: string; readonly readAt: number }>();

/**
 * What the store holds under this name, or null. An instance asks for the
 * same text once a minute at most; if the store fails, what it read last
 * still serves for a while.
 */
export async function keptText(store: WordStore, key: string): Promise<string | null> {
  const known = memory.get(key);
  const age = known ? Date.now() - known.readAt : Infinity;
  if (known && age < MINUTE) return known.text;
  try {
    const text = await store.get(key, { type: 'text', cacheTtl: 60 });
    if (text === null) memory.delete(key);
    else memory.set(key, { text, readAt: Date.now() });
    return text;
  } catch (error) {
    console.error('[kept]', key, error);
    return known && age < 30 * MINUTE ? known.text : null;
  }
}

/** Tests only: start from an empty memory. */
export function forgetKept(): void {
  memory.clear();
}
