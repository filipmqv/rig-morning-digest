import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { DigestRow, ReadNightResult } from './types.js';

type Line = {
  at: string;
  job: string;
  status: 'ok' | 'retry' | 'fail';
  owner: string | null;
  error?: string;
};

function parseLine(raw: string): Line | null {
  try {
    const v = JSON.parse(raw) as Record<string, unknown>;
    if (typeof v.at !== 'string' || typeof v.job !== 'string') return null;
    if (v.status !== 'ok' && v.status !== 'retry' && v.status !== 'fail') return null;
    const owner = v.owner === null || typeof v.owner === 'string' ? v.owner : null;
    const error = typeof v.error === 'string' ? v.error : undefined;
    return { at: v.at, job: v.job, status: v.status, owner, error };
  } catch {
    return null;
  }
}

export function readNight(runsDir: string, night: string): ReadNightResult {
  const path = join(runsDir, `${night}.jsonl`);
  let text: string;
  try {
    text = readFileSync(path, 'utf8');
  } catch {
    throw new NightNotFoundError(night);
  }

  const byJob = new Map<string, DigestRow>();
  let badLines = 0;

  const lines = text.split('\n').filter((l) => l.length > 0);
  if (lines.length === 0) {
    return { rows: [], badLines: 0 };
  }

  for (const raw of lines) {
    const line = parseLine(raw);
    if (!line) {
      badLines += 1;
      continue;
    }

    let row = byJob.get(line.job);
    if (!row) {
      row = {
        job: line.job,
        owner: line.owner,
        runs: 0,
        retries: 0,
        lastStatus: line.status,
        lastError: line.error ?? null,
        firstAt: line.at,
        lastAt: line.at,
      };
      byJob.set(line.job, row);
    }

    row.runs += 1;
    if (line.status === 'retry') row.retries += 1;
    row.lastStatus = line.status;
    if (line.error !== undefined) row.lastError = line.error;
    if (line.owner !== undefined) row.owner = line.owner;
    if (line.at < row.firstAt) row.firstAt = line.at;
    if (line.at > row.lastAt) row.lastAt = line.at;
  }

  const rows = [...byJob.values()].sort((a, b) => a.job.localeCompare(b.job));
  return { rows, badLines };
}

export class NightNotFoundError extends Error {
  constructor(night: string) {
    super(`no run log for ${night}`);
    this.name = 'NightNotFoundError';
  }
}