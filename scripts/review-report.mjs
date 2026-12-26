import { readFile, writeFile } from 'node:fs/promises';
import { readJson } from './lib.mjs';
import { validate } from './validate-data.mjs';
import { recordKey } from './lib.mjs';
const [current, conferences, fetched] = await Promise.all([readJson('data/deadlines.json'), readJson('data/conferences.json'), readJson('.cache/fetch-report.json')]);
let candidates = [], extractionErrors = [];
try { const extraction = JSON.parse(await readFile('.cache/agent-candidates.json', 'utf8')); candidates = extraction.candidates || []; extractionErrors = extraction.errors || []; } catch { extractionErrors.push('Copilot extraction output was unavailable.'); }
const errors = validate({ records: candidates }, conferences);
const unavailable = fetched.filter(x => x.status === 'unavailable');
const lines = ['# Proposed deadline changes', '', 'This is a review artifact. No AI-extracted deadline has been added to `data/deadlines.json`.', ''];
if (extractionErrors.length) lines.push('## Extraction issues', ...extractionErrors.map(x => `- ${x}`), '');
if (unavailable.length) lines.push('## Unavailable sources', ...unavailable.map(x => `- ${x.conferenceId}: ${x.url} (${x.error})`), '', 'Existing verified records were preserved.');
if (errors.length) lines.push('', '## Rejected candidates', ...errors.map(x => `- ${x}`));
const valid = candidates.filter((_, i) => !errors.some(e => e.startsWith(`records[${i}]`)));
const currentByKey = new Map(current.records.map(r => [recordKey(r), r]));
if (valid.length) lines.push('', '## Candidates requiring human verification', ...valid.map(r => {
  const before = currentByKey.get(recordKey(r));
  const change = before && (before.deadline !== r.deadline || before.timeZone !== r.timeZone)
    ? `\n  - **Potential changed deadline:** ${before.deadline} ${before.timeZone} → ${r.deadline} ${r.timeZone}`
    : before ? '\n  - Same date/time as current record; re-verification only.' : '\n  - Potential new deadline.';
  return `- **${r.conferenceId} / ${r.edition} / ${r.track} / ${r.round} / ${r.deadlineType}**: ${r.deadline} ${r.timeZone}${change}\n  - Source: ${r.officialSourceUrl}\n  - Evidence: ${r.sourceExcerpt}`;
}));
if (!valid.length && !errors.length && !unavailable.length && !extractionErrors.length) lines.push('No explicit deadline candidates found.');
lines.push('', '## Reviewer action', 'Confirm each value against the linked official source, then add only confirmed records to `data/deadlines.json` with `verificationStatus: "verified"` and run `npm test`.');
await writeFile('data/proposed-deadline-changes.md', `${lines.join('\n')}\n`);
console.log('Wrote data/proposed-deadline-changes.md');
