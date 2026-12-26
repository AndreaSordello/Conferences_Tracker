import { mkdir, cp, writeFile } from 'node:fs/promises';
import { readJson, zonedInstant } from './lib.mjs';
import { validate } from './validate-data.mjs';
const [verified, automated, conferences] = await Promise.all([readJson('data/deadlines.json'),readJson('data/automated-deadlines.json'),readJson('data/conferences.json')]);
const errors=[...validate(verified,conferences),...validate(automated,conferences)];if(errors.length)throw new Error(errors.join('\n'));
await mkdir('dist',{recursive:true});await cp('src','dist',{recursive:true});
const records=[...verified.records,...automated.records].map(r=>({...r,instant:zonedInstant(r.deadline,r.timeZone).toISOString()}));
await writeFile('dist/deadlines.json',JSON.stringify({conferences:conferences.conferences,records},null,2));
console.log(`Built ${records.length} records.`);
