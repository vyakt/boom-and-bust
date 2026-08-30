# Crash-History Website — Phases 1 & 2 Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the foundation of the crash-history site (design system, hub with master timeline, `/pattern/`, `/about/`) plus two complete flagship scrollytelling pages (Wall Street 1929, Crypto 2020–22) that prove the template end to end.

**Architecture:** Astro static site. Charts are rendered **at build time** as static SVG by a pure TypeScript module (`src/lib/chart.ts`, using d3-scale/d3-shape in Node) so every chart works with JS disabled; GSAP ScrollTrigger progressively enhances flagship pages (step-triggered phase highlighting; pinning via CSS `position: sticky`, which is more robust than JS pinning — a deliberate, minor deviation from the spec's "GSAP pinning"). Crash pages are MDX content-collection entries rendered by one flagship route.

**Tech Stack:** Astro 5 + @astrojs/mdx, TypeScript, d3-scale/d3-shape/d3-array (build-time only), GSAP 3 (ScrollTrigger), Vitest.

**Spec:** `docs/superpowers/specs/2026-08-30-crash-website-design.md`

## Global Constraints

- Palette (exact): paper `#f4efe6`, parchment `#efe4cc`, ink `#1a1712`, oxblood `#8a2e2e`, forest `#2e4a3d`, brass `#b98c3a`.
- Minsky phase colors (exact): displacement `#4a7fb5`, boom `#4aa578`, euphoria `#d9a53a`, distress `#d97b3a`, panic `#c0392b`.
- All textures are inline/data-URI SVG `feTurbulence` noise. No image asset files, no external texture requests.
- Texture rule: full aged-parchment treatment (`.parchment` class: stain noise + radial vignette) only on heroes, section dividers, timeline cards, stat callouts, and footers. Body/reading surfaces get only the subtle grain on `body`.
- No backend, no runtime API calls, no CDN scripts. All JS bundled from npm by Astro; all data committed as JSON.
- Fonts: Google Fonts Playfair Display (display) + Source Serif 4 (text), with Georgia/serif fallback stacks.
- All narrative text is paraphrased — never copy sentences from the book. The book is credited on `/about/`.
- Data honesty: every chart cites its source in the figcaption; sparse historical series must be labeled "Reconstruction". Never fabricate a series.
- `prefers-reduced-motion: reduce` and viewports ≤ 720px get static (non-animated) pages; content must be fully readable with JS disabled.
- Node ≥ 18.17 required (check with `node --version`; if missing, install via nvm before Task 1).
- Git: never force-push; commit after every task with the trailer lines shown in Task 1 Step 5 (all commits use the same two trailer lines).

## File Structure (end state of this plan)

```
astro.config.mjs, tsconfig.json, package.json
scripts/csv-to-series.mjs        # stooq CSV → series JSON converter
scripts/check-links.mjs          # dist/ internal link checker
tests/chart.test.ts              # Vitest tests for the chart model
src/
  styles/global.css              # tokens, textures, typography, chart & scrolly styles
  layouts/Base.astro             # head, fonts, header nav, footer
  lib/chart.ts                   # pure chart-model builder (build-time SVG geometry)
  scripts/scrolly.ts             # GSAP ScrollTrigger enhancement (client)
  components/
    Chart.astro                  # static engraved SVG chart from a series
    PhaseStrip.astro             # 5-phase Minsky strip, links to /pattern/
    StatCallout.astro            # parchment stat card
    Fingerprint.astro            # mini bubble-curve sparkline
    diagrams/Diagram1929.astro   # call-loan credit machine (hand SVG)
    diagrams/DiagramCrypto.astro # stablecoin/leverage machine (hand SVG)
  data/
    timeline.ts                  # all 22 timeline entries
    1929/series.json  + sources.md
    crypto/series.json + sources.md
  content.config.ts              # 'crashes' collection schema
  content/crashes/
    1929-wall-street.mdx
    crypto-2022.mdx
  pages/
    index.astro                  # hub: hero + phase legend + master timeline
    pattern.astro                # anatomy of a crash
    about.astro                  # credits, sources, method
    crashes/[slug].astro         # flagship template route
```

---

### Task 1: Scaffold Astro project

**Files:**
- Create: `package.json`, `astro.config.mjs`, `tsconfig.json`, `src/pages/index.astro` (placeholder)

**Interfaces:**
- Produces: npm scripts `dev`, `build`, `preview`, `test` used by every later task.

- [ ] **Step 1: Verify toolchain**

Run: `node --version && npm --version`
Expected: node ≥ 18.17. If node is missing, stop and install it (`curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash && nvm install --lts`), then re-check.

- [ ] **Step 2: Write project files**

`package.json`:

```json
{
  "name": "crash-history",
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "astro dev",
    "build": "astro build",
    "preview": "astro preview",
    "test": "vitest run"
  },
  "dependencies": {
    "@astrojs/mdx": "^4.0.0",
    "astro": "^5.0.0",
    "d3-array": "^3.2.4",
    "d3-scale": "^4.0.2",
    "d3-shape": "^3.2.0",
    "gsap": "^3.12.5"
  },
  "devDependencies": {
    "@types/d3-array": "^3.2.1",
    "@types/d3-scale": "^4.0.8",
    "@types/d3-shape": "^3.1.6",
    "typescript": "^5.6.0",
    "vitest": "^3.0.0"
  }
}
```

`astro.config.mjs`:

```js
import mdx from '@astrojs/mdx';
import { defineConfig } from 'astro/config';

export default defineConfig({
  integrations: [mdx()],
});
```

`tsconfig.json`:

```json
{
  "extends": "astro/tsconfigs/strict",
  "compilerOptions": {
    "resolveJsonModule": true
  }
}
```

`src/pages/index.astro`:

```astro
---
---
<html lang="en">
  <head><meta charset="utf-8" /><title>Boom &amp; Bust</title></head>
  <body><h1>Boom &amp; Bust</h1></body>
</html>
```

- [ ] **Step 3: Install and build**

Run: `npm install && npm run build`
Expected: build succeeds, `dist/index.html` exists (`test -f dist/index.html && echo OK`).

- [ ] **Step 4: Run the (empty) test suite**

Run: `npx vitest run --passWithNoTests`
Expected: exits 0 with "no test files found" notice. (Plain `npm test` will fail until Task 3 adds tests — that's expected; don't "fix" it.)

- [ ] **Step 5: Commit**

```bash
git add package.json package-lock.json astro.config.mjs tsconfig.json src/
git commit -m "chore: scaffold Astro 5 project with MDX, d3, gsap, vitest

Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_015RPVqP6G6KgFNSVmuHCqyE"
```

---

### Task 2: Design system — tokens, textures, typography, Base layout

**Files:**
- Create: `src/styles/global.css`, `src/layouts/Base.astro`
- Modify: `src/pages/index.astro`

**Interfaces:**
- Produces: `Base.astro` with `Props { title: string; description?: string }` and a default slot; CSS custom properties `--paper --parchment --ink --oxblood --forest --brass --ph-displacement --ph-boom --ph-euphoria --ph-distress --ph-panic --font-display --font-text`; utility classes `.parchment .eyebrow .prose .divider`.

- [ ] **Step 1: Write `src/styles/global.css`**

```css
/* ============ Tokens ============ */
:root {
  --paper: #f4efe6;
  --parchment: #efe4cc;
  --ink: #1a1712;
  --oxblood: #8a2e2e;
  --forest: #2e4a3d;
  --brass: #b98c3a;
  --ph-displacement: #4a7fb5;
  --ph-boom: #4aa578;
  --ph-euphoria: #d9a53a;
  --ph-distress: #d97b3a;
  --ph-panic: #c0392b;
  --font-display: 'Playfair Display', Georgia, 'Times New Roman', serif;
  --font-text: 'Source Serif 4', Georgia, 'Times New Roman', serif;
  --ink-soft: rgba(26, 23, 18, 0.7);
  --ink-faint: rgba(26, 23, 18, 0.12);
  /* fine paper grain — subtle, for reading surfaces */
  --tex-grain: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='200' height='200'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2'/%3E%3CfeColorMatrix values='0 0 0 0 0.55 0 0 0 0 0.52 0 0 0 0 0.46 0 0 0 0.06 0'/%3E%3C/filter%3E%3Crect width='200' height='200' filter='url(%23n)'/%3E%3C/svg%3E");
  /* aged parchment stains — heavy, for heroes/dividers/callouts only */
  --tex-parchment: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='300' height='300'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.012 0.015' numOctaves='4' seed='7'/%3E%3CfeColorMatrix values='0 0 0 0 0.45 0 0 0 0 0.35 0 0 0 0 0.18 0 0 0 0.18 0'/%3E%3C/filter%3E%3Crect width='300' height='300' filter='url(%23n)'/%3E%3C/svg%3E");
}

/* ============ Base ============ */
* { box-sizing: border-box; }
html { scroll-behavior: smooth; }
@media (prefers-reduced-motion: reduce) { html { scroll-behavior: auto; } }
body {
  margin: 0;
  background-color: var(--paper);
  background-image: var(--tex-grain);
  color: var(--ink);
  font-family: var(--font-text);
  font-size: 1.0625rem;
  line-height: 1.65;
}
h1, h2, h3 { font-family: var(--font-display); line-height: 1.12; margin: 0 0 0.5em; }
h1 { font-size: clamp(2.2rem, 6vw, 3.6rem); font-weight: 900; }
h2 { font-size: clamp(1.5rem, 3.5vw, 2.1rem); font-weight: 700; }
h3 { font-size: 1.2rem; font-weight: 700; }
a { color: var(--oxblood); }
a:hover { color: var(--ink); }

/* ============ Parchment surfaces (heroes, dividers, callouts only) ============ */
.parchment {
  position: relative;
  background-color: var(--parchment);
  background-image: var(--tex-parchment);
}
.parchment::after {
  content: '';
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: radial-gradient(ellipse at center, transparent 45%, rgba(120, 90, 40, 0.25) 100%);
}
.parchment > * { position: relative; z-index: 1; }

/* ============ Utilities ============ */
.eyebrow {
  font-family: var(--font-text);
  font-size: 0.72rem;
  letter-spacing: 0.22em;
  text-transform: uppercase;
  color: var(--oxblood);
  margin: 0 0 0.6em;
}
.prose { max-width: 68ch; margin-inline: auto; padding-inline: 1.25rem; }
.prose p { margin: 0 0 1.1em; }
.divider { height: 3.5rem; margin: 2.5rem 0; }
.wrap { max-width: 72rem; margin-inline: auto; padding-inline: 1.25rem; }

/* ============ Header / footer ============ */
.site-header {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 1rem;
  padding: 1rem 1.25rem;
  border-bottom: 1px solid var(--ink-faint);
}
.wordmark { font-family: var(--font-display); font-weight: 700; font-size: 1.15rem; color: var(--ink); text-decoration: none; }
.site-header nav { display: flex; gap: 1.2rem; font-size: 0.95rem; }
.site-footer { margin-top: 4rem; padding: 2rem 1.25rem; font-size: 0.9rem; color: var(--ink-soft); }
.site-footer p { max-width: 60ch; margin: 0 auto; text-align: center; }
```

- [ ] **Step 2: Write `src/layouts/Base.astro`**

```astro
---
import '../styles/global.css';

interface Props { title: string; description?: string }
const {
  title,
  description = 'A visual history of financial crashes, from Tulip Mania to crypto — based on Manias, Panics, and Crashes.',
} = Astro.props;
---
<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <meta name="description" content={description} />
    <title>{title}</title>
    <link rel="preconnect" href="https://fonts.googleapis.com" />
    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
    <link
      href="https://fonts.googleapis.com/css2?family=Playfair+Display:wght@700;900&family=Source+Serif+4:ital,wght@0,400;0,600;1,400&display=swap"
      rel="stylesheet"
    />
  </head>
  <body>
    <header class="site-header">
      <a class="wordmark" href="/">Boom &amp; Bust</a>
      <nav>
        <a href="/pattern/">The Pattern</a>
        <a href="/about/">About</a>
      </nav>
    </header>
    <slot />
    <footer class="site-footer parchment">
      <p>
        An independent visual companion to <em>Manias, Panics, and Crashes</em>
        (Kindleberger, Aliber &amp; McCauley, 8th ed., 2023). All text paraphrased;
        see <a href="/about/">About</a> for data sources.
      </p>
    </footer>
  </body>
</html>
```

- [ ] **Step 3: Rewrite `src/pages/index.astro` to use the layout**

```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="Boom & Bust — a visual history of financial crashes">
  <section class="hero parchment" style="padding: 4rem 1.25rem; text-align: center;">
    <p class="eyebrow">1636 – 2022</p>
    <h1>Boom &amp; Bust</h1>
    <p>A visual history of financial crashes.</p>
  </section>
</Base>
```

- [ ] **Step 4: Build and verify tokens shipped**

Run: `npm run build && grep -c -- "--ph-panic" dist/index.html && grep -c "parchment" dist/index.html`
Expected: build passes; both grep counts ≥ 1 (Astro inlines/links the CSS — if grep on the HTML fails, check `grep -rc -- "--ph-panic" dist/_astro/*.css` instead; either location passes).

- [ ] **Step 5: Commit**

```bash
git add src/
git commit -m "feat: design system — archival palette, parchment textures, Base layout"
```
(Include the same two commit trailer lines as Task 1 in this and every later commit.)

---

### Task 3: Chart model library (TDD)

**Files:**
- Create: `src/lib/chart.ts`
- Test: `tests/chart.test.ts`

**Interfaces:**
- Produces (used by Chart.astro and Fingerprint.astro):
  - Types: `Point { date: string; value: number }`, `PhaseName`, `PhaseSpan { name: PhaseName; from: string; to: string; step?: number }`, `EventMark { date: string; label: string; step?: number }`, `ChartOptions { width?; height?; margin?; log? }`, `ChartModel { width; height; inner: { left; right; top; bottom }; linePath: string; bands: Band[]; markers: Marker[]; xTicks: Tick[]; yTicks: Tick[] }` with `Band { name; x; width; step }`, `Marker { x; y; label; step }`, `Tick { pos: number; label: string }`.
  - Function: `buildChart(series: Point[], phases?: PhaseSpan[], events?: EventMark[], opts?: ChartOptions): ChartModel`.
  - Dates are ISO `YYYY-MM-DD` (or `YYYY-MM`, auto-completed to day 01).

- [ ] **Step 1: Write the failing tests — `tests/chart.test.ts`**

```ts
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
```

- [ ] **Step 2: Run tests to verify they fail**

Run: `npm test`
Expected: FAIL — cannot resolve `../src/lib/chart`.

- [ ] **Step 3: Implement `src/lib/chart.ts`**

```ts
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
export interface Marker { x: number; y: number; label: string; step: number }
export interface Tick { pos: number; label: string }
export interface ChartModel {
  width: number;
  height: number;
  inner: { left: number; right: number; top: number; bottom: number };
  linePath: string;
  bands: Band[];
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
  const width = opts.width ?? 720;
  const height = opts.height ?? 400;
  const m = opts.margin ?? { top: 28, right: 20, bottom: 36, left: 56 };
  const inner = { left: m.left, right: width - m.right, top: m.top, bottom: height - m.bottom };

  const times = series.map((p) => toTime(p.date));
  const [lo, hi] = extent(series, (p) => p.value) as [number, number];
  const x = scaleUtc().domain([times[0], times[times.length - 1]]).range([inner.left, inner.right]);
  const y = (opts.log ? scaleLog() : scaleLinear())
    .domain([lo * 0.9, hi * 1.05])
    .range([inner.bottom, inner.top]);

  const linePath = d3Line<Point>()
    .x((p) => x(toTime(p.date)))
    .y((p) => y(p.value))
    .curve(curveMonotoneX)(series)!;

  const clampX = (t: number) => Math.max(inner.left, Math.min(inner.right, x(t)));
  const bands: Band[] = phases.map((ph, i) => {
    const x0 = clampX(toTime(ph.from));
    const x1 = clampX(toTime(ph.to));
    return { name: ph.name, x: x0, width: Math.max(0, x1 - x0), step: ph.step ?? i };
  });

  const nearest = (t: number) =>
    series.reduce((a, b) => (Math.abs(toTime(b.date) - t) < Math.abs(toTime(a.date) - t) ? b : a));
  const markers: Marker[] = events.map((e, i) => {
    const t = toTime(e.date);
    return { x: clampX(t), y: y(nearest(t).value), label: e.label, step: e.step ?? i };
  });

  const compact = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 1 });
  const xTicks: Tick[] = x.ticks(6).map((d) => ({ pos: x(d), label: String(d.getUTCFullYear()) }));
  const yTicks: Tick[] = y.ticks(5).map((v) => ({ pos: y(v), label: compact.format(v) }));

  return { width, height, inner, linePath, bands, markers, xTicks, yTicks };
}
```

- [ ] **Step 4: Run tests to verify they pass**

Run: `npm test`
Expected: 6 passed.

- [ ] **Step 5: Commit**

```bash
git add src/lib/chart.ts tests/chart.test.ts
git commit -m "feat: build-time chart model (scales, line path, phase bands, event markers)"
```

---

### Task 4: Chart.astro — static engraved SVG chart

**Files:**
- Create: `src/components/Chart.astro`
- Modify: `src/styles/global.css` (append chart styles)
- Test page (temporary): `src/pages/dev-chart.astro` (deleted in Task 13)

**Interfaces:**
- Consumes: `buildChart` + types from `src/lib/chart`.
- Produces: `<Chart series={Point[]} phases={PhaseSpan[]} events={EventMark[]} title="..." source="..." log={boolean} reconstruction={boolean} />`. SVG elements carry `class="band band-<phase>" data-step` and `class="event" data-step` — the scrolly script (Task 8) toggles `is-active`/`is-past` on exactly these.

- [ ] **Step 1: Write `src/components/Chart.astro`**

```astro
---
import { buildChart, type EventMark, type PhaseSpan, type Point } from '../lib/chart';

interface Props {
  series: Point[];
  phases?: PhaseSpan[];
  events?: EventMark[];
  title: string;
  source: string;
  log?: boolean;
  reconstruction?: boolean;
}
const { series, phases = [], events = [], title, source, log = false, reconstruction = false } = Astro.props;
const m = buildChart(series, phases, events, { log });
---
<figure class="chart">
  <svg viewBox={`0 0 ${m.width} ${m.height}`} role="img" aria-label={title}>
    {m.bands.map((b) => (
      <rect
        class={`band band-${b.name}`}
        data-step={b.step}
        x={b.x}
        y={m.inner.top}
        width={b.width}
        height={m.inner.bottom - m.inner.top}
      />
    ))}
    {m.yTicks.map((t) => (
      <g>
        <line class="grid" x1={m.inner.left} x2={m.inner.right} y1={t.pos} y2={t.pos} />
        <text class="tick" x={m.inner.left - 8} y={t.pos + 3} text-anchor="end">{t.label}</text>
      </g>
    ))}
    {m.xTicks.map((t) => (
      <text class="tick" x={t.pos} y={m.height - 12} text-anchor="middle">{t.label}</text>
    ))}
    <path class="series" d={m.linePath} />
    {m.markers.map((mk) => (
      <g class="event" data-step={mk.step}>
        <line x1={mk.x} x2={mk.x} y1={mk.y + 4} y2={m.inner.bottom} />
        <circle cx={mk.x} cy={mk.y} r="3.5" />
        {mk.label && <text x={mk.x} y={mk.y - 10} text-anchor="middle">{mk.label}</text>}
      </g>
    ))}
  </svg>
  <figcaption>
    {title} · <span class="source">{reconstruction ? 'Reconstruction — ' : ''}{source}</span>
  </figcaption>
</figure>
```

- [ ] **Step 2: Append chart styles to `src/styles/global.css`**

```css
/* ============ Charts (engraved style) ============ */
.chart { margin: 0; }
.chart svg { width: 100%; height: auto; display: block; }
.chart .series { fill: none; stroke: var(--ink); stroke-width: 1.5; }
.chart .grid { stroke: var(--ink-faint); stroke-width: 0.5; }
.chart .tick { font: 11px var(--font-text); fill: var(--ink-soft); }
.chart .band { opacity: 0.16; }
.band-displacement { fill: var(--ph-displacement); }
.band-boom { fill: var(--ph-boom); }
.band-euphoria { fill: var(--ph-euphoria); }
.band-distress { fill: var(--ph-distress); }
.band-panic { fill: var(--ph-panic); }
.chart .event line { stroke: var(--oxblood); stroke-width: 0.75; stroke-dasharray: 3 3; }
.chart .event circle { fill: var(--oxblood); }
.chart .event text { font: italic 12px var(--font-text); fill: var(--oxblood); }
.chart figcaption { font: italic 0.8rem var(--font-text); color: var(--ink-soft); margin-top: 0.4rem; }
```

- [ ] **Step 3: Write temporary test page `src/pages/dev-chart.astro`**

```astro
---
import Chart from '../components/Chart.astro';
import Base from '../layouts/Base.astro';

const series = [
  { date: '1927-01-01', value: 100 },
  { date: '1928-01-01', value: 200 },
  { date: '1929-09-01', value: 381 },
  { date: '1931-01-01', value: 150 },
  { date: '1932-07-01', value: 41 },
];
---
<Base title="dev: chart">
  <div class="wrap">
    <Chart
      series={series}
      phases={[
        { name: 'boom', from: '1927-01-01', to: '1929-09-01' },
        { name: 'panic', from: '1929-10-01', to: '1932-07-01' },
      ]}
      events={[{ date: '1929-09-01', label: 'Peak' }]}
      title="Dev sample"
      source="synthetic"
    />
  </div>
</Base>
```

- [ ] **Step 4: Build and verify the SVG rendered statically**

Run: `npm run build && grep -c "band-boom" dist/dev-chart/index.html && grep -c "class=\"series\"" dist/dev-chart/index.html`
Expected: both counts ≥ 1 (chart is in the HTML — no client JS involved).

- [ ] **Step 5: Commit**

```bash
git add src/components/Chart.astro src/styles/global.css src/pages/dev-chart.astro
git commit -m "feat: static engraved SVG chart component with phase bands and event markers"
```

---

### Task 5: PhaseStrip, StatCallout, Fingerprint components

**Files:**
- Create: `src/components/PhaseStrip.astro`, `src/components/StatCallout.astro`, `src/components/Fingerprint.astro`
- Modify: `src/styles/global.css` (append), `src/pages/dev-chart.astro` (render all three for verification)

**Interfaces:**
- Consumes: `buildChart`, `Point` from `src/lib/chart`.
- Produces: `<PhaseStrip />` (no props), `<StatCallout value="−89%" label="..." />`, `<Fingerprint series={Point[]} width?={120} height?={44} />`.

- [ ] **Step 1: Write `src/components/PhaseStrip.astro`**

```astro
---
const PHASES = [
  ['displacement', 'Displacement'],
  ['boom', 'Boom'],
  ['euphoria', 'Euphoria'],
  ['distress', 'Distress'],
  ['panic', 'Panic'],
] as const;
---
<nav class="phase-strip" aria-label="The five phases of a bubble">
  {PHASES.map(([slug, label]) => (
    <a href={`/pattern/#${slug}`} class={`phase phase-${slug}`}>{label}</a>
  ))}
