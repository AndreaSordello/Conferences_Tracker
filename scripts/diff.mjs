import { recordKey } from './lib.mjs';
export function changes(existing, proposed) {
  const old = new Map(existing.records.map(r => [recordKey(r), r])); const next = new Map(proposed.records.map(r => [recordKey(r), r])); const out = [];
  for (const [key, r] of next) { const before = old.get(key); if (!before) out.push({ kind: 'added', key, after: r }); else if (JSON.stringify(before) !== JSON.stringify(r)) out.push({ kind: 'changed', key, before, after: r }); }
  for (const [key, r] of old) if (!next.has(key)) out.push({ kind: 'removed', key, before: r });
  return out;
}
