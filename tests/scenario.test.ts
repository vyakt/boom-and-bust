import { expect, test } from 'vitest';
import { readFileSync } from 'node:fs';
import { TIMELINE } from '../src/data/timeline';
import { connections } from '../src/data/connections';
import { examples, amounts, type Scenario } from '../src/lib/scenario';

test('each crisis has its own model, sources and links to two different stories', () => {
  const kinds = new Set();
  for (const t of TIMELINE) {
    const page = readFileSync(
      'src/content/' + (t.tier === 1 ? 'crashes' : 'episodes') + '/' + t.slug + '.mdx',
      'utf8',
    );
    if (t.slug === 'asia-1997') {
      expect(page).toContain('<BahtLoan');
      continue;
    }
    const kind = page.match(/<Scenario kind="(\w+)"/)?.[1];
    expect(Object.keys(examples)).toContain(kind);
    kinds.add(kind);
    const guide = connections[t.slug!];
    expect(guide.sources.length).toBeGreaterThan(0);
    const ids = guide.related.map(([id]) => id);
    expect(new Set([t.slug, ...ids]).size).toBe(3);
    for (const id of ids) expect(TIMELINE.some((entry) => entry.slug === id)).toBe(true);
  }
  expect(kinds.size).toBe(Object.keys(examples).length);
});

test('scenarios stay finite and nonnegative across the available inputs', () => {
  for (const kind of Object.keys(examples) as Scenario[]) {
    const [, , a, b] = examples[kind];
    for (const x of [0, a[1], a[2]])
      for (const y of [0, b[1], b[2]]) {
        expect(amounts(kind, x, y).every((n) => Number.isFinite(n) && n >= 0)).toBe(true);
      }
  }
});

test('mortgage, capital, currency and deposit examples reconcile', () => {
  expect(amounts('mortgage', 10, 27)).toEqual([146000, 180000]);
  expect(amounts('mortgage', 30, 27)).toEqual([146000, 140000]);
  expect(amounts('bank', 8, 12)).toEqual([88, 92]);
  expect(amounts('peso', 50, 10)).toEqual([3850000, 5250000]);
  expect(amounts('thrift', 6, 11)).toEqual([60000, 110000]);
});

test('the mortgage loses its equity exactly when the price fall reaches the down payment', () => {
  for (let down = 0; down <= 60; down++) {
    const [sale, loan] = amounts('mortgage', down, down);
    expect(sale).toBe(loan);
    expect(amounts('mortgage', down, 0)[1]).toBe(loan);
  }
});

test('the expanded atlas examples reproduce their starting balances', () => {
  const expected: Partial<Record<Scenario, number[]>> = {
    rail: [40, 60],
    settlement: [100, 0],
    reserves: [60, 140],
    sterling: [80, 100],
    receipts: [55, 100],
    convergence: [4, 3],
    pesification: [70, 100],
    sovereignBank: [16, 24],
    taper: [90, 100],
    tolls: [75, 100],
    dealer: [40, 75],
    redemption: [28, 40],
    gilts: [4, 8],
    exchange: [55.14, 100],
    deposits: [50, 60],
    swiss: [24, 28],
    swapSpread: [20000, 45000],
  };
  for (const kind of Object.keys(expected) as Scenario[]) {
    const [, , a, b] = examples[kind];
    expect(amounts(kind, a[1], b[1]), kind).toEqual(expected[kind]);
  }
});
test('matching the coupon and yield prices the new bond at par', () => {
  for (let rate = 0; rate <= 30; rate++) expect(amounts('exchange', rate, rate)).toEqual([100, 100]);
});