</nav>
```

- [ ] **Step 2: Write `src/components/StatCallout.astro`**

```astro
---
interface Props { value: string; label: string }
const { value, label } = Astro.props;
---
<div class="stat-callout parchment">
  <span class="stat-value">{value}</span>
  <span class="stat-label">{label}</span>
</div>
```

- [ ] **Step 3: Write `src/components/Fingerprint.astro`**

```astro
---
import { buildChart, type Point } from '../lib/chart';

interface Props { series: Point[]; width?: number; height?: number }
const { series, width = 120, height = 44 } = Astro.props;
const peak = series.reduce((a, b) => (b.value > a.value ? b : a));
const m = buildChart(series, [], [{ date: peak.date, label: '' }], {
  width,
  height,
  margin: { top: 5, right: 5, bottom: 5, left: 5 },
});
---
<svg class="fingerprint" viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
  <path d={m.linePath} />
  <circle cx={m.markers[0].x} cy={m.markers[0].y} r="2.5" />
</svg>
```

- [ ] **Step 4: Append styles to `src/styles/global.css`**

```css
/* ============ Phase strip ============ */
.phase-strip { display: flex; max-width: 560px; border-radius: 4px; overflow: hidden; }
.phase-strip .phase {
  flex: 1;
  padding: 0.5rem 0.25rem;
  text-align: center;
  font-size: 0.68rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: #fff;
  text-decoration: none;
}
.phase-strip .phase:hover { filter: brightness(1.12); color: #fff; }
.phase-displacement { background: var(--ph-displacement); }
.phase-boom { background: var(--ph-boom); }
.phase-euphoria { background: var(--ph-euphoria); flex-grow: 1.2; }
.phase-distress { background: var(--ph-distress); }
.phase-panic { background: var(--ph-panic); }

/* ============ Stat callout ============ */
.stat-callout {
  display: inline-flex;
  flex-direction: column;
  gap: 0.15rem;
  padding: 1.1rem 1.4rem;
  border: 1px solid rgba(120, 90, 40, 0.35);
  border-radius: 3px;
  min-width: 11rem;
}
.stat-value { font-family: var(--font-display); font-weight: 900; font-size: 2rem; color: var(--oxblood); }
.stat-label { font-size: 0.82rem; color: var(--ink-soft); }
.stats { display: flex; flex-wrap: wrap; gap: 1rem; margin: 1.5rem 0; }

/* ============ Fingerprint ============ */
.fingerprint path { fill: none; stroke: var(--ink); stroke-width: 1.2; }
.fingerprint circle { fill: var(--oxblood); }
```

- [ ] **Step 5: Add all three to `src/pages/dev-chart.astro`** (inside the `.wrap` div, after the Chart; import them in frontmatter)

```astro
<PhaseStrip />
<StatCallout value="−89%" label="Dow, peak to trough 1929–32" />
<Fingerprint series={series} />
```

- [ ] **Step 6: Build and verify**

Run: `npm run build && grep -c "phase-strip" dist/dev-chart/index.html && grep -c "stat-callout" dist/dev-chart/index.html && grep -c "fingerprint" dist/dev-chart/index.html`
Expected: all counts ≥ 1.

- [ ] **Step 7: Commit**

```bash
git add src/components/ src/styles/global.css src/pages/dev-chart.astro
git commit -m "feat: PhaseStrip, StatCallout, and Fingerprint components"
```

---

### Task 6: Content collection + flagship route

**Files:**
- Create: `src/content.config.ts`, `src/content/crashes/1929-wall-street.mdx` (frontmatter + stub body; full narrative lands in Task 10), `src/pages/crashes/[slug].astro`
- Modify: `src/styles/global.css` (append hero/flagship styles)

**Interfaces:**
- Consumes: `Base.astro`, `PhaseStrip.astro`, `Fingerprint.astro`.
- Produces: collection `crashes` with schema `{ title, years, tagline, order: number, dataDir?: string, stat: { value, label }, phases: PhaseSpan[] }`; route `/crashes/<file-id>/`. MDX bodies can use `frontmatter.phases` directly.

- [ ] **Step 1: Write `src/content.config.ts`**

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const phase = z.object({
  name: z.enum(['displacement', 'boom', 'euphoria', 'distress', 'panic']),
  from: z.string(),
  to: z.string(),
  step: z.number().optional(),
});

const crashes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/crashes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
    order: z.number(),
    dataDir: z.string().optional(),
    stat: z.object({ value: z.string(), label: z.string() }),
    phases: z.array(phase),
  }),
});

export const collections = { crashes };
```

- [ ] **Step 2: Write stub `src/content/crashes/1929-wall-street.mdx`**

```mdx
---
title: 'The Great Crash'
years: '1921–1932'
tagline: 'When the world’s biggest economy discovered what a margin call feels like'
order: 4
dataDir: '1929'
stat: { value: '−89%', label: 'Dow Jones, peak (381) to trough (41)' }
phases:
  - { name: displacement, from: '1921-08-01', to: '1924-12-31', step: 0 }
  - { name: boom, from: '1925-01-01', to: '1928-02-29', step: 1 }
  - { name: euphoria, from: '1928-03-01', to: '1929-09-03', step: 2 }
  - { name: distress, from: '1929-09-04', to: '1929-10-23', step: 3 }
  - { name: panic, from: '1929-10-24', to: '1932-07-08', step: 4 }
---

Full narrative lands in a later task.
```

- [ ] **Step 3: Write `src/pages/crashes/[slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import Fingerprint from '../../components/Fingerprint.astro';
import PhaseStrip from '../../components/PhaseStrip.astro';
import Base from '../../layouts/Base.astro';
import type { Point } from '../../lib/chart';

export async function getStaticPaths() {
  const crashes = await getCollection('crashes');
  return crashes.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);

const all = (await getCollection('crashes')).sort((a, b) => a.data.order - b.data.order);
const next = all.find((e) => e.data.order > entry.data.order);

const seriesModules = import.meta.glob<Point[]>('../../data/*/series.json', {
  eager: true,
  import: 'default',
});
const fpSeries = entry.data.dataDir
  ? seriesModules[`../../data/${entry.data.dataDir}/series.json`]
  : undefined;
---
<Base title={`${entry.data.title} · Boom & Bust`} description={entry.data.tagline}>
  <article class="flagship">
    <header class="hero parchment">
      <p class="eyebrow">Crash Nº {entry.data.order} · {entry.data.years}</p>
      <h1>{entry.data.title}</h1>
      <p class="tagline">{entry.data.tagline}</p>
      <p class="hero-stat">
        <span class="stat-value">{entry.data.stat.value}</span>
        <span class="stat-label">{entry.data.stat.label}</span>
      </p>
      {fpSeries && <Fingerprint series={fpSeries} width={160} height={56} />}
    </header>
    <div class="prose flagship-body">
      <Content />
    </div>
    <footer class="reckoning-nav parchment">
      <PhaseStrip />
      {next && <a class="next-crash" href={`/crashes/${next.id}/`}>Next crash: {next.data.title} →</a>}
    </footer>
  </article>
  <script>
    import { initScrolly } from '../../scripts/scrolly';
    initScrolly();
  </script>
</Base>
```

Note: `src/scripts/scrolly.ts` doesn't exist until Task 8. To keep this task buildable, create it now as a stub:

```ts
export function initScrolly(): void {
  // Progressive enhancement added in a later task.
}
```

- [ ] **Step 4: Append flagship styles to `src/styles/global.css`**

```css
/* ============ Flagship pages ============ */
.flagship .hero { padding: 5rem 1.25rem 3.5rem; text-align: center; }
.flagship .tagline { font-style: italic; color: var(--ink-soft); font-size: 1.15rem; margin: 0.4rem 0 1.2rem; }
.hero-stat { display: flex; flex-direction: column; align-items: center; gap: 0.1rem; margin: 0 0 1rem; }
.hero-stat .stat-value { font-size: 2.6rem; }
.flagship-body { padding-top: 2.5rem; }
.flagship-body h2 { margin-top: 2.2rem; }
.reckoning-nav {
  margin-top: 3.5rem;
  padding: 2.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}
.next-crash { font-family: var(--font-display); font-size: 1.15rem; }
```

- [ ] **Step 5: Build and verify the route exists**

Run: `npm run build && test -f dist/crashes/1929-wall-street/index.html && echo ROUTE-OK && grep -c "Crash Nº 4" dist/crashes/1929-wall-street/index.html`
Expected: `ROUTE-OK`, grep ≥ 1.

- [ ] **Step 6: Commit**

```bash
git add src/content.config.ts src/content/ src/pages/crashes/ src/scripts/ src/styles/global.css
git commit -m "feat: crashes content collection and flagship page route"
```

---

### Task 7: Hub page — hero, phase legend, master timeline

**Files:**
- Create: `src/data/timeline.ts`
- Modify: `src/pages/index.astro`, `src/styles/global.css` (append)

**Interfaces:**
- Consumes: `PhaseStrip`, `Fingerprint`, collection `crashes`.
- Produces: `TIMELINE: TimelineEntry[]` where `TimelineEntry { years: string; title: string; slug?: string; dataDir?: string; tier: 1 | 2; blurb: string }`. `slug` matches a crashes-collection id when (and only when) that page exists.

- [ ] **Step 1: Write `src/data/timeline.ts`**

```ts
export interface TimelineEntry {
  years: string;
  title: string;
  slug?: string;
  dataDir?: string;
  tier: 1 | 2;
  blurb: string;
}

export const TIMELINE: TimelineEntry[] = [
  { years: '1636–37', title: 'Tulip Mania', tier: 1, blurb: 'Rare bulb futures in Haarlem taverns reach the price of canal houses, then go to nothing in a February.' },
  { years: '1719–20', title: 'The Mississippi Bubble', tier: 1, blurb: 'John Law fuses a bank and a colonial monopoly in Paris; printing shares with printed money works until it doesn’t.' },
  { years: '1720', title: 'The South Sea Bubble', tier: 1, blurb: 'London’s debt-for-equity scheme mints instant fortunes; Newton sells early, buys back at the top.' },
  { years: '1763', title: 'The Amsterdam Crisis', tier: 2, blurb: 'Peace after the Seven Years’ War collapses wartime commodity finance and the De Neufville house with it.' },
  { years: '1825', title: 'The Latin America Loan Bust', tier: 2, blurb: 'London lends to new republics — including one that does not exist — and the Bank of England learns crisis lending.' },
  { years: '1866', title: 'Overend Gurney', tier: 2, blurb: 'The Corner House, London’s biggest discount house, fails on Black Friday; Bagehot draws the lesson.' },
  { years: '1890', title: 'The Barings Crisis', tier: 2, blurb: 'Argentine loans nearly sink Britain’s grandest bank; a rescue syndicate invents the orderly bailout.' },
  { years: '1907', title: 'The Panic of 1907', tier: 2, blurb: 'Trust companies crack in New York and J.P. Morgan plays central banker; the Fed is born of the embarrassment.' },
  { years: '1921–32', title: 'The Great Crash', slug: '1929-wall-street', dataDir: '1929', tier: 1, blurb: 'Call loans feed the Coolidge bull market until October 1929; the Dow loses 89% and takes 25 years to recover.' },
  { years: '1920s–31', title: 'The German Credit Wave', tier: 2, blurb: 'Reparations, US loans, and a fragile banking system make Central Europe the epicenter of 1931.' },
  { years: '1982', title: 'The LDC Debt Crisis', tier: 2, blurb: 'Petrodollars recycled to developing countries stop flowing; Mexico’s August default opens a lost decade.' },
  { years: '1985–90', title: 'Japan’s Twin Bubbles', tier: 1, blurb: 'Land under the Imperial Palace outvalues California; the Nikkei’s 1989 peak stands unbeaten for 34 years.' },
  { years: '1987', title: 'Black Monday', tier: 2, blurb: 'Portfolio insurance turns a bad week into −23% in a single day — the largest one-day crash on record.' },
  { years: '1980s–90s', title: 'The US S&L Crisis', tier: 2, blurb: 'Deregulated thrifts gamble for resurrection with insured deposits; over a thousand fail.' },
  { years: '1990–94', title: 'The Nordic Banking Crises', tier: 1, blurb: 'Financial liberalization lights property booms in Finland, Sweden, and Norway; all three banking systems burn.' },
  { years: '1994–95', title: 'The Mexican Peso Crisis', tier: 1, blurb: 'Tesobonos and a crawling peg meet a sudden stop; the first crisis of the twenty-first century arrives early.' },
  { years: '1997–98', title: 'The Asian Financial Crisis', tier: 1, blurb: 'Miracle economies discover their dollar debts double when the baht, rupiah, and won break.' },
  { years: '1995–2002', title: 'The Dot-Com Bubble', tier: 1, blurb: 'Eyeballs replace earnings as the NASDAQ quintuples, then gives four-fifths of it back.' },
  { years: '2002–09', title: 'The Global Financial Crisis', tier: 1, blurb: 'Subprime mortgages, securitized and leveraged, take down Wall Street; the lender of last resort goes global.' },
  { years: '2008–11', title: 'Iceland & Ireland', tier: 2, blurb: 'Two small countries let their banks outgrow their economies eightfold; both learn what "too big to save" means.' },
  { years: '2018–22', title: 'The Crypto Mania', slug: 'crypto-2022', dataDir: 'crypto', tier: 1, blurb: 'Digital scarcity plus leverage plus stablecoin alchemy: a $3 trillion market round-trips in two years.' },
  { years: '2021–', title: 'China’s Real Estate Long Squeeze', tier: 2, blurb: 'The biggest asset class on earth — Chinese property — meets three red lines; Evergrande is only the start.' },
];
```

Note: `slug`/`dataDir` are set **only** for the two crashes built in this plan. Later phases fill in the rest.

- [ ] **Step 2: Rewrite `src/pages/index.astro`**

```astro
---
import { getCollection } from 'astro:content';
import Fingerprint from '../components/Fingerprint.astro';
import PhaseStrip from '../components/PhaseStrip.astro';
import { TIMELINE } from '../data/timeline';
import Base from '../layouts/Base.astro';
import type { Point } from '../lib/chart';

const builtIds = new Set((await getCollection('crashes')).map((e) => e.id));
const seriesModules = import.meta.glob<Point[]>('../data/*/series.json', {
  eager: true,
  import: 'default',
});
---
<Base title="Boom & Bust — a visual history of financial crashes">
  <section class="hub-hero parchment">
    <p class="eyebrow">1636 – 2022 · After Kindleberger</p>
    <h1>Boom &amp; Bust</h1>
    <p class="lede">
      For four hundred years, markets have repeated the same story: something new
      changes the world, credit makes everyone brave, prices detach from reality —
      and then someone asks for their money back. This site retells the great
      financial crashes, one by one, as variations on that single pattern.
    </p>
    <div class="hub-strip">
      <PhaseStrip />
      <a class="pattern-link" href="/pattern/">How every bubble works →</a>
    </div>
  </section>

  <section class="wrap">
    <h2 class="timeline-heading">Four centuries of crashes</h2>
    <ol class="timeline">
      {TIMELINE.map((t) => {
        const href = t.slug && builtIds.has(t.slug) ? `/crashes/${t.slug}/` : undefined;
        const series = t.dataDir ? seriesModules[`../data/${t.dataDir}/series.json`] : undefined;
        return (
          <li class={`timeline-entry parchment tier-${t.tier}`}>
            <span class="entry-years">{t.years}</span>
            <div class="entry-main">
              <h3>{href ? <a href={href}>{t.title}</a> : t.title}</h3>
              <p>{t.blurb}</p>
              {href
                ? <a class="entry-cta" href={href}>Read the deep dive →</a>
                : <span class="entry-soon">{t.tier === 1 ? 'Deep dive coming soon' : 'Episode coming soon'}</span>}
            </div>
            {series && <Fingerprint series={series} />}
          </li>
        );
      })}
    </ol>
  </section>
</Base>
```

- [ ] **Step 3: Append hub styles to `src/styles/global.css`**

```css
/* ============ Hub ============ */
.hub-hero { padding: 5rem 1.25rem 3.5rem; text-align: center; }
.hub-hero .lede { max-width: 58ch; margin: 0 auto 1.8rem; font-size: 1.15rem; }
.hub-strip { display: flex; flex-direction: column; align-items: center; gap: 0.8rem; }
.pattern-link { font-size: 0.95rem; }
.timeline-heading { margin: 3rem 0 1.5rem; text-align: center; }
.timeline { list-style: none; margin: 0 auto; padding: 0; max-width: 46rem; display: grid; gap: 1rem; }
.timeline-entry {
  display: grid;
  grid-template-columns: 6.5rem 1fr auto;
  gap: 1rem;
  align-items: center;
  padding: 1.2rem 1.4rem;
  border: 1px solid rgba(120, 90, 40, 0.3);
  border-radius: 3px;
}
.timeline-entry.tier-2 { opacity: 0.92; }
.entry-years { font-family: var(--font-display); font-weight: 700; color: var(--oxblood); }
.entry-main h3 { margin-bottom: 0.2rem; }
.entry-main p { margin: 0 0 0.3rem; font-size: 0.95rem; color: var(--ink-soft); }
.entry-cta { font-size: 0.9rem; }
.entry-soon { font-size: 0.82rem; font-style: italic; color: var(--ink-soft); }
@media (max-width: 640px) {
  .timeline-entry { grid-template-columns: 1fr; }
  .timeline-entry .fingerprint { display: none; }
}
```

- [ ] **Step 4: Build and verify**

Run: `npm run build && grep -c "timeline-entry" dist/index.html`
Expected: count = 22. Also `grep -c 'href="/crashes/1929-wall-street/"' dist/index.html` ≥ 1.
(Note: `series.json` files don't exist yet — `seriesModules` lookups return `undefined` and no Fingerprint renders on the hub until Task 9. That's fine; don't add placeholder data.)

- [ ] **Step 5: Commit**

```bash
git add src/data/timeline.ts src/pages/index.astro src/styles/global.css
git commit -m "feat: hub page with master timeline of 22 crashes"
```

---

### Task 8: `/pattern/` and `/about/` pages + scrolly enhancement script

**Files:**
- Create: `src/pages/pattern.astro`, `src/pages/about.astro`
- Modify: `src/scripts/scrolly.ts` (replace Task 6 stub), `src/styles/global.css` (append scrolly styles)

**Interfaces:**
- Consumes: `Base`, `PhaseStrip`.
- Produces: anchors `/pattern/#displacement` … `#panic` (PhaseStrip already links to them); `initScrolly()` which enhances any `.scrolly` section containing `.scrolly-figure` and `.step[data-step]` children, toggling `is-active`/`is-past` on `[data-step]` elements and `is-current` on steps.

- [ ] **Step 1: Write `src/pages/pattern.astro`**

```astro
---
import PhaseStrip from '../components/PhaseStrip.astro';
import Base from '../layouts/Base.astro';

const PHASES = [
  {
    id: 'displacement',
    name: '1 · Displacement',
    text: 'Every mania starts with something real: a new technology, a war ending, a deregulation, a discovery. The displacement changes what the future looks like, and it genuinely justifies higher prices for something — railways, land, dot-coms, digital money. The error never lies in the story itself. It lies in what credit does with the story next.',
  },
  {
    id: 'boom',
    name: '2 · Boom',
    text: 'Money starts flowing toward the opportunity, and the financial system amplifies it. Banks lend against the rising asset; new credit instruments appear as if on schedule — call loans in 1928, securitized subprime in 2005, perpetual futures in 2020. Rising prices make the loans look safe, which justifies more loans, which raise prices. The feedback loop is the engine of every bubble.',
  },
  {
    id: 'euphoria',
    name: '3 · Euphoria',
    text: 'Speculation detaches from the original story. Assets are bought purely to be resold to someone else at a higher price — the "greater fool" stage. Kindleberger’s summary of the psychology: there is nothing so disturbing to one’s well-being and judgment as to see a friend get rich. Outsiders flood in, leverage climbs, frauds flourish unseen, and the smart money quietly begins to leave.',
  },
  {
    id: 'distress',
    name: '4 · Distress',
    text: 'Somewhere near the top, the flow of new money slows. Insiders are selling; the marginal buyer is fully invested and fully borrowed. Prices stall, and the arithmetic that only worked while prices rose starts to fail: interest exceeds rental income, margin calls arrive, refinancing gets harder. A firm fails somewhere — often a fraud exposed by the tide going out — and everyone starts watching everyone else.',
  },
  {
    id: 'panic',
    name: '5 · Panic',
    text: 'The rush for the exit. Everyone tries to swap assets for money at once, and the credit that inflated prices on the way up vanishes on the way down. Prices collapse until buyers of last resort appear — or until a lender of last resort steps in to stop the spiral, the remedy the book spends its second half debating: rescue too readily and you breed the next mania; refuse and you get 1931.',
  },
];
---
<Base title="The Anatomy of a Crash · Boom & Bust">
  <section class="hero parchment" style="padding: 4.5rem 1.25rem 3rem; text-align: center;">
    <p class="eyebrow">The Pattern</p>
    <h1>The Anatomy of a Crash</h1>
    <p class="tagline">Hyman Minsky’s five phases, applied to four centuries by Charles Kindleberger</p>
    <div style="display: flex; justify-content: center; margin-top: 1rem;"><PhaseStrip /></div>
  </section>

  <div class="prose" style="padding-top: 2.5rem;">
    <p>
      The crashes on this site happened in different centuries, in different countries,
      to different assets — tulip bulbs, colonial shares, railway stock, houses, tokens.
      The book’s central claim is that they are the same event, wearing different costumes.
      The sequence below is the template; every deep dive on this site maps its story onto it.
    </p>

    {PHASES.map((p) => (
      <section id={p.id} class="phase-section">
        <h2><span class={`phase-dot dot-${p.id}`}></span>{p.name}</h2>
        <p>{p.text}</p>
      </section>
    ))}

    <section class="phase-section">
      <h2>And then it happens again</h2>
      <p>
        The aftermath brings regulation, sobriety, and vows of never again — which last
        roughly a generation, the time it takes for the people who remember to retire.
        Credit is a hardy perennial; so, therefore, is the crash. The only variables are
        which asset, whose money, and how far the contagion spreads.
      </p>
    </section>
  </div>
</Base>
```

- [ ] **Step 2: Write `src/pages/about.astro`**

```astro
---
import Base from '../layouts/Base.astro';
---
<Base title="About · Boom & Bust">
  <section class="hero parchment" style="padding: 4.5rem 1.25rem 3rem; text-align: center;">
    <h1>About this site</h1>
  </section>
  <div class="prose" style="padding-top: 2.5rem;">
    <h2>The book</h2>
    <p>
      This site is an independent visual companion to
      <em>Manias, Panics, and Crashes: A History of Financial Crises</em>, 8th edition (2023),
      by Charles P. Kindleberger, Robert Z. Aliber, and Robert N. McCauley. The framing —
      Minsky’s crisis model applied to four centuries of history — is the book’s.
      All text on this site is paraphrased in our own words; nothing here substitutes
      for reading the book, which is warmly recommended.
    </p>
    <h2>The data</h2>
    <p>
      Modern price series are genuine public market data; each chart names its source
      in the caption. Series for early episodes are published academic reconstructions
      and are labeled as such. Where no trustworthy series exists, we draw the mechanics
      instead of inventing a curve.
    </p>
    <h2>Colophon</h2>
    <p>
      Built with Astro, D3 (build-time SVG), and GSAP ScrollTrigger. Type is Playfair Display
      and Source Serif 4. The parchment is procedural — SVG turbulence noise, no images.
      Nothing on this site is investment advice.
    </p>
  </div>
</Base>
```

- [ ] **Step 3: Replace the stub `src/scripts/scrolly.ts`**

```ts
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

export function initScrolly(): void {
  const sections = document.querySelectorAll<HTMLElement>('.scrolly');
  if (!sections.length) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  if (window.matchMedia('(max-width: 720px)').matches) return;

  gsap.registerPlugin(ScrollTrigger);

  for (const section of sections) {
    const steps = Array.from(section.querySelectorAll<HTMLElement>('.step'));
    if (!section.querySelector('.scrolly-figure') || !steps.length) continue;
    section.classList.add('scrolly-enhanced');
    for (const step of steps) {
      ScrollTrigger.create({
        trigger: step,
        start: 'top 65%',
        end: 'bottom 65%',
        onToggle: (self) => {
          if (self.isActive) activate(section, Number(step.dataset.step));
        },
      });
    }
  }
}

function activate(section: HTMLElement, idx: number): void {
  for (const el of section.querySelectorAll<Element>('[data-step]')) {
    const s = Number(el.getAttribute('data-step'));
    el.classList.toggle('is-active', s === idx);
    el.classList.toggle('is-past', s < idx);
  }
  for (const step of section.querySelectorAll<HTMLElement>('.step')) {
    step.classList.toggle('is-current', Number(step.dataset.step) === idx);
  }
}
```

- [ ] **Step 4: Append pattern + scrolly styles to `src/styles/global.css`**

```css
/* ============ Pattern page ============ */
.phase-section { margin-top: 2.4rem; scroll-margin-top: 2rem; }
.phase-dot { display: inline-block; width: 0.85em; height: 0.85em; border-radius: 50%; margin-right: 0.5em; }
.dot-displacement { background: var(--ph-displacement); }
.dot-boom { background: var(--ph-boom); }
.dot-euphoria { background: var(--ph-euphoria); }
.dot-distress { background: var(--ph-distress); }
.dot-panic { background: var(--ph-panic); }

/* ============ Scrollytelling ============ */
.scrolly { display: grid; gap: 2rem; margin: 3rem 0; }
.scrolly-figure { align-self: start; }
.scrolly .step { margin-bottom: 2rem; }
@media (min-width: 901px) {
  .scrolly { grid-template-columns: minmax(0, 6fr) minmax(0, 5fr); }
  .scrolly-figure { position: sticky; top: 10vh; }
}
/* Enhanced state (added by JS on capable screens only): dim everything, light steps up */
.scrolly-enhanced .step {
  min-height: 65vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  opacity: 0.3;
  transition: opacity 0.3s;
  margin-bottom: 0;
}
.scrolly-enhanced .step.is-current { opacity: 1; }
.scrolly-enhanced .chart .band { opacity: 0.05; transition: opacity 0.5s; }
.scrolly-enhanced .chart .band.is-active,
.scrolly-enhanced .chart .band.is-past { opacity: 0.22; }
.scrolly-enhanced .chart .event { opacity: 0.12; transition: opacity 0.5s; }
.scrolly-enhanced .chart .event.is-active,
.scrolly-enhanced .chart .event.is-past { opacity: 1; }
```

- [ ] **Step 5: Build and verify**

Run: `npm run build && test -f dist/pattern/index.html && test -f dist/about/index.html && grep -c 'id="euphoria"' dist/pattern/index.html && echo PAGES-OK`
Expected: `PAGES-OK`, grep = 1.

- [ ] **Step 6: Commit**

```bash
git add src/pages/pattern.astro src/pages/about.astro src/scripts/scrolly.ts src/styles/global.css
git commit -m "feat: pattern and about pages; GSAP scrolly enhancement script"
```

---

### Task 9: 1929 data — DJIA monthly series

**Files:**
- Create: `scripts/csv-to-series.mjs`, `src/data/1929/series.json`, `src/data/1929/sources.md`

**Interfaces:**
- Produces: `src/data/1929/series.json` — array of `{ "date": "YYYY-MM-DD", "value": number }`, monthly, 1921-01 through 1935-12 (~180 points), ascending by date. The converter script is reused by Task 11.

- [ ] **Step 1: Write `scripts/csv-to-series.mjs`**

```js
// Usage: node scripts/csv-to-series.mjs <stooq-csv-file>
// Stooq CSV columns: Date,Open,High,Low,Close[,Volume]
import { readFileSync } from 'node:fs';

const [, , path] = process.argv;
if (!path) {
  console.error('usage: node scripts/csv-to-series.mjs <csv>');
  process.exit(1);
}
const rows = readFileSync(path, 'utf8').trim().split('\n').slice(1);
const series = rows
  .map((r) => {
    const cols = r.split(',');
    return { date: cols[0], value: Number(cols[4]) };
  })
  .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && Number.isFinite(p.value) && p.value > 0);
series.sort((a, b) => a.date.localeCompare(b.date));
if (series.length < 24) {
  console.error(`only ${series.length} rows parsed — refusing to write a thin series`);
  process.exit(1);
}
process.stdout.write(JSON.stringify(series));
```

- [ ] **Step 2: Fetch DJIA monthly closes from Stooq**

```bash
mkdir -p src/data/1929
curl -sL "https://stooq.com/q/d/l/?s=^dji&d1=19210101&d2=19351231&i=m" -o "$SCRATCH/dji.csv"
head -3 "$SCRATCH/dji.csv"
```
(`$SCRATCH` = the session scratchpad directory.) Expected: header `Date,Open,High,Low,Close,Volume` then 1921 rows.
**Fallback if Stooq fails or returns "No data":** NBER's Dow series via FRED — `curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=M1109BUSM293NNBR" -o "$SCRATCH/dji.csv"` (columns `DATE,M1109BUSM293NNBR`; adjust the script's column index from 4 to 1 via a temporary copy, and trim to 1921–1935 with an added date filter). Record whichever source was actually used in `sources.md`.

- [ ] **Step 3: Convert and validate**

```bash
node scripts/csv-to-series.mjs "$SCRATCH/dji.csv" > src/data/1929/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/1929/series.json','utf8'));
if (s.length < 150) throw new Error('too few points: ' + s.length);
if (!s[0].date.startsWith('1921')) throw new Error('bad start: ' + s[0].date);
if (!s.at(-1).date.startsWith('1935')) throw new Error('bad end: ' + s.at(-1).date);
const peak = Math.max(...s.map(p => p.value));
if (peak < 300 || peak > 420) throw new Error('1929 peak implausible: ' + peak);
console.log('OK', s.length, 'points, peak', peak);
"
```
Expected: `OK ~180 points, peak ≈ 381`. The peak sanity check guards against grabbing the wrong symbol.

- [ ] **Step 4: Write `src/data/1929/sources.md`**

```markdown
# Data source — Wall Street 1929

- Series: Dow Jones Industrial Average, monthly closes, 1921-01 to 1935-12.
- Source: Stooq (symbol ^DJI), https://stooq.com/q/d/l/?s=^dji&i=m — public historical data.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs`.
- Notes: monthly closes; famous intraday levels (peak 381.17 on 1929-09-03,
  trough 41.22 on 1932-07-08) are cited in text from the daily record and may
  differ slightly from the monthly-close curve.
```
(If the FRED fallback was used, rewrite the Source/Notes lines accordingly.)

- [ ] **Step 5: Build (hub fingerprint now appears) and commit**

Run: `npm run build && grep -c "fingerprint" dist/index.html`
Expected: ≥ 1 (the 1929 timeline entry now renders its fingerprint).

```bash
git add scripts/csv-to-series.mjs src/data/1929/
git commit -m "data: DJIA monthly series 1921-1935 with source note"
```

---

### Task 10: 1929 flagship page — full content

**Files:**
- Create: `src/components/diagrams/Diagram1929.astro`
- Modify: `src/content/crashes/1929-wall-street.mdx` (replace stub body)

**Interfaces:**
- Consumes: `Chart.astro`, `StatCallout.astro`, `Diagram1929.astro`, `src/data/1929/series.json`, `frontmatter.phases`, scrolly classes from Task 8 (`.scrolly`, `.scrolly-figure`, `.step[data-step]`).

- [ ] **Step 1: Write `src/components/diagrams/Diagram1929.astro`**

```astro
---
// The call-loan credit machine of 1928-29.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How call loans funded the 1929 bull market">
    <defs>
      <marker id="arr" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Banks &amp;</text><text x="110" y="84" text-anchor="middle">corporations</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Brokers</text><text x="360" y="84" text-anchor="middle">(Wall Street)</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Investors</text><text x="610" y="84" text-anchor="middle">on 10% margin</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Stock prices</text><text x="360" y="244" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arr)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">call loans, 6–12%</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arr)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">margin loans</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arr)" />
    <text class="flow-label" x="560" y="180" text-anchor="middle">buy stock</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arr)" />
    <text class="flow-label" x="150" y="220" text-anchor="middle">collateral looks safer → lend more</text>
  </svg>
  <figcaption>The loop that fed itself: rising prices made stock better collateral, which pulled in more call money, which raised prices. In October 1929 it ran in reverse.</figcaption>
