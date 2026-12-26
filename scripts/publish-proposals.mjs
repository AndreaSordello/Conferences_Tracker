import { writeFile } from 'node:fs/promises';
import { readJson } from './lib.mjs';
import { mergeAutomated } from './auto-merge.mjs';
const [old, extracted, conferences] = await Promise.all([readJson('data/automated-deadlines.json'), readJson('.cache/agent-candidates.json'), readJson('data/conferences.json')]);
if (!Array.isArray(extracted.candidates)) throw new Error('Invalid candidate list');
const merged = mergeAutomated(old, extracted.candidates, conferences);
await writeFile('data/automated-deadlines.json', `${JSON.stringify(merged, null, 2)}\n`);
console.log(`Saved ${merged.records.length} unverified automatic records. Extraction issues: ${extracted.errors?.length || 0}.`);
