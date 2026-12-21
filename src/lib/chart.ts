import { extent } from 'd3-array';
import { scaleLinear, scaleLog, scaleUtc } from 'd3-scale';
import { curveMonotoneX, line as d3Line } from 'd3-shape';

export type PhaseName = 'displacement' | 'boom' | 'euphoria' | 'distress' | 'panic';

export interface Point { date: string; value: number }
export interface PhaseSpan { name: PhaseName; from: string; to: string; step?: number }
export interface EventMark { date: string; label: string; step?: number }
export interface ChartOptions {
  width?: number;
  height?: number;
  margin?: { top: number; right: number; bottom: number; left: number };
  log?: boolean;
}
export interface Band { name: PhaseName; x: number; width: number; step: number }
export interface Marker { x: number; y: number; label: string; step: number; anchor: 'start' | 'middle' | 'end' }
export interface Tick { pos: number; label: string }
export interface ChartModel {
  width: number;
  height: number;
  inner: { left: number; right: number; top: number; bottom: number };
  linePath: string;
  bands: Band[];
  observations: { x:number; y:number; date:string; value:number }[];
  markers: Marker[];
  xTicks: Tick[];
  yTicks: Tick[];
}

const toTime = (d: string) => new Date(d.length === 7 ? `${d}-01` : d).getTime();

export function buildChart(
  series: Point[],
  phases: PhaseSpan[] = [],
  events: EventMark[] = [],
  opts: ChartOptions = {},
): ChartModel {
  if (series.length < 2) throw new Error('buildChart: series needs at least 2 points');
  const sorted = [...series].sort((a, b) => toTime(a.date) - toTime(b.date));
  const width = opts.width ?? 720;
  const height = opts.height ?? 400;
  const m = opts.margin ?? { top: 28, right: 20, bottom: 36, left: 56 };
  const inner = { left: m.left, right: width - m.right, top: m.top, bottom: height - m.bottom };

  const times = sorted.map((p) => toTime(p.date));
  const [lo, hi] = extent(sorted, (p) => p.value) as [number, number];
  if (opts.log && lo <= 0) throw new Error('buildChart: log scale requires positive values');
  const x = scaleUtc().domain([times[0], times[times.length - 1]]).range([inner.left, inner.right]);
  const y = (opts.log ? scaleLog() : scaleLinear())
    .domain([lo * 0.9, hi * 1.05])
    .range([inner.bottom, inner.top]);

  const linePath = d3Line<Point>()
    .x((p) => x(toTime(p.date)))
    .y((p) => y(p.value))
    .curve(curveMonotoneX)(sorted)!;

  const clampX = (t: number) => Math.max(inner.left, Math.min(inner.right, x(t)));
  const bands: Band[] = phases.map((ph, i) => {
    const x0 = clampX(toTime(ph.from));
    const x1 = clampX(toTime(ph.to));
    return { name: ph.name, x: x0, width: Math.max(0, x1 - x0), step: ph.step ?? i };
  });

  const nearest = (t: number) =>
    sorted.reduce((a, b) => (Math.abs(toTime(b.date) - t) < Math.abs(toTime(a.date) - t) ? b : a));
  const EDGE = 60;
  const markers: Marker[] = events.map((e, i) => {
    const t = toTime(e.date);
    const mx = clampX(t);
    const anchor: Marker['anchor'] =
      mx > inner.right - EDGE ? 'end' : mx < inner.left + EDGE ? 'start' : 'middle';
    return { x: mx, y: y(nearest(t).value), label: e.label, step: e.step ?? i, anchor };
  });

  const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  const short = times[times.length - 1] - times[0] < 3 * 365 * 86400000;
  const xTicks: Tick[] = x.ticks(short ? 4 : 6).map((d) => ({
    pos: x(d),
    label: short ? d.toLocaleDateString('en-GB',{month:'short',year:'2-digit',timeZone:'UTC'}) : String(d.getUTCFullYear()),
  })).filter(t => t.pos < width-45);
  const observations = sorted.map(p => ({ ...p, x:x(toTime(p.date)), y:y(p.value) }));
  const yTicks: Tick[] = y.ticks(5).map((v) => ({ pos: y(v), label: compact.format(v) }));

  return { width, height, inner, linePath, bands, observations, markers, xTicks, yTicks };
}