</figure>
```

Append to `src/styles/global.css`:

```css
/* ============ Mechanics diagrams ============ */
.mech-diagram { margin: 2rem 0; }
.mech-diagram svg { width: 100%; height: auto; }
.mech-diagram .box rect { fill: var(--parchment); stroke: var(--ink); stroke-width: 1; }
.mech-diagram .box.hot rect { stroke: var(--oxblood); stroke-width: 1.5; }
.mech-diagram text { font: 14px var(--font-text); fill: var(--ink); }
.mech-diagram .flow { fill: none; stroke: var(--ink); stroke-width: 1.2; }
.mech-diagram .flow-label { font: italic 11px var(--font-text); fill: var(--ink-soft); }
.mech-diagram figcaption { font: italic 0.8rem var(--font-text); color: var(--ink-soft); margin-top: 0.4rem; }
```

- [ ] **Step 2: Replace the body of `src/content/crashes/1929-wall-street.mdx`** (keep the frontmatter from Task 6 exactly as is; replace everything below the closing `---`)

```mdx
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import Diagram1929 from '../../components/diagrams/Diagram1929.astro';
import series from '../../data/1929/series.json';

## The Setup

America came out of the 1921 recession into a genuinely new world: electrification,
automobiles, radio, chain stores, and a Federal Reserve less than a decade old.
Productivity was real, profits were real, and for a few years stock prices simply
kept pace with them. The displacement wasn't a swindle — it was the Roaring
Twenties.

