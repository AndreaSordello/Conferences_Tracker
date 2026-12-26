import { mkdir, cp, writeFile } from 'node:fs/promises';
import { readJson, zonedInstant } from './lib.mjs';
import { validate } from './validate-data.mjs';
const [data, conferences] = await Promise.all([readJson('data/deadlines.json'),readJson('data/conferences.json')]);
const errors=validate(data,conferences);if(errors.length)throw new Error(errors.join('\n'));
await mkdir('dist',{recursive:true});await cp('src','dist',{recursive:true});
const records=data.records.map(r=>({...r,instant:zonedInstant(r.deadline,r.timeZone).toISOString()}));
await writeFile('dist/deadlines.json',JSON.stringify({conferences:conferences.conferences,records},null,2));
console.log(`Built ${records.length} records.`);
