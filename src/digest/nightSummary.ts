import type { DigestRow } from './types.js';
import { readNight } from './readNight.js';

export type NightDigestSummary = {
  ok: number;
  retry: number;
  fail: number;
};

/** Count jobs by last status for a night on disk. */
export function summarizeNight(runsDir: string, night: string): NightDigestSummary | null {
  try {
    const { rows } = readNight(runsDir, night);
    return summarizeRows(rows);
  } catch {
    return null;
  }
}

export function summarizeRows(rows: DigestRow[]): NightDigestSummary {
  const out = { ok: 0, retry: 0, fail: 0 };
  for (const row of rows) {
    out[row.lastStatus] += 1;
  }
  return out;
}