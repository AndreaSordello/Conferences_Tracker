import { readJson, isHttpUrl, localParts, zoneIsValid, zonedInstant, deadlineTypes, statuses, recordKey } from './lib.mjs';

export function validate(data, conferences) {
  const errors = [], ids = new Set(conferences.conferences.map(c => c.id)), seen = new Set();
  if (!Array.isArray(data.records)) return ['records must be an array'];
  for (const [i, r] of data.records.entries()) {
    const at = `records[${i}]`; const required = ['conferenceId','edition','track','round','deadlineType','deadline','timeZone','officialSourceUrl','checkedAt','verificationStatus'];
    for (const key of required) if (typeof r[key] !== 'string' || !r[key].trim()) errors.push(`${at}.${key} is required`);
    if (!ids.has(r.conferenceId)) errors.push(`${at}.conferenceId is not in conferences.json`);
    if (!deadlineTypes.has(r.deadlineType)) errors.push(`${at}.deadlineType is invalid`);
    if (!statuses.has(r.verificationStatus)) errors.push(`${at}.verificationStatus is invalid`);
    if (!localParts(r.deadline || '')) errors.push(`${at}.deadline must be an ISO local date-time without an offset`);
    if (!zoneIsValid(r.timeZone || '')) errors.push(`${at}.timeZone is not IANA/UTC/offset`);
    if (localParts(r.deadline || '') && zoneIsValid(r.timeZone || '') && !zonedInstant(r.deadline, r.timeZone)) errors.push(`${at} has a nonexistent or ambiguous local time`);
    if (!isHttpUrl(r.officialSourceUrl)) errors.push(`${at}.officialSourceUrl must be http(s)`);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(r.checkedAt || '')) errors.push(`${at}.checkedAt must be YYYY-MM-DD`);
    if (r.verificationStatus === 'verified' && !r.sourceExcerpt?.trim()) errors.push(`${at}: verified records require sourceExcerpt`);
    const key = recordKey(r); if (seen.has(key)) errors.push(`${at} duplicates an edition/track/round/type`); seen.add(key);
  }
  return errors;
}

if (typeof process !== 'undefined' && import.meta.url === `file://${process.argv[1]}`) {
  const [data, conferences] = await Promise.all([readJson(process.argv[2] || 'data/deadlines.json'), readJson('data/conferences.json')]);
  const errors = validate(data, conferences); if (errors.length) { console.error(errors.join('\n')); process.exitCode = 1; } else console.log(`Validated ${data.records.length} records.`);
}
