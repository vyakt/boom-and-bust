import { expect, test } from 'vitest';
import rates from '../src/data/repo-2019-rates.json';
import { repoInterest } from '../src/lib/repo';
import { amounts } from '../src/lib/scenario';
import { decisions } from '../src/lib/decisions';

test('the September window uses effective business dates and the correct policy range', () => {
  expect(rates.map(r => r.date.slice(-2))).toEqual(['13','16','17','18','19','20']);
  expect(rates.map(r => r.sofr)).toEqual([2.2,2.43,5.25,2.55,1.95,1.86]);
  expect(rates[2].p99).toBe(9);
  expect(rates.every(r => r.p99 >= r.sofr && r.effr >= r.targetLow)).toBe(true);
  expect(rates.filter(r => r.effr > r.targetHigh).map(r => r.date)).toEqual(['2019-09-17']);
  expect(rates.map(r => r.targetHigh)).toEqual([2.25,2.25,2.25,2.25,2,2]);
});

test('annual percentage quotes yield a single day of repo interest rounded to cents', () => {
  const costs = rates.map(r => repoInterest(100_000_000, r.sofr));
  expect(costs).toEqual([6111.11,6750,14583.33,7083.33,5416.67,5166.67]);
  expect(costs[2]-costs[1]).toBeCloseTo(7833.33);
  expect(repoInterest(100_000_000,rates[2].p99)).toBe(25_000);
  expect(repoInterest(1_000_000,0)).toBe(0);
});
test('money withdrawn and extra funding demand can exhaust the cash buffer independently', () => {
  expect(amounts('repo',0,0)).toEqual([100,80]);
  expect(amounts('repo',20,0)).toEqual([80,80]);
  expect(amounts('repo',0,25)).toEqual([100,100]);
  expect(amounts('repo',20,25)).toEqual([80,100]);
  expect(amounts('repo',100,100)).toEqual([0,160]);
});
test('the overnight repo fills the gap for one day only', () => {
  const rows = decisions.repo.choices.map(c => c.values);
  expect(rows.map(([privateCash,fed,gap]) => privateCash+fed+gap)).toEqual([100,100,100]);
  expect(rows.map(row=>row[2])).toEqual([20,0,20]);
});
