import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { createApp } from '../src/app.js';

const route = process.argv[2] ?? '/digest/2026-10-28';
const outRel = process.argv[3] ?? 'docs/preview/digest.html';
const out = resolve(import.meta.dirname, '..', outRel);
mkdirSync(dirname(out), { recursive: true });

const res = await createApp().request(route);
if (!res.ok) {
  console.error(`save-preview: ${route} returned ${res.status}`);
  process.exit(1);
}
writeFileSync(out, await res.text(), 'utf8');
console.log(`Wrote ${out}`);