What turned a bull market into a mania was the machinery built to finance it.
Anyone could buy stock with 10% down, borrowing the rest from a broker; brokers
funded those margin loans in the call money market, where banks — and increasingly
ordinary corporations chasing 6–12% — parked cash overnight against stock
collateral.

<Diagram1929 />

By 1929, brokers' loans had grown to roughly $8.5 billion — money lent into the
market not because lenders believed in radio, but because rising collateral made
the loans look riskless.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1928-03-01', label: 'Call money boom', step: 2 },
        { date: '1929-09-01', label: 'Peak: Dow 381', step: 2 },
        { date: '1929-10-01', label: 'Hatry fails in London', step: 3 },
        { date: '1929-11-01', label: 'Black Thursday & Tuesday', step: 4 },
        { date: '1932-07-01', label: 'Bottom: Dow 41', step: 4 },
      ]}
      title="Dow Jones Industrial Average, monthly close, 1921–1935"
      source="Stooq (^DJI)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1921–24</h3>
      <p>
        A young Fed cuts rates into a real productivity boom. Stocks rise with
        earnings — nothing here yet that a historian would call a bubble.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 1925–28</h3>
      <p>
        Credit finds the market. Margin buying becomes a national pastime,
        investment trusts multiply, and the Dow doubles while the economy —
        solid but ordinary — grows a fraction of that.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 1928–29</h3>
      <p>
        The final year goes vertical. Call money rates hit double digits and still
        the loans pour in; corporations lend their treasuries to speculators.
        On September 3, 1929, the Dow touches 381 — a level it will not see
        again until 1954.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, September–October 1929</h3>
      <p>
        New money stops arriving. In London, the Hatry fraud collapses and tightens
        credit worldwide; in New York, prices drift down through September as
        insiders quietly leave. The market is now a queue in front of a narrow exit.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, October 1929 → July 1932</h3>
      <p>
        Margin calls force selling, which triggers margin calls. Black Thursday,
        then Black Tuesday: thirteen million shares, then sixteen. The crash alone
        wasn't the catastrophe — the catastrophe was three years of debt deflation
        and bank failures that followed, with no lender of last resort willing
        to act. The Dow bottoms at 41, down 89%.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="−89%" label="Dow, peak to trough, 1929–32" />
  <StatCallout value="25 years" label="until the Dow regained 381 (1954)" />
  <StatCallout value="~9,000" label="US bank failures, 1930–33" />
