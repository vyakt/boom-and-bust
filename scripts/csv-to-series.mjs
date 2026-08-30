// Usage: node scripts/csv-to-series.mjs <stooq-csv-file>
// Stooq CSV columns: Date,Open,High,Low,Close[,Volume]
import { readFileSync } from 'node:fs';

const [, , path] = process.argv;
if (!path) {
  console.error('usage: node scripts/csv-to-series.mjs <csv>');
  process.exit(1);
}
const rows = readFileSync(path, 'utf8').trim().split('\n').slice(1);
const series = rows
  .map((r) => {
    const cols = r.split(',');
    return { date: cols[0], value: Number(cols[4]) };
  })
  .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && Number.isFinite(p.value) && p.value > 0);
series.sort((a, b) => a.date.localeCompare(b.date));
if (series.length < 24) {
  console.error(`only ${series.length} rows parsed — refusing to write a thin series`);
  process.exit(1);
}
process.stdout.write(JSON.stringify(series));
