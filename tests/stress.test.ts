import { expect, test } from 'vitest';
import { comparison, initial, stress, settings, type Inputs, type Key } from '../src/lib/stress';
test('unlevered calm market stays at par', () => {
  const r = stress({ ...initial, shock: 0, leverage: 1, withdrawals: 0 });
  expect(r.last.close).toBeCloseTo(100);
  expect(r.last.equity).toBeCloseTo(100);
  expect(r.sold + r.spent + r.interest).toBe(0);
});
test('selling collateral reduces both borrowing and the lending limit', () => {
  const r = stress({ ...initial, leverage: 20, shock: 0, haircut: 10, withdrawals: 0, impact: 0 });
  expect(r.rounds[0].gap).toBeCloseTo(5);
  expect(r.sold).toBeCloseTo(50);
  expect(r.last.debt).toBeCloseTo(45);
  expect(r.last.unmet).toBeCloseTo(0);
});
test('a run passes through cash first and a capped purchase absorbs only excess orders', () => {
  const x = {
    ...initial,
    leverage: 1,
    shock: 0,
    withdrawals: 40,
    cash: 10,
    depth: 10,
    impact: 2,
    purchases: 15,
  };
  expect(stress(x).last.bp).toBe(40);
  expect(stress(x, true).last.bp).toBe(10);
  expect(stress(x, true).spent).toBe(15);
  expect(stress({ ...x, cash: 50 }).bills).toBe(0);
});
test('government interest resets only on maturing debt and inflation is a backdrop', () => {
  const x = { ...initial, impact: 0, shock: 100, rate: -50, debt: 4, rollover: 25 };
  expect(stress(x).interest).toBeCloseTo(10);
  expect(stress(x, true).interest).toBeCloseTo(5);
  expect(stress(x, true).real).toBeCloseTo(0.5);
  expect(stress({ ...x, rollover: 0 }).interest).toBe(0);
});
test('extreme inputs keep the ledger finite and conserve cash', () => {
  for (let mask = 0; mask < 8192; mask++) {
    const x = { ...initial } as Inputs;
    (Object.keys(settings) as Key[]).forEach((k, i) => (x[k] = settings[k][mask & (1 << i) ? 2 : 1]));
    const r = stress(x, true);
    if (
      !Number.isFinite(r.interest + r.last.close + r.spent + r.sold + r.last.equity) ||
      r.spent > x.purchases + 1e-7 ||
      r.last.close <= 0 ||
      r.last.face < 0 ||
      r.last.debt < 0 ||
      Math.abs(r.last.debt + r.sold - r.borrowing) > 1e-6
    )
      throw Error(JSON.stringify(x));
  }
});

test('the six balance comparisons reconcile with the model', () => {
  const x = { ...initial, purchases: 30, rate: -50 };
  const r = stress(x, true);
  for (let tab = 0; tab < 6; tab++) {
    const pair = comparison(x, r, tab, true);
    expect(pair.every((row) => row.width >= 0 && row.width <= 100)).toBe(true);
  }
  expect(comparison(x, r, 5, true).map((row) => row.text)).toEqual(['3.50%', '3.00%']);
  expect(comparison(x, r, 4, true).map((row) => row.text)).toEqual(['$25.00bn', '$10.00bn']);
});