</div>

The hearings that followed gave America the SEC, deposit insurance, and the
Glass–Steagall wall between banking and speculation. Kindleberger's verdict on
1929 is less about the bubble than the response: the Federal Reserve let the
banking system implode, and a stock market crash became the Great Depression.
The lesson — that someone must lend freely in a panic — took a global
catastrophe to learn, and 2008 to apply.
```

- [ ] **Step 3: Build and verify**

Run: `npm run build && grep -c "scrolly-figure" dist/crashes/1929-wall-street/index.html && grep -c "band-euphoria" dist/crashes/1929-wall-street/index.html && grep -c "Black Thursday" dist/crashes/1929-wall-street/index.html`
Expected: all ≥ 1 (chart SVG with phase bands is server-rendered inside the scrolly block).

- [ ] **Step 4: Spot-check enhancement manually (best effort)**

Run: `npm run dev`, open `/crashes/1929-wall-street/` in a browser if available: chart should stick on the left while steps scroll; bands light up per step. If no browser is available in this environment, note it and rely on the user review gate.

- [ ] **Step 5: Commit**

```bash
git add src/components/diagrams/Diagram1929.astro src/content/crashes/1929-wall-street.mdx src/styles/global.css
git commit -m "feat: 1929 flagship page with scrollytelling chart and credit-machine diagram"
```

---

### Task 11: Crypto data — BTC weekly series

**Files:**
- Create: `src/data/crypto/series.json`, `src/data/crypto/sources.md`

**Interfaces:**
- Consumes: `scripts/csv-to-series.mjs` (Task 9).
- Produces: `src/data/crypto/series.json` — weekly `{ date, value }`, 2018-10 through 2023-12 (~270 points).

- [ ] **Step 1: Fetch BTC/USD weekly from Stooq**

```bash
mkdir -p src/data/crypto
curl -sL "https://stooq.com/q/d/l/?s=btcusd&d1=20181001&d2=20231231&i=w" -o "$SCRATCH/btc.csv"
head -3 "$SCRATCH/btc.csv"
```
**Fallback if Stooq fails:** Yahoo Finance — `curl -sL "https://query1.finance.yahoo.com/v7/finance/download/BTC-USD?period1=1538352000&period2=1704067200&interval=1wk&events=history" -o "$SCRATCH/btc.csv"` (same column layout; if Yahoo requires a crumb/cookie and fails too, use `https://api.coingecko.com/api/v3/coins/bitcoin/market_chart/range?vs_currency=usd&from=1538352000&to=1704067200` and convert its `prices` array `[ms, value]` with a one-off `node -e` downsampling to weekly). Record the source actually used.

