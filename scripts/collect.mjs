/* Fetches only configured official pages. It never writes deadlines.json. */
import { mkdir, writeFile } from 'node:fs/promises';
import { readJson } from './lib.mjs';

const conferences = await readJson('data/conferences.json');
await mkdir('.cache/sources', { recursive: true });
const result = [];
for (const conference of conferences.conferences) for (const url of conference.officialUrls) {
  try {
    const response = await fetch(url, { headers: { 'User-Agent': 'conference-deadline-tracker/0.1 (+GitHub Actions)' }, signal: AbortSignal.timeout(20000) });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const text = await response.text();
    const file = `.cache/sources/${conference.id}-${result.length}.html`;
    await writeFile(file, text);
    result.push({ conferenceId: conference.id, url, file, fetchedAt: new Date().toISOString(), status: 'available' });
  } catch (error) { result.push({ conferenceId: conference.id, url, fetchedAt: new Date().toISOString(), status: 'unavailable', error: error.message }); }
}
await writeFile('.cache/fetch-report.json', JSON.stringify(result, null, 2));
console.log(JSON.stringify(result, null, 2));
