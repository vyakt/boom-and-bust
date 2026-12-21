import { readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { TIMELINE } from '../src/data/timeline';

test('the globe links to every published story exactly once', () => {
  const files = ['crashes', 'episodes'].flatMap(dir =>
    readdirSync('src/content/' + dir).filter(f => f.endsWith('.mdx')).map(f => dir + '/' + f)
  );
  const links = TIMELINE.map(t => (t.tier === 1 ? 'crashes/' : 'episodes/') + t.slug + '.mdx');
  expect(links.sort()).toEqual(files.sort());
});

test('tour entries have geographic coordinates and follow their starting years', () => {
  const years = TIMELINE.map(t => parseInt(t.years, 10));
  expect(years).toEqual([...years].sort((a, b) => a - b));
  for (const { coords: [lon, lat] } of TIMELINE) {
    expect(Math.abs(lon)).toBeLessThanOrEqual(180);
    expect(Math.abs(lat)).toBeLessThanOrEqual(90);
  }
});
