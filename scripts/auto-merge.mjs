import { recordKey, zonedInstant } from './lib.mjs';
import { validate } from './validate-data.mjs';

// Automated records are separate and explicitly unverified. Missing or invalid
// discoveries never erase an existing record. Conflicting candidates are skipped.
export function mergeAutomated(existing, candidates, conferences, now = new Date()) {
  const records = new Map(existing.records.map(r => [recordKey(r), r]));
  const grouped = new Map();
  for (const raw of candidates) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) continue;
    const r = { ...raw, verificationStatus: 'proposed' };
    if (!['abstract', 'full-paper'].includes(r.deadlineType) || typeof r.sourceExcerpt !== 'string' || !r.sourceExcerpt.trim() || validate({ records: [r] }, conferences).length) continue;
    const instant = zonedInstant(r.deadline, r.timeZone);
    if (!instant || instant <= now) continue;
    const key = recordKey(r); const group = grouped.get(key) || []; group.push(r); grouped.set(key, group);
  }
  for (const [key, group] of grouped) {
    if (new Set(group.map(r => `${r.deadline}|${r.timeZone}`)).size !== 1) continue;
    records.set(key, group[0]);
  }
  return { records: [...records.values()].sort((a,b) => recordKey(a).localeCompare(recordKey(b))) };
}
