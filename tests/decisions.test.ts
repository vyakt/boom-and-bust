import { expect, test } from 'vitest';
import { decisions } from '../src/lib/decisions';
import { examples, type Scenario } from '../src/lib/scenario';
import { readFileSync } from 'node:fs';
import { TIMELINE } from '../src/data/timeline';

test('each story pairs its first exercise with the matching decision and a follow-up', () => {
  const used = new Set();
  for (const t of TIMELINE) {
    if (t.slug === 'asia-1997') continue;
    const path = 'src/content/' + (t.tier === 1 ? 'crashes' : 'episodes') + '/' + t.slug + '.mdx';
    const text = readFileSync(path, 'utf8');
    const kind = text.match(/<Scenario kind="(\w+)"/)?.[1];
    expect(text).toContain('<Decision kind="' + kind + '" />');
    expect(text).toContain('<details class="transfer">');
    used.add(kind);
  }
  expect(used).toEqual(new Set(Object.keys(decisions)));
});

for (const kind of Object.keys(examples) as Scenario[]) {
  test(kind + ' compares three labelled decisions on a common scale', () => {
    const { choices, labels, chart } = decisions[kind];
    expect(choices).toHaveLength(3);
    expect(new Set(choices.map((c) => c.label)).size).toBe(3);
    for (const c of choices) {
      expect(c.values).toHaveLength(labels.length);
      expect(c.values.every((n) => Number.isFinite(n) && (chart === 'time' || n >= 0))).toBe(true);
      expect(c.result && c.why).toBeTruthy();
    }
  });
}
test('each allocation accounts for the whole budget or loss', () => {
  const totals = {
    bank: 12,
    mortgage: 12000,
    land: 100,
    presale: 100,
    guarantee: 8,
    sovereign: 120,
    bond: 100,
    bills: 1000,
  };
  for (const [kind, total] of Object.entries(totals)) {
    for (const c of decisions[kind as Scenario].choices)
      expect(c.values.reduce((a, b) => a + b, 0)).toBe(total);
  }
});
test('a limit leaves 25 shares unsold and the extra buyer replaces the lowest bid', () => {
  const proceeds = decisions.orders.choices.map(({ values: [a, b, c] }) => [
    a + b + c,
    100 * a + 99 * b + 96 * c,
  ]);
  expect(proceeds).toEqual([
    [100, 9865],
    [75, 7465],
    [100, 9965],
  ]);
});
test('the low point reveals cash shortages hidden by ending balances', () => {
  const minima = (kind: Scenario) => decisions[kind].choices.map((c) => Math.min(...c.values));
  expect(minima('renewal')).toEqual([10, -40, 10]);
  expect(minima('runway')).toEqual([1, 0, -1]);
  expect(minima('peso')).toEqual([-40, 0, 40]);
  expect(minima('thrift')).toEqual([60, 0, -30]);
});
test('collateral, interest and redemption arithmetic', () => {
  expect(decisions.margin.choices.map((c) => c.values[2])).toEqual([0, 35, 80]);
  expect(decisions.notes.choices.map((c) => c.values[1])).toEqual([200, 450, 700]);
  expect(decisions.bond.choices.map((c) => parseFloat(c.result))).toEqual([6, 7.5, 10]);
  expect(decisions.sovereign.choices.map((c) => c.values[1])).toEqual([20, 60, 50]);
});
