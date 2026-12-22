import { readFileSync, readdirSync } from 'node:fs';
import { expect, test } from 'vitest';
import { parse } from 'yaml';
import { buildChart, type Point } from '../src/lib/chart';

function observations(key: string): Point[] {
  return JSON.parse(readFileSync('src/data/' + key + '/series.json', 'utf8'));
}
for (const folder of readdirSync('src/data', {withFileTypes:true}).filter(f => f.isDirectory())) {
  test(folder.name + ' observations are chronological, finite and plotted in order', () => {
    const data = observations(folder.name);
    const dates = data.map(row => row.date);
    expect([...new Set(dates)].sort()).toEqual(dates);
    for (const {date, value} of data) {
      expect(new Date(date).toISOString().slice(0,10)).toBe(date);
      expect(Number.isFinite(value) && value > 0).toBe(true);
    }
    const chart = buildChart(data);
    expect(chart.linePath).not.toMatch(/NaN|Infinity/);
    expect(chart.observations.map(({date,value}) => ({date,value}))).toEqual(data);
  });
}

// Daily quotes are documented separately from sampled chart points.
const periods: Record<string,[string | number,string | number]> = {
  '1929': [381.17,41.22],
  'asia': ['1997-06-30','1998-01-30'],
  'mexico': [3.4662,'1995-12-29'],
  'dot-com': [5048.62,1114.11],
  'gfc': ['2006-07-01','2012-02-01'],
  'crypto': ['2021-11-08','2022-11-14'],
  'japan': ['1989-12-29','2003-04-30'],
  'nordics': ['1989-08-01','1992-10-01'],
  'mississippi': ['1719-12-01','1720-12-01'],
  'south-sea': ['1720-06-24','1720-12-01'],
  'tulip': ['1637-02-05','1637-05-01'],
};
for (const file of readdirSync('src/content/crashes').filter(f => f.endsWith('.mdx'))) {
  test(file + ' headline matches its stated period', () => {
    const {stat,dataDir} = parse(readFileSync('src/content/crashes/'+file,'utf8').split('---')[1]);
    const data = observations(dataDir);
    const [a,b] = periods[dataDir].map(key => typeof key === 'number' ? key : data.find(p => p.date === key)!.value);
    const ratio = ['mexico','asia'].includes(dataDir) ? a/b : b/a;
    expect(stat.value).toBe('−'+Math.round(100*(1-ratio))+'%');
  });
}
