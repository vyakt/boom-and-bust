// Usage: node scripts/csv-to-series.mjs <csv> [--col N] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--monthly]
// Stooq CSV: Date,Open,High,Low,Close[,Volume] (value = col 4, the default)
// FRED CSV:  DATE,<SERIES>                     (value = col 1)
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const path = args.find((a) => !a.startsWith('--'));
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};
const col = Number(flag('col') ?? 4);
const from = flag('from') ?? '0000-00-00';
const to = flag('to') ?? '9999-99-99';
const monthly = args.includes('--monthly');

if (!path) {
  console.error('usage: node scripts/csv-to-series.mjs <csv> [--col N] [--from d] [--to d] [--monthly]');
  process.exit(1);
}

const rows = readFileSync(path, 'utf8').trim().split('\n').slice(1);
let series = rows
  .map((r) => {
    const c = r.split(',');
    return { date: c[0], value: Number(c[col]) };
  })
  .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && Number.isFinite(p.value) && p.value > 0)
  .filter((p) => p.date >= from && p.date <= to);
series.sort((a, b) => a.date.localeCompare(b.date));
if (monthly) {
  const byMonth = new Map();
  for (const p of series) byMonth.set(p.date.slice(0, 7), p); // last observation wins
  series = [...byMonth.values()];
}
if (series.length < 24) {
  console.error(`only ${series.length} rows parsed — refusing to write a thin series`);
  process.exit(1);
}
process.stdout.write(JSON.stringify(series));
