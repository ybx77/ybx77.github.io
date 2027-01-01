// Fetch real GitHub contribution data for ybx77 and embed as static JSON.
// Source: https://github.com/users/ybx77/contributions (public, no auth)
// Refresh: node scripts/fetch-contributions.mjs  (then rebuild & redeploy)
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const USER = 'ybx77';
const url = `https://github.com/users/${USER}/contributions`;
const res = await fetch(url, { headers: { 'User-Agent': 'Mozilla/5.0' } });
if (!res.ok) throw new Error(`fetch failed: ${res.status}`);
const html = await res.text();

const totalMatch = html.match(/([\d,]+)\s+contributions?\s+in the last year/);
const total = totalMatch ? Number(totalMatch[1].replace(/,/g, '')) : null;

// day cells: data-date + data-level, keyed by component id
const cells = {};
for (const m of html.matchAll(/data-date="([\d-]+)" id="contribution-day-component-([\d-]+)" data-level="(\d)"/g)) {
  cells[m[2]] = { date: m[1], level: Number(m[3]), count: 0 };
}
// tooltips carry the real count: "3 contributions on November 30th." / "No contributions on ..."
for (const m of html.matchAll(/<tool-tip[^>]*for="contribution-day-component-([\d-]+)"[^>]*>([^<]+)<\/tool-tip>/g)) {
  const cell = cells[m[1]];
  if (!cell) continue;
  const c = m[2].match(/^(\d+) contributions?/);
  cell.count = c ? Number(c[1]) : 0;
}
const days = Object.values(cells).sort((a, b) => a.date.localeCompare(b.date));
if (!days.length) throw new Error('no contribution cells parsed — GitHub markup may have changed');
const sum = days.reduce((s, d) => s + d.count, 0);

const out = {
  user: USER,
  source: url,
  fetchedAt: new Date().toISOString(),
  total,
  sumFromDays: sum,
  from: days[0].date,
  to: days[days.length - 1].date,
  days,
};
const dest = join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'contributions.json');
writeFileSync(dest, JSON.stringify(out));
console.log(`wrote ${dest}: ${days.length} days ${out.from}..${out.to}, total=${total}, sum=${sum}`);