- [ ] **Step 2: Convert and validate**

```bash
node scripts/csv-to-series.mjs "$SCRATCH/btc.csv" > src/data/crypto/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/crypto/series.json','utf8'));
if (s.length < 200) throw new Error('too few points: ' + s.length);
const peak = Math.max(...s.map(p => p.value));
if (peak < 55000 || peak > 75000) throw new Error('BTC 2021 peak implausible: ' + peak);
const last = s.at(-1);
if (!last.date.startsWith('2023')) throw new Error('bad end: ' + last.date);
console.log('OK', s.length, 'points, peak', Math.round(peak));
"
```
Expected: `OK ~270 points, peak ≈ 67000–69000` (weekly closes sit slightly under the intraday record).

- [ ] **Step 3: Write `src/data/crypto/sources.md`**

```markdown
# Data source — Crypto 2018–2023

- Series: Bitcoin/USD, weekly closes, 2018-10 to 2023-12.
- Source: Stooq (symbol BTCUSD), https://stooq.com/q/d/l/?s=btcusd&i=w — public historical data.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs`.
- Notes: BTC stands in for the whole crypto complex; altcoins and tokens fell
  further. Intraday records cited in text (peak $69,000 on 2021-11-10) differ
  slightly from weekly closes.
```

- [ ] **Step 4: Commit**

```bash
git add src/data/crypto/
git commit -m "data: BTC weekly series 2018-2023 with source note"
```

---

### Task 12: Crypto flagship page — full content

**Files:**
- Create: `src/components/diagrams/DiagramCrypto.astro`, `src/content/crashes/crypto-2022.mdx`

**Interfaces:**
- Consumes: same component set as Task 10; `src/data/crypto/series.json`.
- Produces: crash entry `crypto-2022` (order 11) — the hub timeline's `crypto-2022` slug now resolves.

- [ ] **Step 1: Write `src/components/diagrams/DiagramCrypto.astro`**

```astro
---
// The leverage machine of 2020-21: stablecoins and perpetual futures.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 320" role="img" aria-label="How stablecoins and leverage inflated the 2021 crypto bubble">
    <defs>
      <marker id="arrc" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="170" height="64" /><text x="105" y="66" text-anchor="middle">Dollars</text><text x="105" y="84" text-anchor="middle">(stimulus era, 0% rates)</text></g>
    <g class="box"><rect x="270" y="40" width="180" height="64" /><text x="360" y="66" text-anchor="middle">Exchanges &amp;</text><text x="360" y="84" text-anchor="middle">stablecoins</text></g>
    <g class="box"><rect x="530" y="40" width="170" height="64" /><text x="615" y="66" text-anchor="middle">Leverage</text><text x="615" y="84" text-anchor="middle">perps · DeFi loans</text></g>
    <g class="box hot"><rect x="270" y="210" width="180" height="64" /><text x="360" y="236" text-anchor="middle">Token prices</text><text x="360" y="254" text-anchor="middle">rise</text></g>
    <path class="flow" d="M190,72 L268,72" marker-end="url(#arrc)" />
    <text class="flow-label" x="229" y="60" text-anchor="middle">on-ramp</text>
    <path class="flow" d="M450,72 L528,72" marker-end="url(#arrc)" />
    <text class="flow-label" x="489" y="60" text-anchor="middle">collateral</text>
    <path class="flow" d="M615,104 L615,242 L452,242" marker-end="url(#arrc)" />
    <text class="flow-label" x="565" y="190" text-anchor="middle">levered buying</text>
    <path class="flow" d="M270,242 L105,242 L105,106" marker-end="url(#arrc)" />
    <text class="flow-label" x="150" y="230" text-anchor="middle">wealth effect → more dollars in</text>
    <g class="box"><rect x="20" y="210" width="170" height="80" style="stroke-dasharray:4 3" /><text x="105" y="236" text-anchor="middle">Terra/Luna:</text><text x="105" y="254" text-anchor="middle">an algorithmic peg</text><text x="105" y="272" text-anchor="middle">backed by its own token</text></g>
  </svg>
  <figcaption>The same loop as 1929's call money, rebuilt in software: rising token prices made crypto collateral look safer, unlocking more leverage to buy tokens. Terra ran the loop with no outside asset at all.</figcaption>
