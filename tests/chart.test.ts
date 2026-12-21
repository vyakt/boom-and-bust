import { expect, test } from 'vitest';
import { buildChart, type Point } from '../src/lib/chart';

const series: Point[] = [
  { date: '1927-01-01', value: 100 },
  { date: '1928-01-01', value: 200 },
  { date: '1929-09-01', value: 381 },
  { date: '1931-01-01', value: 150 },
  { date: '1932-07-01', value: 41 },
];

test('builds an SVG line path starting at the left margin', () => {
  const m = buildChart(series);
  expect(m.linePath.startsWith('M')).toBe(true);
  const firstX = Number(m.linePath.slice(1).split(',')[0]);
  expect(firstX).toBeCloseTo(m.inner.left, 0);
});

test('phase bands are clamped to the plot area and ordered left to right', () => {
  const m = buildChart(series, [
    { name: 'boom', from: '1927-06-01', to: '1929-09-01' },
    { name: 'panic', from: '1929-10-01', to: '1940-01-01' }, // overruns data — must clamp
  ]);
  expect(m.bands).toHaveLength(2);
  expect(m.bands[0].x).toBeGreaterThanOrEqual(m.inner.left);
  expect(m.bands[0].x).toBeLessThan(m.bands[1].x);
  expect(m.bands[1].x + m.bands[1].width).toBeLessThanOrEqual(m.inner.right + 0.01);
});

test('event markers snap to the nearest series point value', () => {
  const exact = buildChart(series, [], [{ date: '1929-09-01', label: 'Peak' }]);
  const near = buildChart(series, [], [{ date: '1929-09-20', label: 'Peak-ish' }]);
  expect(near.markers[0].y).toBeCloseTo(exact.markers[0].y, 5);
  expect(exact.markers[0].label).toBe('Peak');
});

test('steps default to array index but respect explicit step', () => {
  const m = buildChart(series, [{ name: 'boom', from: '1927-01-01', to: '1929-09-01', step: 3 }], [
    { date: '1929-09-01', label: 'a' },
    { date: '1932-07-01', label: 'b', step: 7 },
  ]);
  expect(m.bands[0].step).toBe(3);
  expect(m.markers[0].step).toBe(0);
  expect(m.markers[1].step).toBe(7);
});

test('log scale accepts positive-only data and YYYY-MM dates work', () => {
  const m = buildChart(
    [
      { date: '2020-01', value: 7000 },
      { date: '2021-11', value: 69000 },
      { date: '2022-12', value: 16500 },
    ],
    [],
    [],
    { log: true },
  );
  expect(m.linePath).toContain('M');
  expect(m.yTicks.length).toBeGreaterThan(0);
});

test('throws on fewer than 2 points', () => {
  expect(() => buildChart([{ date: '2020-01-01', value: 1 }])).toThrow();
});

test('unsorted input produces the same linePath as sorted equivalent', () => {
  const unsorted: Point[] = [
    { date: '1932-07-01', value: 41 },
    { date: '1927-01-01', value: 100 },
    { date: '1929-09-01', value: 381 },
    { date: '1928-01-01', value: 200 },
    { date: '1931-01-01', value: 150 },
  ];
  const mSorted = buildChart(series);
  const mUnsorted = buildChart(unsorted);
  expect(mUnsorted.linePath).toBe(mSorted.linePath);
});

test('event labels anchor inward near the plot edges', () => {
  const m = buildChart(series, [], [
    { date: '1927-01-01', label: 'first' },
    { date: '1929-09-01', label: 'middle' },
    { date: '1932-07-01', label: 'last' },
  ]);
  expect(m.markers[0].anchor).toBe('start');
  expect(m.markers[1].anchor).toBe('middle');
  expect(m.markers[2].anchor).toBe('end');
});

test('log scale throws on non-positive values', () => {
  const withZero = [
    { date: '2020-01-01', value: 100 },
    { date: '2021-01-01', value: 0 },
  ];
  expect(() => buildChart(withZero, [], [], { log: true })).toThrow('buildChart: log scale requires positive values');
});

test('historical observations keep their dates and values and short axes show months', () => {
  const values = [{ date: '1637-05-01', value: 11 }, { date: '1636-11-12', value: 10 }, { date: '1637-02-05', value: 199 }];
  const m = buildChart(values);
  expect(m.observations.map(p=>p.value)).toEqual([10,199,11]);
  expect(m.observations[1].date).toBe('1637-02-05');
  expect(m.observations[1].y).toBeLessThan(m.observations[0].y);
  expect(new Set(m.xTicks.map(t=>t.label)).size).toBe(m.xTicks.length);
});
