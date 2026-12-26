/* Prepare the collector; Copilot discovers sources in the next step. */
import { mkdir, writeFile } from 'node:fs/promises';
await mkdir('.cache', { recursive: true });
await writeFile('.cache/fetch-report.json', '[]\n');
console.log('Prepared source discovery.');
