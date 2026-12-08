import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';

const baseConfig = {
  adapter: 'shim',
  installed: '2026-10-29T14:06:00+01:00',
  beatEverySeconds: 60,
  runsDir: '',
};

let tmp: string;

afterEach(() => {
  if (tmp) process.chdir('/home/filip/repo/megadev/challenge-s01e04/rig-handover');
});

function appWithRuns(night: string, lines: string[]) {
  tmp = mkdtempSync(join(tmpdir(), 'rig-runs-'));
  if (lines.length > 0) {
    writeFileSync(join(tmp, `${night}.jsonl`), lines.join('\n') + '\n', 'utf8');
  } else {
    writeFileSync(join(tmp, `${night}.jsonl`), '', 'utf8');
  }
  return createApp({ ...baseConfig, runsDir: tmp });
}

describe('digest routes', () => {
  it('GET /digest/:night returns 404 when no file', async () => {
    const tmpDir = mkdtempSync(join(tmpdir(), 'rig-empty-'));
    const app = createApp({ ...baseConfig, runsDir: tmpDir });
    const res = await app.request('/digest/2099-01-01');
    expect(res.status).toBe(404);
  });

  it('renders empty night', async () => {
    const app = appWithRuns('2099-01-02', []);
    const res = await app.request('/digest/2099-01-02');
    const html = await res.text();
    expect(res.status).toBe(200);
    expect(html).toContain('nothing ran');
  });

  it('renders 200 with a bad line and matches JSON order', async () => {
    const lines = [
      '{"at":"2026-10-28T23:00:02+01:00","job":"b/job","status":"ok","owner":"lane-07"}',
      '{"at":"2026-10-28T23:00:06+01:00","job":"a/job","status":"fail","owner":"rook","error":"x"}',
      'not json',
    ];
    const app = appWithRuns('2099-01-03', lines);
    const htmlRes = await app.request('/digest/2099-01-03');
    const jsonRes = await app.request('/api/digest/2099-01-03');
    expect(htmlRes.status).toBe(200);
    expect(jsonRes.status).toBe(200);
    const json = (await jsonRes.json()) as { rows: { job: string }[] };
    expect(json.rows.map((r) => r.job)).toEqual(['a/job', 'b/job']);
    const html = await htmlRes.text();
    const aPos = html.indexOf('a/job');
    const bPos = html.indexOf('b/job');
    expect(aPos).toBeGreaterThan(-1);
    expect(aPos).toBeLessThan(bPos);
  });

  it('status board links nights to digest', async () => {
    process.env.LANE_MARKER = 'TEST-MARKER';
    const app = createApp({ ...baseConfig, runsDir: 'runs' });
    const res = await app.request('/');
    const html = await res.text();
    expect(html).toContain('href="/digest/2026-10-28"');
    expect(html).toContain('href="/digest/2026-10-27"');
  });
});