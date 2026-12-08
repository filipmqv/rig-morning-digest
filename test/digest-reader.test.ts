import { describe, expect, it } from 'vitest';
import { readNight } from '../src/digest/readNight.js';

describe('readNight', () => {
  it('reads runs/2026-10-28.jsonl (5 jobs, 1 bad line)', () => {
    const { rows, badLines } = readNight('runs', '2026-10-28');
    expect(badLines).toBe(1);
    expect(rows).toHaveLength(5);
    expect(rows.map((r) => r.job)).toEqual([
      'digest/render',
      'fixtures/refresh',
      'lane/sync',
      'notes/backup',
      'rig/rotate-logs',
    ]);

    const fixtures = rows.find((r) => r.job === 'fixtures/refresh')!;
    expect(fixtures.retries).toBe(3);
    expect(fixtures.lastStatus).toBe('ok');

    const notes = rows.find((r) => r.job === 'notes/backup')!;
    expect(notes.lastStatus).toBe('fail');
    expect(notes.lastError).toBe('quota exceeded');

    const digest = rows.find((r) => r.job === 'digest/render')!;
    expect(digest.owner).toBeNull();
  });
});