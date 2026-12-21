import { test, expect } from 'vitest';
import { chartFor, presets, simulate } from '../src/lib/bubble';
import { drawdowns } from '../src/lib/drawdown';
import { mechanisms } from '../src/data/mechanisms';
import { TIMELINE } from '../src/data/timeline';

test('all stories have comparison text', () => {
  expect(Object.keys(mechanisms).sort()).toEqual(TIMELINE.map((t) => t.slug).sort());
});
test('a fall is measured against earlier prices and resets at a new high', () => {
  const sample = [10, 8, 12, 6].map((value, i) => ({ date: String(i), value }));
  expect(drawdowns(sample).map((p) => Math.round(p.loss))).toEqual([0, 20, 0, 50]);
  expect(drawdowns([sample[3], sample[2]], true)[1].loss).toBeCloseTo(50);
});
test('a cash market has no rate exposure or forced selling', () => {
  const cash = presets['Cash buyers'];
  expect(simulate(cash).sale).toBeUndefined();
  expect(simulate({ ...cash, rate: 12 })).toEqual(simulate({ ...cash, rate: 0 }));
});
test('the same shock triggers a single round of sales in the credit boom', () => {
  const result = simulate(presets['Credit boom']);
  expect(result.sale).toBe(12);
  expect(result.history.filter((p) => p.forced)).toHaveLength(1);
  expect(result.loss).toBeGreaterThan(simulate(presets['Cash buyers']).loss);
});
test('edge settings always produce 24 quarters and a chart within bounds', () => {
  for (const loan of [0, 50, 95])
    for (const rate of [0, 4, 12])
      for (const momentum of [0, 60, 100]) {
        const r = chartFor({ loan, rate, momentum });
        expect(r.history).toHaveLength(25);
        expect(r.history.every((p) => p.price > 0 && p.price <= r.ticks[0])).toBe(true);
        expect(r.bottom.quarter).toBeGreaterThanOrEqual(r.peak.quarter);
        expect(r.loss).toBeLessThan(100);
      }
});

test('a series that recovers can still have a large earlier drawdown', () => {
  const series = [100, 50, 140, 130].map((value, i) => ({ date: String(i), value }));
  expect(Math.max(...drawdowns(series).map((p) => p.loss))).toBe(50);
});
