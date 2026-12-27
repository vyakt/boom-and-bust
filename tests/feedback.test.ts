import { TIMELINE } from '../src/data/timeline';
import { expect, test } from 'vitest';
import {
  advance,
  initialFrame,
  loops,
  links,
  breaks,
  key,
  ids,
  sequence,
  type NodeKey,
} from '../src/lib/feedback';

function run(start: NodeKey, steps: number, gain: number, removed: string[] = []) {
  let frame = initialFrame(start);
  for (let i = 0; i < steps; i++) frame = advance(frame, start, gain, new Set(removed));
  return frame;
}
test('each path closes on itself and the proposed cut removes a real edge', () => {
  const keys = links.map(key);
  expect(new Set(keys).size).toBe(keys.length);
  expect(new Set(loops.flatMap((l) => l.path))).toEqual(new Set(ids));
  loops.forEach((l, i) => {
    const route = sequence(l.path);
    expect(route).toContain(breaks[i]);
    expect(keys).toEqual(expect.arrayContaining(route));
    const start = l.path[0];
    const off = keys.filter((k) => !route.includes(k));
    expect(run(start, route.length - 1, 1, off).returns).toBe(0);
    expect(run(start, route.length, 1, off).returns).toBeGreaterThan(0);
    expect(run(start, route.length, 1, [...off, breaks[i]]).returns).toBe(0);
  });
});
test('an alternate channel can still carry a pulse back to the issuer of the shock', () => {
  const fiscal = run('yields', 3, 1, ['calls-sales']);
  expect(fiscal.pulse.yields).toBeCloseTo(32 * 0.69 * 0.91);
  expect(run('yields', 3, 1, ['calls-sales', 'yields-debt']).pulse.yields).toBe(0);
});
test('an isolated node decays without sending its retained pressure onward', () => {
  const r = run('run', 5, 1.35, ['run-bills']);
  expect(r.pressure.run).toBeCloseTo(32 * 0.68 ** 5);
  expect(r.returns).toBe(0);
});
test('feedback can amplify or damp an identical shock', () => {
  expect(run('run', 6, 1.1).pulse.run).toBeGreaterThan(32);
  expect(run('run', 6, 0.72).pulse.run).toBeLessThan(32);
  for (const start of ids) {
    const r = run(start, 60, 1.35);
    expect(Object.values(r.pressure).every((x) => x >= 0 && x <= 100)).toBe(true);
  }
});
test('supplier funding and bank credit can each bring stress back to the lab', () => {
  const bankOnly = run('ai', 3, 1, ['supplier-ai']);
  const supplierOnly = run('ai', 3, 1, ['banks-ai']);
  expect(bankOnly.returns).toBeGreaterThan(0);
  expect(supplierOnly.returns).toBeGreaterThan(0);
  expect(run('ai', 3, 1).returns).toBeCloseTo(bankOnly.returns + supplierOnly.returns);
  expect(run('ai', 3, 1, ['banks-ai', 'supplier-ai']).returns).toBe(0);
});

import { precedents } from '../src/data/precedents';
test('every graph link has a historical comparison and every comparison points to real links', () => {
  expect(new Set(precedents.flatMap((item) => item.edges))).toEqual(new Set(links.map(key)));
});

test('historical replays link to complete stories and show three stages', () => {
  for (const item of precedents) {
    expect(item.stages).toHaveLength(3);
    expect(
      TIMELINE.some(
        (t) => item.path === '/' + (t.tier === 1 ? 'crashes' : 'episodes') + '/' + t.slug + '/',
      ),
    ).toBe(true);
  }
});
