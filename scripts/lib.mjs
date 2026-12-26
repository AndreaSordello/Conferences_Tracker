import { readFile } from 'node:fs/promises';

export const deadlineTypes = new Set(['abstract', 'full-paper', 'proposal', 'notification', 'other']);
export const statuses = new Set(['verified', 'proposed', 'ambiguous', 'unavailable']);

export async function readJson(path) { return JSON.parse(await readFile(path, 'utf8')); }
export function isHttpUrl(value) { try { const u = new URL(value); return u.protocol === 'https:' || u.protocol === 'http:'; } catch { return false; } }
export function localParts(text) {
  const m = /^(\d{4}-\d{2}-\d{2})T(\d{2}:\d{2})(?::(\d{2}))?$/.exec(text);
  if (!m) return null;
  const iso = `${m[1]}T${m[2]}:${m[3] || '00'}Z`;
  const instant = new Date(iso);
  if (!Number.isFinite(instant.getTime()) || instant.toISOString().slice(0, 19) !== iso.slice(0, 19)) return null;
  return { date: m[1], time: m[2], second: m[3] || '00' };
}
export function zoneIsValid(zone) {
  if (/^[+-](?:0\d|1\d|2[0-3]):[0-5]\d$/.test(zone) || zone === 'UTC') return true;
  try { new Intl.DateTimeFormat('en', { timeZone: zone }); return true; } catch { return false; }
}

// Finds the instant represented by a local wall time in an IANA zone. Returns null
// for nonexistent or ambiguous DST times, so such values cannot slip in silently.
export function zonedInstant(local, zone) {
  const p = localParts(local); if (!p || !zoneIsValid(zone)) return null;
  if (zone === 'UTC') return new Date(`${local}Z`);
  if (/^[+-]/.test(zone)) return new Date(`${local}${zone}`);
  const [y, mo, d] = p.date.split('-').map(Number), [h, mi] = p.time.split(':').map(Number), s = Number(p.second);
  const desired = Date.UTC(y, mo - 1, d, h, mi, s);
  const fmt = new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' });
  const candidates = [];
  for (let t = desired - 15 * 3600000; t <= desired + 15 * 3600000; t += 60000) {
    const values = Object.fromEntries(fmt.formatToParts(new Date(t)).filter(x => x.type !== 'literal').map(x => [x.type, x.value]));
    if (+values.year === y && +values.month === mo && +values.day === d && +values.hour === h && +values.minute === mi && +values.second === s) candidates.push(t);
  }
  return candidates.length === 1 ? new Date(candidates[0]) : null;
}

export function recordKey(r) { return [r.conferenceId, r.edition, r.track, r.round, r.deadlineType].join('|'); }
export function pageText(html) {
  return html.replace(/<script[\s\S]*?<\/script>/gi, ' ').replace(/<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/gi, ' ').replace(/\s+/g, ' ').trim();
}
