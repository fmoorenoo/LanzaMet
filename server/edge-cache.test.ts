import assert from 'node:assert/strict';
import { beforeEach, describe, it, mock } from 'node:test';
import { forgetAll, rememberAhead } from './edge-cache.ts';

const MINUTE = 60_000;
const freshness = { ttlMs: 10 * MINUTE, staleMs: 50 * MINUTE };

describe('a copy renewed behind the answer', () => {
  let work: Promise<unknown>[] = [];
  let version = 0;
  const load = () => Promise.resolve(`v${++version}`);
  const ask = (source: () => Promise<string> = load) =>
    rememberAhead('page', freshness, source, (promise) => work.push(promise));

  beforeEach(() => {
    forgetAll();
    work = [];
    version = 0;
    mock.timers.reset();
    mock.timers.enable({ apis: ['Date'], now: new Date('2026-12-28T09:00:00Z') });
  });

  it('waits only when there is no usable copy', async () => {
    assert.equal((await ask()).text, 'v1');
    mock.timers.tick(5 * MINUTE);
    assert.deepEqual([(await ask()).text, work.length], ['v1', 0]);
  });

  it('hands an old copy over at once and renews it for the next one', async () => {
    await ask();
    mock.timers.tick(15 * MINUTE);
    const old = await ask();
    assert.deepEqual([old.text, old.stale, work.length], ['v1', true, 1]);
    await Promise.all(work);
    assert.deepEqual([(await ask()).text, work.length], ['v2', 1]);
  });

  it('never hands over a copy past its limit', async () => {
    await ask();
    mock.timers.tick(61 * MINUTE);
    assert.equal((await ask()).text, 'v2');
  });

  it('keeps the old copy when renewing it fails, without breaking the answer', async () => {
    await ask();
    mock.timers.tick(15 * MINUTE);
    assert.equal((await ask(() => Promise.reject(new Error('down')))).text, 'v1');
    await Promise.all(work);
    assert.equal((await ask()).text, 'v1');
  });
});
