const $ = s => document.querySelector(s);
const typeLabel = {abstract:'Abstract submission', 'full-paper':'Paper submission',proposal:'Proposal',notification:'Notification',other:'Other'};
let conferences, records;
function instant(r) {
  if (r.timeZone === 'UTC') return new Date(`${r.deadline}Z`);
  if (/^[+-]/.test(r.timeZone)) return new Date(`${r.deadline}${r.timeZone}`);
  // Browser Intl has no local-zone-to-instant parser; data build supplies instant.
  return new Date(r.instant);
}
function countdown(d) { const days = Math.ceil((d - Date.now()) / 86400000); return days > 0 ? `${days} day${days === 1 ? '' : 's'} left` : 'Passed'; }
function aoe(d, options) { return new Intl.DateTimeFormat(undefined, { ...options, timeZone: 'UTC' }).format(new Date(d.getTime() - 12 * 3600000)); }
function displayLabel(value) { return value.replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim().replace(/\b[a-z]/g, letter => letter.toUpperCase()); }
function render() {
  const q = $('#search').value.toLowerCase(), area = $('#area').value, conf = $('#conference').value, type = $('#type').value;
  const currentYear = new Date().getUTCFullYear();
  const selected = records.filter(r => {
    const c = conferences.get(r.conferenceId);
    const editionYear = r.edition.match(/\b\d{4}\b/)?.[0];
    return ['verified', 'proposed'].includes(r.verificationStatus) &&
      (Number(editionYear) === currentYear || Number(editionYear) === currentYear + 1) &&
      (!q || `${c.name} ${r.edition} ${r.track} ${r.round}`.toLowerCase().includes(q)) &&
      (!area || c.area === area) && (!conf || r.conferenceId === conf) && (!type || r.deadlineType === type);
  }).sort((a, b) => instant(a) - instant(b));
  const root = $('#deadlines');
  const openGroups = new Set([...root.querySelectorAll('details[open]')].map(item => item.dataset.key));
  root.textContent = '';
  const groups = new Map();
  for (const r of selected) {
    if (!groups.has(r.conferenceId)) groups.set(r.conferenceId, new Map());
    const tracks = groups.get(r.conferenceId);
    const edition = r.edition.match(/\b\d{4}\b/)?.[0] || r.edition.toLowerCase();
    const track = r.track.toLowerCase().replace(/\s+track$/, '').trim();
    const round = r.round.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim();
    const key = JSON.stringify([edition, track, round]);
    if (!tracks.has(key)) tracks.set(key, []);
    const group = tracks.get(key);
    const duplicate = group.findIndex(existing => existing.deadlineType === r.deadlineType && instant(existing).getTime() === instant(r).getTime());
    if (duplicate < 0) group.push(r);
    else if (r.verificationStatus === 'verified') group[duplicate] = r;
  }
  const count = [...groups.values()].reduce((total, tracks) => total + [...tracks.values()].reduce ( (n, group) => n + group.length, 0), 0);
  $('#summary').textContent = `${count} deadline${count === 1 ? '' : 's'} shown`;
  for (const [id, tracks] of groups) {
    const section = document.createElement('section');
    section.className = 'conference-timeline';
    section.dataset.conference = id;
    const heading = document.createElement('h2');
    heading.textContent = conferences.get(id).name;
    section.append(heading);
    const editions = new Map();
    for (const group of tracks.values()) {
      const { edition, track, round } = group[0];
      const year = edition.match(/\b\d{4}\b/)?.[0] || edition;
      if (!editions.has(year)) {
        const editionCard = document.createElement('details');
        editionCard.className = 'edition-card';
        editionCard.dataset.key = JSON.stringify([id, year]);
        editionCard.open = openGroups.has(editionCard.dataset.key);
        const editionSummary = document.createElement('summary');
        editionSummary.textContent = `${id.toUpperCase()} ${year}`;
        editionCard.append(editionSummary);
        editions.set(year, editionCard);
        section.append(editionCard);
      }
      const block = document.createElement('details');
      block.className = 'timeline-group';
      block.dataset.key = JSON.stringify([id, year, track.toLowerCase().replace(/\s+track$/, '').trim(), round.toLowerCase().replace(/[-_]+/g, ' ').replace(/\s+/g, ' ').trim()]);
      block.open = openGroups.has(block.dataset.key);
      const summary = document.createElement('summary');
      summary.className = 'timeline-summary';
      const title = document.createElement('h3');
      const shortName = id.toUpperCase();
      const editionLabel = /^\d{4}$/.test(edition) ? `${shortName} ${edition}` : edition;
      const trackLabel = displayLabel(track);
      const namedTrack = /^(main|replicability)$/i.test(trackLabel) ? `${trackLabel} Track` : trackLabel;
      title.textContent = `${editionLabel} · ${namedTrack} · ${displayLabel(round)}`;
      const next = document.createElement('span');
      next.className = 'next-deadline';
      const upcoming = group.find(r => instant(r) > Date.now());
      const highlighted = upcoming || group[group.length - 1];
      if (!upcoming) block.classList.add('is-past');
      next.textContent = upcoming ? `${aoe(instant(highlighted), { dateStyle: 'medium' })} · ${typeLabel[highlighted.deadlineType]}` : 'Passed';
      summary.append(title, next);
      block.append(summary);
      const checked = document.createElement('p');
      checked.className = 'group-checked';
      const dates = [...new Set(group.map(r => r.checkedAt))].sort();
      const sources = [...new Set(group.map(r => r.officialSourceUrl))];
      checked.textContent = `Automatically collected on ${dates.join(', ')} · `;
      sources.forEach((url, index) => {
        if (index) checked.append(' · ');
        const link = document.createElement('a');
        link.href = url;
        link.target = '_blank';
        link.rel = 'noopener noreferrer';
        link.textContent = sources.length === 1 ? 'Official source ↗' : `Official source ${index + 1} ↗`;
        checked.append(link);
      });
      block.append(checked);
      const list = document.createElement('ol');
      list.className = 'timeline';
      for (const r of group) {
        const d = instant(r), entry = document.createElement('li');
        entry.className = 'timeline-entry';
        if (d <= Date.now()) entry.classList.add('is-past');
        const node = $('#card').content.cloneNode(true);
        node.querySelector('.date').textContent = aoe(d, { dateStyle: 'medium' });
        node.querySelector('h4').textContent = typeLabel[r.deadlineType];
        node.querySelector('.countdown').textContent = countdown(d);
        entry.append(node);
        list.append(entry);
      }
      block.append(list);
      editions.get(year).append(block);
    }
    root.append(section);
  }
  if (!selected.length) root.textContent = 'No deadlines match these filters.';
}
const payload=await fetch('deadlines.json').then(r=>r.json());conferences=new Map(payload.conferences.map(c=>[c.id,c]));records=payload.records;for(const c of payload.conferences)$('#conference').add(new Option(c.name,c.id));document.querySelectorAll('.controls input,.controls select').forEach(x=>x.addEventListener('input',render));render();setInterval(render,60000);