</figure>
```

- [ ] **Step 2: Write `src/content/crashes/crypto-2022.mdx`**

```mdx
---
title: 'The Crypto Mania'
years: '2018–2022'
tagline: 'The most speculative asset ever invented meets the oldest pattern in finance'
order: 11
dataDir: 'crypto'
stat: { value: '−77%', label: 'Bitcoin, Nov 2021 peak to Nov 2022 trough' }
phases:
  - { name: displacement, from: '2018-12-15', to: '2020-03-31', step: 0 }
  - { name: boom, from: '2020-04-01', to: '2020-12-31', step: 1 }
  - { name: euphoria, from: '2021-01-01', to: '2021-11-10', step: 2 }
  - { name: distress, from: '2021-11-11', to: '2022-05-08', step: 3 }
  - { name: panic, from: '2022-05-09', to: '2022-11-21', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramCrypto from '../../components/diagrams/DiagramCrypto.astro';
import series from '../../data/crypto/series.json';

## The Setup

After the 2018 crypto winter, the story got an upgrade. Bitcoin was no longer
digital cash for the internet; it was "digital gold," an inflation hedge for an
age of money printing — and when COVID hit in March 2020, the age of money
printing duly arrived. Zero rates, stimulus checks, and a population stuck at
home with trading apps: the displacement was macroeconomic, and it was real.

What the cycle added was machinery. Stablecoins let dollars move at crypto
speed; offshore exchanges offered 20–100× leverage through perpetual futures;
DeFi protocols paid double-digit "yield" on deposits that were, functionally,
loans to speculators.

<DiagramCrypto />

The 8th edition of the book gives this mania its own chapter, on the grounds
that an asset with no cash flows, no issuer, and no anchor may be the purest
speculative vehicle ever created — nothing to value it but the next buyer.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '2020-03-13', label: 'COVID crash', step: 0 },
        { date: '2020-12-18', label: 'Corporate treasuries buy in', step: 1 },
        { date: '2021-11-08', label: 'Peak: $69,000', step: 2 },
        { date: '2022-05-09', label: 'Terra breaks', step: 4 },
        { date: '2022-11-11', label: 'FTX files', step: 4 },
      ]}
      title="Bitcoin / US dollar, weekly close, 2018–2023 (log scale)"
      source="Stooq (BTCUSD)"
      log={true}
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 2019–early 2020</h3>
      <p>
        The "digital gold" narrative takes hold as central banks ease. Even the
        March 2020 COVID crash — bitcoin briefly halves in two days — reads, in
        hindsight, as the last moment the asset was cheap.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 2020</h3>
      <p>
        Stimulus meets scarcity marketing. Public companies put bitcoin on their
        balance sheets, PayPal opens the on-ramp to millions, and the halving
        narrative does the rest. Price quadruples in nine months.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 2021</h3>
      <p>
        The greater-fool stage, industrialized: NFTs of rocks sell for millions,
        memecoins mint overnight fortunes, exchanges buy Super Bowl ads, and
        total crypto market value touches $3 trillion. In November, bitcoin
        prints $69,000.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, winter 2021–22</h3>
      <p>
        The Fed pivots hawkish and the marginal dollar stops arriving. Prices
        grind down for months while the leverage stays in place — the system is
        now a stack of collateralized positions waiting for a trigger.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, May–November 2022</h3>
      <p>
        Terra's $60 billion algorithmic stablecoin unwinds in a week, taking
        Celsius, Voyager, and Three Arrows with it. Six months later FTX — the
        exchange that ran rescue operations all summer — turns out to have lent
        its customers' deposits to its own trading firm. Bitcoin bottoms near
        $15,500; the panic ends only when the leverage is gone.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="−77%" label="Bitcoin, Nov 2021 → Nov 2022" />
  <StatCallout value="~$2tn" label="crypto market value erased in a year" />
  <StatCallout value="0" label="taxpayer bailouts — and that's the interesting part" />
