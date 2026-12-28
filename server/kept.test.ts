import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { forgetKept, keptText, turnAt, type WordStore } from './kept.ts';

const MINUTE = 60_000;
const START = Date.parse('2026-12-28T09:00:00Z');

describe('the runs that write the words ahead', () => {
  it('gives each language a turn every ten minutes', () => {
    const turns = [0, 5, 10, 15].map((m) => turnAt(START + m * MINUTE));
    assert.deepEqual(
      turns.map((t) => (t.kind === 'words' ? t.lang : t.kind)),
      ['es', 'en', 'es', 'en'],
    );
  });

  it('goes through every table of tides, one a run', () => {
    const seen = new Set<number>();
    for (let i = 0; i < 20; i++) {
      const turn = turnAt(START + (2 + 5 * i) * MINUTE + 700);
      assert.equal(turn.kind, 'tides');
      if (turn.kind === 'tides') seen.add(turn.nth % 20);
    }
    assert.equal(seen.size, 20);
  });
});

describe('reading the words kept', () => {
  let asked = 0;
  let answer: () => Promise<string | null>;
  const store: WordStore = {
    get: () => {
      asked++;
      return answer();
    },
    put: () => Promise.resolve(),
  };

  beforeEach(() => {
    forgetKept();
    asked = 0;
    answer = () => Promise.resolve('v1');
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: START });
  });

  it('asks the store once a minute', async () => {
    await keptText(store, 'served|es');
    assert.deepEqual([await keptText(store, 'served|es'), asked], ['v1', 1]);
    answer = () => Promise.resolve('v2');
    mock.timers.tick(MINUTE);
    assert.deepEqual([await keptText(store, 'served|es'), asked], ['v2', 2]);
  });

  it('has nothing to say once the store has dropped them', async () => {
    await keptText(store, 'served|es');
    mock.timers.tick(MINUTE);
    answer = () => Promise.resolve(null);
    assert.equal(await keptText(store, 'served|es'), null);
  });

  it('goes on with the last words for half an hour when the store fails', async (t) => {
    t.mock.method(console, 'error', () => undefined);
    await keptText(store, 'served|es');
    answer = () => Promise.reject(new Error('KV down'));
    mock.timers.tick(10 * MINUTE);
    assert.equal(await keptText(store, 'served|es'), 'v1');
    mock.timers.tick(25 * MINUTE);
    assert.equal(await keptText(store, 'served|es'), null);
  });
});