</div>

Every phase of the classic pattern ran at software speed, including the frauds
revealed at low tide. What was missing was the other half of the book: no
central bank stood behind crypto, so there was no lender of last resort — and
also no case for one. The system burned out, the contagion barely touched the
banks, and the cycle promptly began again. A hardy perennial indeed.
```

- [ ] **Step 3: Build and verify**

Run: `npm run build && grep -c "band-panic" dist/crashes/crypto-2022/index.html && grep -c 'href="/crashes/crypto-2022/"' dist/index.html && grep -c "Next crash" dist/crashes/1929-wall-street/index.html`
Expected: all ≥ 1 — crypto page renders, hub links to it, and 1929 now links forward to it.

- [ ] **Step 4: Commit**

```bash
git add src/components/diagrams/DiagramCrypto.astro src/content/crashes/crypto-2022.mdx
git commit -m "feat: crypto flagship page with log-scale scrollytelling chart"
```

---

### Task 13: Link check, cleanup, full verification

**Files:**
- Create: `scripts/check-links.mjs`
- Delete: `src/pages/dev-chart.astro`

**Interfaces:**
- Produces: `node scripts/check-links.mjs` — exits non-zero on any internal `href` in `dist/` that resolves to nothing.

- [ ] **Step 1: Write `scripts/check-links.mjs`**

```js
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
function* htmlFiles(dir) {
  for (const f of readdirSync(dir)) {
    const p = join(dir, f);
    if (statSync(p).isDirectory()) yield* htmlFiles(p);
    else if (f.endsWith('.html')) yield p;
  }
}

let bad = 0;
for (const file of htmlFiles(dist)) {
  const html = readFileSync(file, 'utf8');
  for (const [, href] of html.matchAll(/href="(\/[^"#?]*)/g)) {
    const asPage = join(dist, href, 'index.html');
    const asFile = join(dist, href);
    if (!existsSync(asPage) && !existsSync(asFile)) {
      console.error(`${file}: broken internal link ${href}`);
      bad++;
    }
  }
}
if (bad) {
  console.error(`${bad} broken link(s)`);
  process.exit(1);
}
console.log('all internal links resolve');
```

- [ ] **Step 2: Delete the dev page**

```bash
git rm src/pages/dev-chart.astro
```

- [ ] **Step 3: Full verification suite**

```bash
npm test && npm run build && node scripts/check-links.mjs && test ! -f dist/dev-chart/index.html && echo ALL-GREEN
```
Expected: tests pass, build passes, `all internal links resolve`, `ALL-GREEN`.

- [ ] **Step 4: Commit**

```bash
git add scripts/check-links.mjs
git commit -m "chore: internal link checker; drop dev chart page"
```

- [ ] **Step 5: User review gate (end of Phase 2)**

Start `npm run dev` and hand the URL to the user to review the hub, `/pattern/`, and both flagship pages in the browser. **Do not begin Phase 3 (remaining flagships) until the user approves the template.** Their feedback drives either fixes here or the follow-up plan for Phases 3–5.

---

## Deviations from spec (intentional, minor)

1. **Pinning via CSS `position: sticky`** instead of GSAP pinning; GSAP ScrollTrigger still drives step activation. Sticky is more robust (no layout thrash, graceful no-JS behavior).
2. **Data lives in `src/data/<crash>/`** rather than a top-level `data/` so JSON imports resolve at build time. `sources.md` sits beside each series as the spec requires.
3. **Charts render at build time** (static SVG in HTML) rather than client-side D3 — this *exceeds* the spec's no-JS requirement; d3-scale/d3-shape are still the geometry engine.

## Out of scope for this plan

Phases 3–5 of the spec (remaining 9 flagships, tier-2 episode template and pages, deploy). A follow-up plan is written after the Task 13 user review gate.
