# Crash-History Website — Phase 3 Implementation Plan (Nine Flagship Deep Dives)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the nine remaining flagship scrollytelling pages — Tulip Mania, Mississippi, South Sea, Japan, Nordics, Mexico, Asia 1997, Dot-Com, GFC — with real or clearly-labeled reconstructed data, completing the crash chain 1→11.

**Architecture:** Identical to the proven Phase-2 template: each crash is an MDX entry in the `crashes` collection rendered by `/crashes/[slug].astro` (already exists — heroes, next-crash chain, and scrolly enhancement come free). Each task ships one crash end-to-end: data + sources.md, a hand-drawn mechanics-diagram component, the MDX page, and the `timeline.ts` slug/dataDir hookup that makes the hub map card and timeline link go live automatically.

**Tech Stack:** Existing stack (Astro 5, chart.ts build-time SVG, GSAP scrolly). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-08-30-crash-website-design.md`
(Also read `src/content/crashes/1929-wall-street.mdx` and `crypto-2022.mdx` — they are the living template every page here follows.)

## Global Constraints

- Data honesty (spec §6): never fabricate a series. Modern crashes use real public data with the true source in the figcaption. Early bubbles (Tasks 2–5) use published academic reconstructions, passed `reconstruction={true}` so the caption is prefixed "Reconstruction — ". If a fetch fails on all listed sources, report BLOCKED — the controller decides (spec allows diagram-instead-of-chart as last resort). Never relax a validation threshold.
- FRED CSV endpoint pattern (proven working): `https://fred.stlouisfed.org/graph/fredgraph.csv?id=<SERIES>` — columns `DATE,<SERIES>` so use `--col 1`. Stooq is bot-walled; do not burn time on it.
- Every chart caption cites its actual source. Event labels citing famous intraday/daily records that differ from the plotted monthly value must be disclosed in that crash's `sources.md` (follow `src/data/1929/sources.md`).
- Typography in all prose (taglines, blurbs, MDX bodies): curly apostrophes `’` (U+2019), em dashes `—`, en dashes `–` in year ranges. Straight `'` only as code string delimiters.
- All prose is paraphrased original writing — never sentences from the book.
- Scrolly markup contract (unchanged): `.scrolly > .scrolly-figure + .scrolly-steps`, five `.step` divs with `data-step` 0–4 matching frontmatter phase steps; events carry the step of their phase.
- Diagram SVGs: reuse existing `.mech-diagram/.box/.box.hot/.flow/.flow-label` classes (already in global.css — add no CSS); every `<marker>` id must be unique site-wide (taken: `arr`, `arrc`; this plan assigns `arrT arrM arrS arrJ arrN arrX arrA arrD arrG`).
- Collection schema (do not change): `{ title, years, tagline, order: number, dataDir?, stat: {value,label}, phases: [{name: displacement|boom|euphoria|distress|panic, from, to, step?}] }`.
- Orders are fixed: Tulip 1, Mississippi 2, South Sea 3, (1929 = 4 exists), Japan 5, Nordics 6, Mexico 7, Asia 8, Dot-Com 9, GFC 10, (Crypto = 11 exists). The next-crash chain derives from these.
- timeline.ts hookup per crash: in the entry with the matching title, insert `slug: "<slug>", dataDir: "<dataDir>",` immediately after the `title:` field (same pattern as the existing "The Great Crash" entry). Never touch other fields.
- Verification trio after every task: `npm test` (8/8) · `npm run build` · `node scripts/check-links.mjs`.
- Git commits end with these two trailer lines exactly:
  `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_015RPVqP6G6KgFNSVmuHCqyE`

## File Structure (end state)

```
scripts/csv-to-series.mjs               # upgraded: --col --from --to --monthly
src/data/{tulip,mississippi,south-sea}/series.json + sources.md   # reconstructions
src/data/{japan,nordics,mexico,asia,dot-com,gfc}/series.json + sources.md  # FRED
src/components/diagrams/Diagram{Tulip,Mississippi,SouthSea,Japan,Nordics,Mexico,Asia,DotCom,Gfc}.astro
src/content/crashes/{tulip-mania,mississippi-1720,south-sea-1720,japan-1990,
                     nordics-1990s,mexico-1994,asia-1997,dot-com-2000,gfc-2008}.mdx
src/data/timeline.ts                    # slug/dataDir added to 9 entries
```

---

### Task 1: Converter upgrade — `--col`, `--from`, `--to`, `--monthly`

**Files:**
- Modify: `scripts/csv-to-series.mjs` (replace entire file)

**Interfaces:**
- Produces: `node scripts/csv-to-series.mjs <csv> [--col N] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--monthly]` → JSON `[{date, value}]` on stdout. Default `--col 4` keeps Stooq compatibility. `--monthly` keeps the last observation per calendar month. Rows with non-numeric values (FRED prints `.` for missing) are dropped. Exits 1 with a message if fewer than 24 rows survive.

- [ ] **Step 1: Replace `scripts/csv-to-series.mjs`**

```js
// Usage: node scripts/csv-to-series.mjs <csv> [--col N] [--from YYYY-MM-DD] [--to YYYY-MM-DD] [--monthly]
// Stooq CSV: Date,Open,High,Low,Close[,Volume] (value = col 4, the default)
// FRED CSV:  DATE,<SERIES>                     (value = col 1)
import { readFileSync } from 'node:fs';

const args = process.argv.slice(2);
const path = args.find((a) => !a.startsWith('--'));
const flag = (name) => {
  const i = args.indexOf(`--${name}`);
  return i === -1 ? undefined : args[i + 1];
};
const col = Number(flag('col') ?? 4);
const from = flag('from') ?? '0000-00-00';
const to = flag('to') ?? '9999-99-99';
const monthly = args.includes('--monthly');

if (!path) {
  console.error('usage: node scripts/csv-to-series.mjs <csv> [--col N] [--from d] [--to d] [--monthly]');
  process.exit(1);
}

const rows = readFileSync(path, 'utf8').trim().split('\n').slice(1);
let series = rows
  .map((r) => {
    const c = r.split(',');
    return { date: c[0], value: Number(c[col]) };
  })
  .filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(p.date) && Number.isFinite(p.value) && p.value > 0)
  .filter((p) => p.date >= from && p.date <= to);
series.sort((a, b) => a.date.localeCompare(b.date));
if (monthly) {
  const byMonth = new Map();
  for (const p of series) byMonth.set(p.date.slice(0, 7), p); // last observation wins
  series = [...byMonth.values()];
}
if (series.length < 24) {
  console.error(`only ${series.length} rows parsed — refusing to write a thin series`);
  process.exit(1);
}
process.stdout.write(JSON.stringify(series));
```

- [ ] **Step 2: Verify against a fixture**

Write `$SCRATCH/fixture.csv` (`$SCRATCH` = the session scratchpad directory):

```csv
DATE,TEST
2020-01-02,10
2020-01-30,11
2020-02-27,.
2020-02-28,12
2020-03-31,13
```

Then run this check (it exercises `--col 1 --monthly`, the missing-value filter, and the range filters; the fixture is under 24 rows so we bypass the floor by asserting on stderr behavior separately):

```bash
node -e "
const { execFileSync } = require('node:child_process');
let out, code = 0;
try { out = execFileSync('node', ['scripts/csv-to-series.mjs', process.env.SCRATCH + '/fixture.csv', '--col', '1', '--monthly', '--from', '2020-01-01', '--to', '2020-02-28']).toString(); }
catch (e) { code = e.status; out = e.stderr.toString(); }
if (code !== 1 || !out.includes('refusing')) throw new Error('thin-series floor failed: ' + out);
console.log('floor OK');
"
```

Expected: `floor OK` (2 monthly rows < 24 → refused). The positive path is exercised for real in Task 6's fetch.

- [ ] **Step 3: Confirm Stooq-default behavior unchanged**

Run: `node -e "const s=JSON.parse(require('fs').readFileSync('src/data/crypto/series.json')); console.log('existing data intact:', s.length)"`
(Existing committed data is not regenerated — this task only upgrades the tool.)

- [ ] **Step 4: Run the trio**

`npm test && npm run build && node scripts/check-links.mjs` — all green.

- [ ] **Step 5: Commit**

```bash
git add scripts/csv-to-series.mjs
git commit -m "feat: csv-to-series gains --col/--from/--to/--monthly for FRED-shaped data"
```
(All commits in this plan end with the two trailer lines from Global Constraints.)

---

### Task 2: Reconstruction datasets — tulip, mississippi, south-sea

**Files:**
- Create: `src/data/tulip/series.json`, `src/data/tulip/sources.md`, `src/data/mississippi/series.json`, `src/data/mississippi/sources.md`, `src/data/south-sea/series.json`, `src/data/south-sea/sources.md`

**Interfaces:**
- Produces: three sparse series consumed by Tasks 3–5 via `import series from '../../data/<dir>/series.json'`. These are controller-provided digitizations of published academic reconstructions — transcribe the values EXACTLY as given; do not smooth, interpolate, or add points.

- [ ] **Step 1: Write `src/data/tulip/series.json`**

```json
[{"date":"1636-11-12","value":10},{"date":"1636-11-25","value":20},{"date":"1636-12-01","value":31},{"date":"1636-12-12","value":62},{"date":"1637-02-03","value":178},{"date":"1637-02-05","value":199},{"date":"1637-02-09","value":148},{"date":"1637-05-01","value":11}]
```

- [ ] **Step 2: Write `src/data/tulip/sources.md`**

```markdown
# Data source — Tulip Mania 1636–37

- Series: standardized price index for tulip-bulb contracts, 8 observations,
  1636-11-12 to 1637-05-01.
- Source: Earl A. Thompson, “The tulipmania: Fact or artifact?”, Public
  Choice 130 (2007) — values read from the paper’s price-index figure at
  chart precision. This is a sparse academic reconstruction, not market
  tape; the chart is labeled “Reconstruction —”.
- Entered: 2026-08-30, by hand (no API exists for 1637).
- Notes: the index tracks standardized contract prices, mostly for common
  bulbs traded in winter futures; the famous single-bulb records (Semper
  Augustus) are anecdotes cited in text, not index points.
```

- [ ] **Step 3: Write `src/data/mississippi/series.json`**

```json
[{"date":"1719-01-01","value":300},{"date":"1719-05-01","value":500},{"date":"1719-06-01","value":650},{"date":"1719-07-01","value":1000},{"date":"1719-08-01","value":2700},{"date":"1719-09-01","value":4100},{"date":"1719-10-01","value":6000},{"date":"1719-11-01","value":8000},{"date":"1719-12-01","value":9800},{"date":"1720-01-01","value":9500},{"date":"1720-02-01","value":9400},{"date":"1720-03-01","value":9200},{"date":"1720-04-01","value":9300},{"date":"1720-05-01","value":8500},{"date":"1720-06-01","value":6000},{"date":"1720-07-01","value":5500},{"date":"1720-08-01","value":4500},{"date":"1720-09-01","value":3500},{"date":"1720-10-01","value":2500},{"date":"1720-11-01","value":1500},{"date":"1720-12-01","value":1000}]
```

- [ ] **Step 4: Write `src/data/mississippi/sources.md`**

```markdown
# Data source — The Mississippi Bubble 1719–20

- Series: Compagnie des Indes share price in livres tournois, monthly,
  1719-01 to 1720-12 (21 points).
- Source: Peter M. Garber, “Famous First Bubbles”, Journal of Economic
  Perspectives 4:2 (1990) — monthly path read from the paper’s share-price
  figure at chart precision. Approximate reconstruction; the chart is
  labeled “Reconstruction —”.
- Entered: 2026-08-30, by hand.
- Notes: the December 1719 value (9,800) approximates the period around the
  ~10,000-livre records cited in text; spring-1720 values reflect the
  Banque Royale’s official price support near 9,000 livres.
```

- [ ] **Step 5: Write `src/data/south-sea/series.json`**

```json
[{"date":"1719-12-01","value":126},{"date":"1720-01-01","value":128},{"date":"1720-02-01","value":175},{"date":"1720-03-01","value":330},{"date":"1720-04-01","value":310},{"date":"1720-05-01","value":440},{"date":"1720-06-01","value":745},{"date":"1720-06-24","value":1050},{"date":"1720-07-01","value":950},{"date":"1720-08-01","value":810},{"date":"1720-09-01","value":670},{"date":"1720-09-28","value":190},{"date":"1720-11-01","value":210},{"date":"1720-12-01","value":170},{"date":"1721-03-01","value":130}]
```

- [ ] **Step 6: Write `src/data/south-sea/sources.md`**

```markdown
# Data source — The South Sea Bubble 1720

- Series: South Sea Company stock price in £, 15 observations,
  1719-12 to 1721-03 (monthly, plus the 1720-06-24 peak and 1720-09-28
  collapse readings).
- Source: Larry Neal, “The Rise of Financial Capitalism” (1990) price
  series, as re-used by Frehen, Goetzmann & Rouwenhorst, “New evidence on
  the first financial bubble”, JFE 108 (2013) — values read at chart
  precision. Approximate reconstruction; the chart is labeled
  “Reconstruction —”.
- Entered: 2026-08-30, by hand.
- Notes: intra-month quotes varied with subscription terms; the June peak
  is conventionally quoted near £1,000–1,050.
```

- [ ] **Step 7: Validate all three**

```bash
node -e "
for (const [d, n, peak] of [['tulip', 8, 199], ['mississippi', 21, 9800], ['south-sea', 15, 1050]]) {
  const s = JSON.parse(require('fs').readFileSync('src/data/' + d + '/series.json', 'utf8'));
  if (s.length !== n) throw new Error(d + ': expected ' + n + ' points, got ' + s.length);
  if (Math.max(...s.map((p) => p.value)) !== peak) throw new Error(d + ': wrong peak');
  for (let i = 1; i < s.length; i++) if (s[i].date <= s[i-1].date) throw new Error(d + ': dates not ascending');
}
console.log('all three reconstructions OK');
"
```

- [ ] **Step 8: Trio + commit**

`npm test && npm run build && node scripts/check-links.mjs`, then:

```bash
git add src/data/tulip/ src/data/mississippi/ src/data/south-sea/
git commit -m "data: academic reconstructions for tulip, Mississippi, and South Sea bubbles"
```

---

### Task 3: Tulip Mania page

**Files:**
- Create: `src/components/diagrams/DiagramTulip.astro`, `src/content/crashes/tulip-mania.mdx`
- Modify: `src/data/timeline.ts` (Tulip Mania entry: insert `slug: "tulip-mania", dataDir: "tulip",` after `title:`)

**Interfaces:**
- Consumes: `Chart.astro`, `StatCallout.astro`, `src/data/tulip/series.json`.
- Produces: crash entry `tulip-mania` (order 1) — becomes the chain’s first page; hub map/timeline link goes live via the slug hookup.

- [ ] **Step 1: Write `src/components/diagrams/DiagramTulip.astro`**

```astro
---
// The windhandel: a futures market with no bulbs and no cash.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How the tulip futures trade fed itself">
    <defs>
      <marker id="arrT" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Growers</text><text x="110" y="84" text-anchor="middle">(bulbs still in the ground)</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Tavern “colleges”</text><text x="360" y="84" text-anchor="middle">futures sessions</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Speculators</text><text x="610" y="84" text-anchor="middle">weavers, innkeepers</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Contract prices</text><text x="360" y="244" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrT)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">promises of spring delivery</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrT)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">notes, not guilders</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrT)" />
    <text class="flow-label" x="565" y="180" text-anchor="middle">resell tomorrow</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrT)" />
    <text class="flow-label" x="160" y="220" text-anchor="middle">paper profits pull in new buyers</text>
  </svg>
  <figcaption>The windhandel — “wind trade”: no bulbs changed hands and almost no cash. Every position was a promissory note betting a greater fool would sign the next one before spring.</figcaption>
</figure>
```

- [ ] **Step 2: Write `src/content/crashes/tulip-mania.mdx`**

```mdx
---
title: 'Tulip Mania'
years: '1634–1637'
tagline: 'A flower, a futures market, and the first great popular delusion'
order: 1
dataDir: 'tulip'
stat: { value: '−94%', label: 'bulb-contract price index, February to May 1637' }
phases:
  - { name: displacement, from: '1636-11-12', to: '1636-11-24', step: 0 }
  - { name: boom, from: '1636-11-25', to: '1636-12-14', step: 1 }
  - { name: euphoria, from: '1636-12-15', to: '1637-02-03', step: 2 }
  - { name: distress, from: '1637-02-04', to: '1637-02-08', step: 3 }
  - { name: panic, from: '1637-02-09', to: '1637-05-01', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramTulip from '../../components/diagrams/DiagramTulip.astro';
import series from '../../data/tulip/series.json';

## The Setup

The tulip arrived in the Netherlands from the Ottoman court in the late
sixteenth century and became the status flower of Europe’s richest republic.
The displacement was partly botanical: a virus “broke” some bulbs into
flamed, feathered patterns no gardener could reproduce on demand, making
single bulbs of varieties like Semper Augustus genuinely scarce — one
reportedly traded for the price of a fine canal house.

Through the early 1630s this was a connoisseur’s market run by professional
growers. What changed in late 1636 was the machinery: trading moved to
tavern “colleges,” the goods became winter futures on bulbs still in the
ground, and payment became chains of promissory notes. Anyone could sign a
note — and that winter, weavers, innkeepers, and barge captains did.

<DiagramTulip />

The Dutch called it windhandel — the wind trade. Almost nobody intended to
take delivery of a bulb. The point was to sell the promise to someone else
at a higher price before planting season made the promises real.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1636-11-25', label: 'Futures season opens', step: 1 },
        { date: '1637-02-03', label: 'Peak of the index', step: 2 },
        { date: '1637-02-05', label: 'Haarlem auction finds no bidders', step: 3 },
        { date: '1637-02-24', label: 'Florists vote to void contracts', step: 4 },
        { date: '1637-05-01', label: 'Back where it started', step: 4 },
      ]}
      title="Price index for tulip-bulb contracts, November 1636 – May 1637"
      source="Thompson (2007)"
      reconstruction={true}
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, to November 1636</h3>
      <p>
        Broken bulbs are genuinely rare and genuinely fashionable — the high
        prices of the connoisseur years are strange, but they are not yet a
        bubble. The market is professionals trading actual flowers.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, November–December 1636</h3>
      <p>
        The futures format opens the market to everyone. With bulbs safely
        underground until spring, a position costs nothing but a signature,
        and the tavern colleges run nightly. Prices double in weeks.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, winter 1636–37</h3>
      <p>
        By January even common bulbs — sold by the pound, like onions — are
        caught in the updraft. The index triples in six weeks. Contracts
        change hands five times before anyone asks who will actually pay.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, early February 1637</h3>
      <p>
        On February 3 the index peaks. Two days later a routine auction in
        Haarlem — a city then riddled with plague — finds no bidders at the
        asking prices. The news travels the college network in days.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, February–May 1637</h3>
      <p>
        With no buyers, the note chains are worthless. Florists’ delegates
        vote to void most winter contracts; the courts, treating the wind
        trade as gambling debts, largely refuse to enforce them. Settlements
        end up near a few percent of face value, and by May the index sits
        where it started.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="20×" label="index rise in under three months" />
  <StatCallout value="−94%" label="February peak to May 1637" />
  <StatCallout value="0" label="Dutch banks brought down" />
</div>

The strangest thing about the most famous bubble in history is how little
it broke. No banks failed — none had lent against tulips — and the Dutch
economy sailed on into its golden age. Because the mania ran on private
IOUs rather than bank credit, the losses stopped with the signatories.
That is precisely why the book keeps Tulip Mania as its opening exhibit:
the psychology arrives fully formed in 1636, but the catastrophe requires
a later invention — leverage supplied by the banking system.
```

- [ ] **Step 3: timeline.ts hookup**

In `src/data/timeline.ts`, in the entry with `title: "Tulip Mania"`, insert `slug: "tulip-mania", dataDir: "tulip",` immediately after the `title` field.

- [ ] **Step 4: Verify**

```bash
npm run build \
  && grep -c "band-euphoria" dist/crashes/tulip-mania/index.html \
  && grep -c "Reconstruction" dist/crashes/tulip-mania/index.html \
  && grep -c 'href="/crashes/tulip-mania/"' dist/index.html \
  && grep -c "Next crash" dist/crashes/tulip-mania/index.html
node scripts/check-links.mjs && npm test
```
All greps ≥ 1. Note: until Task 4 lands, this page’s “Next crash” is The Great Crash (order 4 is the next existing order) — that is correct behavior, it re-chains automatically as later pages land.

- [ ] **Step 5: Commit**

```bash
git add src/components/diagrams/DiagramTulip.astro src/content/crashes/tulip-mania.mdx src/data/timeline.ts
git commit -m "feat: Tulip Mania flagship page with Thompson reconstruction"
```

---

### Task 4: Mississippi Bubble page

**Files:**
- Create: `src/components/diagrams/DiagramMississippi.astro`, `src/content/crashes/mississippi-1720.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Mississippi Bubble"`: insert `slug: "mississippi-1720", dataDir: "mississippi",` after `title:`)

**Interfaces:**
- Consumes: template components; `src/data/mississippi/series.json`.
- Produces: crash entry `mississippi-1720` (order 2).

- [ ] **Step 1: Write `src/components/diagrams/DiagramMississippi.astro`**

```astro
---
// Law's System: the bank prints the money that buys the company's shares.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 320" role="img" aria-label="How the Banque Royale financed the Mississippi share price">
    <defs>
      <marker id="arrM" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Banque Royale</text><text x="110" y="84" text-anchor="middle">prints paper livres</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">The public</text><text x="360" y="84" text-anchor="middle">Rue Quincampoix</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Compagnie des Indes</text><text x="610" y="84" text-anchor="middle">colonies, tax farms, mint</text></g>
    <g class="box hot"><rect x="280" y="210" width="160" height="64" /><text x="360" y="236" text-anchor="middle">Share price</text><text x="360" y="254" text-anchor="middle">rises</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrM)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">fresh notes</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrM)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">buy shares</text>
    <path class="flow" d="M610,104 L610,242 L442,242" marker-end="url(#arrM)" />
    <text class="flow-label" x="570" y="185" text-anchor="middle">new issues at higher prices</text>
    <path class="flow" d="M280,242 L110,242 L110,106" marker-end="url(#arrM)" />
    <text class="flow-label" x="150" y="230" text-anchor="middle">bank prints to hold the price</text>
    <g class="box"><rect x="20" y="210" width="170" height="80" style="stroke-dasharray:4 3" /><text x="105" y="236" text-anchor="middle">Spring 1720:</text><text x="105" y="254" text-anchor="middle">shares pegged near 9,000 —</text><text x="105" y="272" text-anchor="middle">by printing money</text></g>
  </svg>
  <figcaption>Bank and company were one machine with one owner. When the share price wobbled, the bank printed livres to support it — converting a stock bubble directly into an inflation.</figcaption>
</figure>
```

- [ ] **Step 2: Write `src/content/crashes/mississippi-1720.mdx`**

```mdx
---
title: 'The Mississippi Bubble'
years: '1716–1721'
tagline: 'John Law prints the money that buys his own company’s shares'
order: 2
dataDir: 'mississippi'
stat: { value: '−90%', label: 'Compagnie des Indes, December 1719 to December 1720' }
phases:
  - { name: displacement, from: '1719-01-01', to: '1719-06-30', step: 0 }
  - { name: boom, from: '1719-07-01', to: '1719-10-31', step: 1 }
  - { name: euphoria, from: '1719-11-01', to: '1720-01-31', step: 2 }
  - { name: distress, from: '1720-02-01', to: '1720-05-20', step: 3 }
  - { name: panic, from: '1720-05-21', to: '1720-12-31', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramMississippi from '../../components/diagrams/DiagramMississippi.astro';
import series from '../../data/mississippi/series.json';

## The Setup

France came out of Louis XIV’s wars effectively bankrupt, and into that
opening walked John Law — Scottish gambler, duelist, and the most original
monetary mind of his age. His theory was genuinely ahead of its time: money
is a means of exchange, not a store of silver, so a paper currency managed
by a bank could revive trade where coin shortage strangled it.

The Regent let him try. Law’s Banque Générale (1716) became the Banque
Royale; his Compagnie d’Occident took the Mississippi colonial concession,
then swallowed the rival trading companies, the tobacco monopoly, the mint,
and the entire national tax farm. By late 1719 one enterprise — bank and
conglomerate under one man — issued France’s money and collected France’s
taxes.

<DiagramMississippi />

Shares could be paid for in depreciated government paper, in installments,
with each new issue priced above the last. The crowd in the Rue
Quincampoix invented a new word for what the shares made them:
millionnaire.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1719-08-01', label: 'Company takes the tax farms', step: 1 },
        { date: '1719-12-01', label: '≈10,000 livres', step: 2 },
        { date: '1720-03-01', label: 'Bank pegs the price', step: 3 },
        { date: '1720-05-21', label: 'Deflation decree', step: 4 },
        { date: '1720-12-01', label: 'Law flees France', step: 4 },
      ]}
      title="Compagnie des Indes share price, livres, 1719–1720"
      source="Garber (1990)"
      log={true}
      reconstruction={true}
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1716–mid-1719</h3>
      <p>
        Paper money works: trade revives, rates fall, and the state’s debts
        become manageable. The System is, for a moment, exactly the reform
        France needed — which is what makes what follows so seductive.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, summer–autumn 1719</h3>
      <p>
        Each acquisition justifies a new share issue; each issue is payable
        in installments that let buyers control ten shares with the cash for
        one. From 500 livres in May, the price passes 6,000 by October.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, winter 1719–20</h3>
      <p>
        Near 10,000 livres, the company is notionally worth more than all
        the coin in Europe. Dukes and chambermaids alike are millionnaires;
        the Rue Quincampoix charges rent by the hour for a table to trade on.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, spring 1720</h3>
      <p>
        Winners start converting paper into land, jewels, and foreign coin.
        Law’s answer is the fatal one: the bank guarantees the share price
        near 9,000 livres — printing money to buy stock. The bubble stops
        being in shares and starts being in the currency itself; prices in
        Paris shops nearly double.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, May–December 1720</h3>
      <p>
        The May 21 decree, meant to deflate gently by halving notes and
        shares in steps, instead announces that the money is elastic — in
        the wrong direction. Runs on the bank follow, price controls fail,
        and by December the shares have lost ninety percent. Law leaves
        France with a coach and his life.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="20×" label="share price rise, May to December 1719" />
  <StatCallout value="≈2×" label="Paris prices during the peg, 1720" />
  <StatCallout value="~80 yrs" label="before France trusts a bank again" />
</div>

The System’s collapse discredited banks, paper money, and even the word
banque in France for generations — a caution that arguably cost the
monarchy the financial flexibility England enjoyed, all the way to 1789.
For the book’s purposes, Mississippi is the purest specimen ever recorded:
mania, credit expansion, and monetary authority fused in a single pair of
hands, so the feedback loop between new money and asset prices ran without
any brake at all.
```

- [ ] **Step 3: timeline.ts hookup** — entry `title: "The Mississippi Bubble"`: insert `slug: "mississippi-1720", dataDir: "mississippi",` after `title:`.

- [ ] **Step 4: Verify**

```bash
npm run build \
  && grep -c "band-panic" dist/crashes/mississippi-1720/index.html \
  && grep -c 'href="/crashes/mississippi-1720/"' dist/index.html \
  && grep -c "mississippi-1720" dist/crashes/tulip-mania/index.html
node scripts/check-links.mjs && npm test
```
All ≥ 1 (the last grep proves Tulip now chains to Mississippi).

- [ ] **Step 5: Commit**

```bash
git add src/components/diagrams/DiagramMississippi.astro src/content/crashes/mississippi-1720.mdx src/data/timeline.ts
git commit -m "feat: Mississippi Bubble flagship page with Garber reconstruction"
```

---

### Task 5: South Sea Bubble page

**Files:**
- Create: `src/components/diagrams/DiagramSouthSea.astro`, `src/content/crashes/south-sea-1720.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The South Sea Bubble"`: insert `slug: "south-sea-1720", dataDir: "south-sea",` after `title:`)

**Interfaces:**
- Consumes: template components; `src/data/south-sea/series.json`.
- Produces: crash entry `south-sea-1720` (order 3).

- [ ] **Step 1: Write `src/components/diagrams/DiagramSouthSea.astro`**

```astro
---
// The debt-for-equity engine, self-financed with loans against its own stock.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How the South Sea scheme financed its own share price">
    <defs>
      <marker id="arrS" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Government annuities</text><text x="110" y="84" text-anchor="middle">the national debt</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">South Sea Company</text><text x="360" y="84" text-anchor="middle">&amp; Sword Blade Bank</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Subscribers</text><text x="610" y="84" text-anchor="middle">10–20% down</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Stock price</text><text x="360" y="244" text-anchor="middle">rises</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrS)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">swapped for shares</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrS)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">new subscriptions</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrS)" />
    <text class="flow-label" x="570" y="180" text-anchor="middle">bid the price up</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrS)" />
    <text class="flow-label" x="145" y="220" text-anchor="middle">company lends cash against its own stock</text>
  </svg>
  <figcaption>The higher the stock, the fewer shares it took to retire a pound of national debt — so the company lent money against its own shares to keep the price climbing. 1929’s call loans and 2021’s token collateral run the same circuit.</figcaption>
</figure>
```

- [ ] **Step 2: Write `src/content/crashes/south-sea-1720.mdx`**

```mdx
---
title: 'The South Sea Bubble'
years: '1719–1721'
tagline: 'A debt conversion becomes a national mania — Sir Isaac Newton included'
order: 3
dataDir: 'south-sea'
stat: { value: '−84%', label: 'South Sea stock, June to December 1720' }
phases:
  - { name: displacement, from: '1719-12-01', to: '1720-03-31', step: 0 }
  - { name: boom, from: '1720-04-01', to: '1720-05-31', step: 1 }
  - { name: euphoria, from: '1720-06-01', to: '1720-06-24', step: 2 }
  - { name: distress, from: '1720-06-25', to: '1720-08-31', step: 3 }
  - { name: panic, from: '1720-09-01', to: '1720-12-31', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramSouthSea from '../../components/diagrams/DiagramSouthSea.astro';
import series from '../../data/south-sea/series.json';

## The Setup

London watched Paris mint millionnaires through 1719 with a mixture of
horror and envy — the displacement here was partly Law himself. Britain’s
version arrived dressed as public finance: the South Sea Company, whose
trade with South America was mostly notional, offered to take over the
unwieldy national debt, swapping government annuities for its own shares.

The arithmetic gave the scheme its engine. The conversion terms were fixed
in nominal debt, so the higher the share price, the fewer shares it cost
the company to retire each pound of annuities — the surplus shares were
pure profit for insiders. Everyone connected to the scheme therefore
needed the price to rise, and the company made sure it did.

<DiagramSouthSea />

Subscriptions ran on 10–20% down. The company’s in-house Sword Blade Bank
lent cash against South Sea stock so buyers could subscribe again. Bribes
in free shares seated the scheme comfortably in Parliament.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1720-04-14', label: 'First money subscription', step: 1 },
        { date: '1720-06-24', label: 'Peak: £1,050', step: 2 },
        { date: '1720-08-18', label: 'Bubble Act writs fly', step: 3 },
        { date: '1720-09-24', label: 'Sword Blade stops payment', step: 4 },
        { date: '1720-12-01', label: 'Parliament’s inquest opens', step: 4 },
      ]}
      title="South Sea Company stock, £, December 1719 – March 1721"
      source="Neal (1990); Frehen, Goetzmann & Rouwenhorst (2013)"
      log={true}
      reconstruction={true}
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, winter 1719–20</h3>
      <p>
        The company outbids the Bank of England for the debt conversion,
        greasing the vote with share options for ministers. The stock, £128
        in January, is already moving before the Act passes.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, April–May 1720</h3>
      <p>
        Four subscription rounds on easy installments, plus company loans
        against its own stock, manufacture the demand the scheme’s
        arithmetic requires. Imitators multiply — bubble companies for
        insuring horses and “an undertaking of great advantage, but nobody
        to know what it is.”
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, June 1720</h3>
      <p>
        The stock touches £1,050 midsummer. Newton, who had sold in April at
        a solid profit, reportedly buys back near the top — the origin of
        his lament that he could calculate the motions of heavenly bodies,
        but not the madness of people.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, July–August 1720</h3>
      <p>
        The Bubble Act — passed in June to protect the South Sea scheme from
        competitors — is enforced in August, and the writs prick the whole
        market. Investors selling rival shares to meet calls must sell South
        Sea too. The tide turns quietly, then all at once.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, autumn 1720</h3>
      <p>
        September breaks the price from £775 toward £190; the Sword Blade
        Bank stops payment on the 24th, taking the credit machine with it.
        Goldsmiths and country banks fail down the chain. By December
        Parliament wants blood, and gets it.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="8×" label="January to June 1720" />
  <StatCallout value="−84%" label="June peak to December" />
  <StatCallout value="105 yrs" label="the Bubble Act constrains joint-stock companies" />
</div>

Parliament confiscated the directors’ estates, and Robert Walpole built a
career — and effectively the office of Prime Minister — on screening the
establishment from the fallout. The deeper legacy was the Bubble Act
itself: England answered its first stock mania by outlawing the corporate
form for a century. The pattern the book traces was already complete —
including the reflex, after every crash, to ban the last bubble’s
machinery rather than the credit dynamics beneath it.
```

- [ ] **Step 3: timeline.ts hookup** — entry `title: "The South Sea Bubble"`: insert `slug: "south-sea-1720", dataDir: "south-sea",` after `title:`.

- [ ] **Step 4: Verify**

```bash
npm run build \
  && grep -c "band-distress" dist/crashes/south-sea-1720/index.html \
  && grep -c 'href="/crashes/south-sea-1720/"' dist/index.html \
  && grep -c "south-sea-1720" dist/crashes/mississippi-1720/index.html \
  && grep -c "1929-wall-street" dist/crashes/south-sea-1720/index.html
node scripts/check-links.mjs && npm test
```
All ≥ 1 (chain: Mississippi → South Sea → The Great Crash).

- [ ] **Step 5: Commit**

```bash
git add src/components/diagrams/DiagramSouthSea.astro src/content/crashes/south-sea-1720.mdx src/data/timeline.ts
git commit -m "feat: South Sea Bubble flagship page with Neal/FGR reconstruction"
```

---

### Task 6: Japan — data + page

**Files:**
- Create: `src/data/japan/series.json`, `src/data/japan/sources.md`, `src/components/diagrams/DiagramJapan.astro`, `src/content/crashes/japan-1990.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "Japan’s Twin Bubbles"`: insert `slug: "japan-1990", dataDir: "japan",` after `title:`)

**Interfaces:**
- Consumes: upgraded converter (Task 1); template components.
- Produces: crash entry `japan-1990` (order 5).

- [ ] **Step 1: Fetch and convert**

```bash
mkdir -p src/data/japan
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=NIKKEI225" -o "$SCRATCH/nikkei.csv"
head -3 "$SCRATCH/nikkei.csv"
node scripts/csv-to-series.mjs "$SCRATCH/nikkei.csv" --col 1 --monthly --from 1980-01-01 --to 2003-12-31 > src/data/japan/series.json
```
Expected header: `DATE,NIKKEI225`. If FRED fails entirely, report BLOCKED (do not fetch from Stooq — bot-walled — and do not fabricate).

- [ ] **Step 2: Validate**

```bash
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/japan/series.json', 'utf8'));
if (s.length < 250) throw new Error('too few points: ' + s.length);
const peak = s.reduce((a, b) => (b.value > a.value ? b : a));
if (peak.value < 35000 || peak.value > 40000) throw new Error('peak implausible: ' + peak.value);
if (!peak.date.startsWith('1989-12')) throw new Error('peak not Dec 1989: ' + peak.date);
const after = s.filter((p) => p.date > '2003-01-01');
if (Math.min(...after.map((p) => p.value)) > 9000) throw new Error('2003 trough missing');
console.log('OK', s.length, 'points, peak', Math.round(peak.value), peak.date);
"
```
Expected: ~288 points, peak ≈ 38,916 in 1989-12.

- [ ] **Step 3: Write `src/data/japan/sources.md`**

```markdown
# Data source — Japan’s Twin Bubbles 1985–2003

- Series: Nikkei 225 stock average, monthly (last daily close per month),
  1980-01 to 2003-12.
- Source: FRED series NIKKEI225 (Nikkei Industry Research Institute via
  FRED), https://fred.stlouisfed.org/graph/fredgraph.csv?id=NIKKEI225.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the famous 1989-12-29 record close (38,915.87) and 2003-04-28
  trough (7,607.88) are daily records; monthly sampling lands within a few
  points of both. Land prices — the other twin — are narrated in text from
  the book’s account, not charted.
```

- [ ] **Step 4: Write `src/components/diagrams/DiagramJapan.astro`**

```astro
---
// The land-collateral loop, with zaitech and cross-holdings as amplifiers.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How land collateral, bank lending, and cross-held stocks amplified Japan's twin bubbles">
    <defs>
      <marker id="arrJ" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box hot"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Land prices</text><text x="110" y="84" text-anchor="middle">rise</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Banks</text><text x="360" y="84" text-anchor="middle">lend against land</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Corporations</text><text x="610" y="84" text-anchor="middle">zaitech treasuries</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Stock prices</text><text x="360" y="244" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrJ)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">better collateral</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrJ)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">cheap credit</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrJ)" />
    <text class="flow-label" x="575" y="180" text-anchor="middle">speculate in stocks &amp; land</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrJ)" />
    <text class="flow-label" x="140" y="220" text-anchor="middle">cross-held bank shares ↑ = hidden capital ↑</text>
  </svg>
  <figcaption>Banks counted unrealized gains on cross-held shares as capital, so rising stocks let banks lend more against rising land — each bubble was the other one’s margin account.</figcaption>
</figure>
```

- [ ] **Step 5: Write `src/content/crashes/japan-1990.mdx`**

```mdx
---
title: 'Japan’s Twin Bubbles'
years: '1985–2003'
tagline: 'Stocks and land inflate together, then deflate for a decade'
order: 5
dataDir: 'japan'
stat: { value: '−80%', label: 'Nikkei 225, December 1989 peak to April 2003 trough' }
phases:
  - { name: displacement, from: '1985-09-01', to: '1986-12-31', step: 0 }
  - { name: boom, from: '1987-01-01', to: '1988-12-31', step: 1 }
  - { name: euphoria, from: '1989-01-01', to: '1989-12-29', step: 2 }
  - { name: distress, from: '1990-01-01', to: '1990-09-30', step: 3 }
  - { name: panic, from: '1990-10-01', to: '2003-04-30', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramJapan from '../../components/diagrams/DiagramJapan.astro';
import series from '../../data/japan/series.json';

## The Setup

The displacement was diplomatic. At the Plaza Accord in September 1985,
Japan agreed to let the yen soar to shrink America’s trade deficit — and
the yen promptly doubled against the dollar. Terrified of an
endaka recession in its export machine, the Bank of Japan cut its discount
rate to a then-unheard-of 2.5% and left it there for two years while the
economy boomed.

The cheap money met a financial system built to amplify it. Japanese banks
lent against land — and Japanese land “never fell.” Corporations, flush
with cheap capital, ran zaitech trading books beside their factories.
Banks and industrial groups held each other’s shares, and regulators
counted the unrealized gains as bank capital.

<DiagramJapan />

At the top, the grounds of the Imperial Palace were notionally worth more
than California, and Tokyo golf-club memberships traded like securities —
with their own listed index.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1985-09-30', label: 'Plaza Accord', step: 0 },
        { date: '1987-02-28', label: 'Discount rate 2.5%', step: 1 },
        { date: '1989-12-29', label: 'Peak: 38,916', step: 2 },
        { date: '1990-08-31', label: 'BOJ at 6%', step: 3 },
        { date: '1997-11-30', label: 'Yamaichi fails', step: 4 },
        { date: '2003-04-30', label: 'Trough: 7,608', step: 4 },
      ]}
      title="Nikkei 225, monthly, 1980–2003"
      source="Nikkei via FRED (NIKKEI225)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1985–86</h3>
      <p>
        The soaring yen is supposed to slow Japan down. Instead, emergency
        interest rates redirect the export machine’s savings into assets at
        home. The correction becomes the accelerant.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 1987–88</h3>
      <p>
        Tokyo shrugs off Black Monday in a week — proof, it seems, that
        Japanese finance plays by better rules. Land collateral, zaitech
        profits, and cross-holdings compound; the Nikkei doubles while
        Japanese earnings grow a fraction of that.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 1989</h3>
      <p>
        Price-earnings ratios above 60 are explained away with new
        arithmetic — hidden assets, land values, uniquely Japanese growth.
        On the year’s final trading day the Nikkei prints 38,916, a number
        that will hang over Japan for thirty-four years.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, 1990</h3>
      <p>
        A new BOJ governor raises rates five times to 6% to kill the land
        bubble specifically. Stocks fall 40% in a year, but land barely
        moves at first — and because land is the collateral, the banking
        system still looks solvent. The rot spreads out of sight.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>The long deflation, 1990–2003</h3>
      <p>
        There is no Black Thursday — just thirteen years of lower highs.
        Land follows stocks down; borrowers become zombies rolled over by
        banks whose capital was the bubble itself; Yamaichi, a Big Four
        broker, fails in 1997. The Nikkei bottoms at 7,608 in April 2003,
        eighty percent below the peak.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="−80%" label="Nikkei, 1989 peak to 2003 trough" />
  <StatCallout value="34 yrs" label="until the 1989 peak was regained (2024)" />
  <StatCallout value="2.5%" label="the emergency rate that lit the fuse" />
</div>

Japan’s crash is the book’s great counterexample to 1929: the authorities
did eventually lend freely, nobody queued outside banks, and the price was
paid instead in decades — deflation, zombie firms, and a lost generation
of growth. A credit bubble collateralized on land does its damage slowly,
through the banking system’s balance sheets, whether or not anyone
panics on a single famous day.
```

- [ ] **Step 6: timeline.ts hookup** — entry `title: "Japan’s Twin Bubbles"`: insert `slug: "japan-1990", dataDir: "japan",` after `title:`.

- [ ] **Step 7: Verify**

```bash
npm run build \
  && grep -c "band-euphoria" dist/crashes/japan-1990/index.html \
  && grep -c 'href="/crashes/japan-1990/"' dist/index.html \
  && grep -c "japan-1990" dist/crashes/1929-wall-street/index.html
node scripts/check-links.mjs && npm test
```
All ≥ 1 (1929 now chains to Japan instead of crypto).

- [ ] **Step 8: Commit**

```bash
git add src/data/japan/ src/components/diagrams/DiagramJapan.astro src/content/crashes/japan-1990.mdx src/data/timeline.ts
git commit -m "feat: Japan twin-bubbles flagship page with FRED Nikkei data"
```

---

### Task 7: Nordics — data + page

**Files:**
- Create: `src/data/nordics/series.json`, `src/data/nordics/sources.md`, `src/components/diagrams/DiagramNordics.astro`, `src/content/crashes/nordics-1990s.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Nordic Banking Crises"`: insert `slug: "nordics-1990s", dataDir: "nordics",` after `title:`)

**Interfaces:**
- Consumes: converter; template components.
- Produces: crash entry `nordics-1990s` (order 6).

- [ ] **Step 1: Fetch, convert, validate**

```bash
mkdir -p src/data/nordics
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=SPASTT01SEM661N" -o "$SCRATCH/sweden.csv"
head -3 "$SCRATCH/sweden.csv"
node scripts/csv-to-series.mjs "$SCRATCH/sweden.csv" --col 1 --monthly --from 1985-01-01 --to 1996-12-31 > src/data/nordics/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/nordics/series.json', 'utf8'));
if (s.length < 130) throw new Error('too few points: ' + s.length);
const peak = s.reduce((a, b) => (b.value > a.value ? b : a), s[0]);
const inWindow = s.filter((p) => p.date >= '1989-01-01' && p.date <= '1990-12-31');
const winPeak = inWindow.reduce((a, b) => (b.value > a.value ? b : a));
const trough = s.filter((p) => p.date >= winPeak.date && p.date <= '1993-06-30').reduce((a, b) => (b.value < a.value ? b : a));
const drop = Math.round((1 - trough.value / winPeak.value) * 100);
if (drop < 30 || drop > 60) throw new Error('1989→1992 drawdown implausible: ' + drop + '%');
console.log('OK', s.length, 'points; 1989-90 peak', winPeak.date, '→ trough', trough.date, 'drop −' + drop + '%');
"
```
**Record the printed `−NN%` — it becomes `stat.value` in Step 4’s frontmatter and the figure in step 4’s prose.** (If the FRED series id is unavailable, the fallback is the OECD MEI share-price index for Sweden from stats.oecd.org SDMX-CSV; if both fail, report BLOCKED.)

- [ ] **Step 2: Write `src/data/nordics/sources.md`**

```markdown
# Data source — The Nordic Banking Crises 1985–94

- Series: Sweden, total share price index (OECD Main Economic Indicators),
  monthly, 1985-01 to 1996-12, index 2015 = 100.
- Source: OECD via FRED, series SPASTT01SEM661N,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=SPASTT01SEM661N.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: Sweden’s index stands in for the three-country crisis (Finland’s
  fall was deeper, Norway’s earlier); the peak-to-trough figure quoted on
  the page is computed from this exact series. Property prices — the core
  of the crisis — are narrated from the book’s account, not charted.
```

- [ ] **Step 3: Write `src/components/diagrams/DiagramNordics.astro`**

```astro
---
// Deregulated banks, property collateral, and pegged-currency borrowing.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 320" role="img" aria-label="How credit deregulation and pegged currencies inflated the Nordic property bubbles">
    <defs>
      <marker id="arrN" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Deregulation, 1985</text><text x="110" y="84" text-anchor="middle">lending ceilings abolished</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Banks &amp; finance houses</text><text x="360" y="84" text-anchor="middle">fight for market share</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Property</text><text x="610" y="84" text-anchor="middle">commercial &amp; housing</text></g>
    <g class="box hot"><rect x="280" y="210" width="160" height="64" /><text x="360" y="236" text-anchor="middle">Collateral values</text><text x="360" y="254" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrN)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">credit unchained</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrN)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">property loans</text>
    <path class="flow" d="M610,104 L610,242 L442,242" marker-end="url(#arrN)" />
    <text class="flow-label" x="580" y="185" text-anchor="middle">prices ↑</text>
    <path class="flow" d="M280,242 L110,242 L110,106" marker-end="url(#arrN)" />
    <text class="flow-label" x="150" y="230" text-anchor="middle">lend more against it</text>
    <g class="box"><rect x="20" y="210" width="170" height="80" style="stroke-dasharray:4 3" /><text x="105" y="236" text-anchor="middle">Pegged krona/markka:</text><text x="105" y="254" text-anchor="middle">borrow abroad cheaply —</text><text x="105" y="272" text-anchor="middle">until the peg breaks</text></g>
  </svg>
  <figcaption>Freed banks competed on volume, property collateral validated every loan, and pegged currencies made foreign borrowing look riskless — the same loop, in triplicate, in Oslo, Stockholm, and Helsinki.</figcaption>
</figure>
```

- [ ] **Step 4: Write `src/content/crashes/nordics-1990s.mdx`**
(Replace both `−NN%` tokens with the exact figure printed in Step 1.)

```mdx
---
title: 'The Nordic Banking Crises'
years: '1985–1994'
tagline: 'Three model economies deregulate credit and burn their banking systems'
order: 6
dataDir: 'nordics'
stat: { value: '−NN%', label: 'Swedish share prices, 1989 peak to 1992 trough' }
phases:
  - { name: displacement, from: '1985-11-01', to: '1987-12-31', step: 0 }
  - { name: boom, from: '1988-01-01', to: '1989-08-31', step: 1 }
  - { name: euphoria, from: '1989-09-01', to: '1990-08-31', step: 2 }
  - { name: distress, from: '1990-09-01', to: '1991-08-31', step: 3 }
  - { name: panic, from: '1991-09-01', to: '1993-12-31', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramNordics from '../../components/diagrams/DiagramNordics.astro';
import series from '../../data/nordics/series.json';

## The Setup

Norway, Sweden, and Finland entered the 1980s with the most regulated
banking systems in the capitalist world — lending ceilings, interest caps,
and currency controls that had made banking a boring public utility for
fifty years. Then, within a few years of each other, all three swept the
controls away. Sweden’s “November revolution” of 1985 abolished lending
ceilings overnight.

Banks that had spent decades rationing credit suddenly competed for market
share, and the finance houses beside them competed harder. The natural
outlet was property. And because all three currencies were pegged, banks
and firms could fund the boom in cheaper deutschmarks and dollars — FX
risk was somebody else’s problem, later.

<DiagramNordics />

Credit-to-GDP ratios jumped by a third in five years. Helsinki, riding
Soviet trade and a casino stock market, ran hottest of all.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1985-11-30', label: 'Sweden scraps lending ceilings', step: 0 },
        { date: '1989-08-31', label: 'Stockholm peaks', step: 2 },
        { date: '1990-09-30', label: 'Nyckeln fails', step: 3 },
        { date: '1992-09-16', label: '500% — defending the krona', step: 4 },
        { date: '1992-11-19', label: 'The krona floats', step: 4 },
      ]}
      title="Sweden share-price index (OECD MEI), monthly, 1985–1996"
      source="OECD via FRED (SPASTT01SEM661N)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1985–87</h3>
      <p>
        Deregulation is the sensible modernization everyone recommended.
        But fifty years of pent-up borrowing demand meets bankers with no
        living memory of a credit loss — the most dangerous combination
        the book knows.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 1988–89</h3>
      <p>
        Property and shares double together. Real after-tax interest rates
        are negative — generous deductions meet high inflation — so
        borrowing is literally being paid to borrow.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 1989–90</h3>
      <p>
        Commercial rents price in a future that arithmetic can’t deliver;
        Finnish conglomerates leverage into each other’s shares. The
        Stockholm index peaks in August 1989, months before anyone admits
        the party is over.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, 1990–91</h3>
      <p>
        The finance houses go first — Nyckeln’s September 1990 collapse
        freezes the commercial-paper market that funded them. Property
        stops selling; German reunification pushes European rates up just
        as the pegs demand they be defended.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, 1991–93</h3>
      <p>
        Sweden’s share index gives back −NN% peak to trough while banks’
        property books implode; Finland loses over a tenth of GDP. The
        Riksbank briefly sets its marginal rate at 500% in September 1992
        to defend the krona, then lets it float in November. Two of the
        three countries end up owning most of their banking systems.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="3" label="banking systems in systemic crisis" />
  <StatCallout value="500%" label="the Riksbank’s peg-defense rate, Sept 1992" />
  <StatCallout value="−11%" label="Finland’s output loss, 1991–93" />
</div>

The Nordic resolution became the modern textbook: act fast, guarantee
broadly, nationalize honestly, park the wreckage in bad banks — Sweden’s
Securum — and sell it off in daylight. Taxpayers were largely made whole,
and 2008’s crisis managers studied Stockholm openly. The book files the
episode under its most reliable rule: financial liberalization, wherever
it arrives, is followed within a decade by a credit boom and a banking
crisis — even in economies famous for good government.
```

- [ ] **Step 5: timeline.ts hookup** — entry `title: "The Nordic Banking Crises"`: insert `slug: "nordics-1990s", dataDir: "nordics",` after `title:`.

- [ ] **Step 6: Verify** — trio plus:

```bash
grep -c 'href="/crashes/nordics-1990s/"' dist/index.html && grep -c "nordics-1990s" dist/crashes/japan-1990/index.html
```

- [ ] **Step 7: Commit**

```bash
git add src/data/nordics/ src/components/diagrams/DiagramNordics.astro src/content/crashes/nordics-1990s.mdx src/data/timeline.ts
git commit -m "feat: Nordic banking crises flagship page with OECD/FRED data"
```

---

### Task 8: Mexico — data + page

**Files:**
- Create: `src/data/mexico/series.json`, `src/data/mexico/sources.md`, `src/components/diagrams/DiagramMexico.astro`, `src/content/crashes/mexico-1994.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Mexican Peso Crisis"`: insert `slug: "mexico-1994", dataDir: "mexico",` after `title:`)

**Interfaces:**
- Consumes: converter; template components.
- Produces: crash entry `mexico-1994` (order 7).

- [ ] **Step 1: Fetch, convert, validate**

```bash
mkdir -p src/data/mexico
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXMXUS" -o "$SCRATCH/mxn.csv"
node scripts/csv-to-series.mjs "$SCRATCH/mxn.csv" --col 1 --monthly --from 1993-11-01 --to 1996-12-31 > src/data/mexico/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/mexico/series.json', 'utf8'));
if (s.length < 30) throw new Error('too few points: ' + s.length);
if (s[0].value < 3.0 || s[0].value > 3.6) throw new Error('1993 rate implausible: ' + s[0].value);
const v0 = s.find((p) => p.date.startsWith('1994-12')).value;
const max95 = Math.max(...s.filter((p) => p.date <= '1995-12-31').map((p) => p.value));
if (max95 < 7 || max95 > 9) throw new Error('1995 overshoot implausible: ' + max95);
const loss = Math.round((1 - v0 / max95) * 100);
if (loss < 45 || loss > 65) throw new Error('peso loss implausible: ' + loss + '%');
console.log('OK', s.length, 'points; peso loss Dec 94 → 1995 max: −' + loss + '%');
"
```
**Record the printed `−NN%` — it becomes `stat.value` and the figure in step 4’s prose.**
(Note: this series is pesos per dollar — the line RISES in the crisis. The chart title says so.)

- [ ] **Step 2: Write `src/data/mexico/sources.md`**

```markdown
# Data source — The Mexican Peso Crisis 1994–95

- Series: Mexican new pesos per US dollar, monthly (last daily fix per
  month), 1993-11 to 1996-12.
- Source: Federal Reserve H.10 via FRED, series DEXMXUS,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXMXUS.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: an exchange rate, not an asset price — the line rising means the
  peso weakening; the chart title states this. FRED’s series begins
  1993-11, so the pre-1993 reform boom is narrated in text only. The peso
  depreciation quoted on the page is computed from this exact series
  (December 1994 fix vs. the weakest 1995 monthly fix).
```

- [ ] **Step 3: Write `src/components/diagrams/DiagramMexico.astro`**

```astro
---
// The tesobono rollover machine and the reserves it quietly consumed.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 320" role="img" aria-label="How dollar-indexed tesobonos drained Mexico's reserves">
    <defs>
      <marker id="arrX" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Foreign portfolio money</text><text x="110" y="84" text-anchor="middle">chasing NAFTA Mexico</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Tesobonos</text><text x="360" y="84" text-anchor="middle">dollar-indexed T-bills</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">The peso band</text><text x="610" y="84" text-anchor="middle">defended by Banxico</text></g>
    <g class="box hot"><rect x="280" y="210" width="160" height="64" /><text x="360" y="236" text-anchor="middle">Reserves drain</text><text x="360" y="254" text-anchor="middle">$29bn → $6bn</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrX)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">rolls in weekly</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrX)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">FX risk shifted to the state</text>
    <path class="flow" d="M610,104 L610,242 L442,242" marker-end="url(#arrX)" />
    <text class="flow-label" x="585" y="185" text-anchor="middle">defense sells dollars</text>
    <path class="flow" d="M280,242 L110,242 L110,106" marker-end="url(#arrX)" />
    <text class="flow-label" x="140" y="230" text-anchor="middle">rollover needs fresh inflows every week</text>
  </svg>
  <figcaption>To keep nervous money from leaving in 1994, Mexico swapped peso debt for dollar-indexed tesobonos — moving the currency risk onto a government whose dollar reserves were quietly vanishing. A sudden stop did the rest.</figcaption>
</figure>
```

- [ ] **Step 4: Write `src/content/crashes/mexico-1994.mdx`**
(Replace `−NN%` with Step 1’s computed figure, in both frontmatter and step 4.)

```mdx
---
title: 'The Mexican Peso Crisis'
years: '1988–1995'
tagline: 'The first crisis of the twenty-first century, arriving five years early'
order: 7
dataDir: 'mexico'
stat: { value: '−NN%', label: 'peso vs the dollar, December 1994 to the 1995 trough' }
phases:
  - { name: displacement, from: '1993-11-01', to: '1994-02-28', step: 0 }
  - { name: boom, from: '1994-03-01', to: '1994-08-31', step: 1 }
  - { name: euphoria, from: '1994-09-01', to: '1994-12-19', step: 2 }
  - { name: distress, from: '1994-12-20', to: '1994-12-21', step: 3 }
  - { name: panic, from: '1994-12-22', to: '1995-11-30', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramMexico from '../../components/diagrams/DiagramMexico.astro';
import series from '../../data/mexico/series.json';

## The Setup

By the early 1990s Mexico was the emerging-market poster child: state
firms privatized, inflation tamed, banks newly sold to the private sector,
and NAFTA — in force January 1, 1994 — promising first-world membership.
Foreign portfolio money poured in at $25–30 billion a year, and the peso’s
crawling band against the dollar made holding Mexican paper feel almost
riskless.

The book’s displacement checklist is all here: real reform, a genuine
story, and an exchange-rate promise that converts a good story into a
one-way bet. The current account deficit swelled past 7% of GDP —
“financed,” as officials said, by the inflows themselves.

<DiagramMexico />

1994 supplied the shocks: an uprising in Chiapas on NAFTA’s first day, the
assassination of the ruling party’s candidate in March, US interest rates
rising all year. Rather than devalue in an election year, Mexico kept the
band and swapped its peso debt for dollar-indexed tesobonos — while
reserves slid from $29 billion toward $6 billion, a fact published only
later.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1994-01-01', label: 'NAFTA; Chiapas rises', step: 0 },
        { date: '1994-03-23', label: 'Colosio assassinated', step: 1 },
        { date: '1994-12-20', label: 'A 15% devaluation, botched', step: 3 },
        { date: '1994-12-22', label: 'The peso floats', step: 4 },
        { date: '1995-02-21', label: '$50bn US–IMF package', step: 4 },
      ]}
      title="Mexican pesos per US dollar, monthly, 1993–1996 — a rising line means a weaker peso"
      source="Federal Reserve H.10 via FRED (DEXMXUS)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1988–94</h3>
      <p>
        Reform is real and the story is true — which is exactly the
        problem. True stories attract the most credit, and by NAFTA’s first
        day Mexico depends on fresh foreign money arriving every week.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom on borrowed nerve, spring–summer 1994</h3>
      <p>
        After Colosio’s assassination, the smart response would have been
        repricing. Instead the tesobono swap bribes investors to stay by
        moving the currency risk onto the state. The chart stays flat; the
        balance sheet underneath does not.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>False calm, autumn 1994</h3>
      <p>
        The election passes, spreads narrow, and $29bn of tesobonos will
        mature in 1995 against reserves nobody outside Banxico can see.
        The euphoria phase here isn’t rising prices — it’s the confidence
        that nothing needs to change.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, December 20–21, 1994</h3>
      <p>
        The new government widens the band 15% — the worst of both worlds.
        Small enough to invite the next attack, large enough to prove the
        promise was breakable. Reserves vanish in forty-eight hours.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, 1995</h3>
      <p>
        Floated, the peso overshoots past 7 to the dollar — −NN% from
        December — inflation surges past 50%, and the freshly privatized
        banks collapse under dollarized debts. A $50bn US–IMF package, the
        largest rescue ever assembled to that date, stops the tesobono
        default; the “Tequila effect” still rattles Buenos Aires and
        São Paulo.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="$50bn" label="the US–IMF package, February 1995" />
  <StatCallout value="−6.2%" label="Mexican GDP, 1995" />
  <StatCallout value="$29bn" label="tesobonos due in 1995 — against $6bn reserves" />
</div>

Mexico recovered fast — exports, not austerity, did it — and Washington
was repaid early. But the template was set for the decade: pegged
currency, capital inflows, hidden reserve drain, sudden stop, mega-rescue.
Kindleberger’s lender of last resort had gone international, and the
moral-hazard debate that dominates the book’s later chapters starts,
in practice, here.
```

- [ ] **Step 5: timeline.ts hookup** — entry `title: "The Mexican Peso Crisis"`: insert `slug: "mexico-1994", dataDir: "mexico",` after `title:`.

- [ ] **Step 6: Verify** — trio plus:

```bash
grep -c 'href="/crashes/mexico-1994/"' dist/index.html && grep -c "mexico-1994" dist/crashes/nordics-1990s/index.html
```

- [ ] **Step 7: Commit**

```bash
git add src/data/mexico/ src/components/diagrams/DiagramMexico.astro src/content/crashes/mexico-1994.mdx src/data/timeline.ts
git commit -m "feat: Mexican peso crisis flagship page with FRED H.10 data"
```

---

### Task 9: Asia 1997 — data + page

**Files:**
- Create: `src/data/asia/series.json`, `src/data/asia/sources.md`, `src/components/diagrams/DiagramAsia.astro`, `src/content/crashes/asia-1997.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Asian Financial Crisis"`: insert `slug: "asia-1997", dataDir: "asia",` after `title:`)

**Interfaces:**
- Consumes: converter; template components.
- Produces: crash entry `asia-1997` (order 8).

- [ ] **Step 1: Fetch, convert, validate**

```bash
mkdir -p src/data/asia
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXTHUS" -o "$SCRATCH/thb.csv"
node scripts/csv-to-series.mjs "$SCRATCH/thb.csv" --col 1 --monthly --from 1994-01-01 --to 1999-12-31 > src/data/asia/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/asia/series.json', 'utf8'));
if (s.length < 65) throw new Error('too few points: ' + s.length);
if (s[0].value < 24 || s[0].value > 26.5) throw new Error('pegged rate implausible: ' + s[0].value);
const v0 = s.find((p) => p.date.startsWith('1997-06')).value;
const max = Math.max(...s.map((p) => p.value));
if (max < 45 || max > 56) throw new Error('1998 trough implausible: ' + max);
const loss = Math.round((1 - v0 / max) * 100);
if (loss < 40 || loss > 60) throw new Error('baht loss implausible: ' + loss + '%');
console.log('OK', s.length, 'points; baht loss Jun 97 → weakest month: −' + loss + '%');
"
```
**Record the printed `−NN%` — it becomes `stat.value` and the figure in step 4’s prose.**

- [ ] **Step 2: Write `src/data/asia/sources.md`**

```markdown
# Data source — The Asian Financial Crisis 1997–98

- Series: Thai baht per US dollar, monthly (last daily fix per month),
  1994-01 to 1999-12.
- Source: Federal Reserve H.10 via FRED, series DEXTHUS,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=DEXTHUS.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: an exchange rate — the line rising means the baht weakening; the
  chart title states this. The baht stands in for the regional crisis
  (rupiah and won fell further). The depreciation quoted on the page is
  computed from this exact series (June 1997 fix vs. weakest monthly fix).
```

- [ ] **Step 3: Write `src/components/diagrams/DiagramAsia.astro`**

```astro
---
// Offshore dollar borrowing behind a peg: the double mismatch.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How pegged currencies and offshore dollar loans built the Asian bubble">
    <defs>
      <marker id="arrA" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Offshore dollars</text><text x="110" y="84" text-anchor="middle">via the Bangkok IBF</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Banks &amp; finance</text><text x="360" y="84" text-anchor="middle">companies</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Property towers,</text><text x="610" y="84" text-anchor="middle">chaebol capacity</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Collateral values</text><text x="360" y="244" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrA)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">peg = “free” FX risk</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrA)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">short-term dollars, long projects</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrA)" />
    <text class="flow-label" x="580" y="180" text-anchor="middle">prices ↑</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrA)" />
    <text class="flow-label" x="145" y="220" text-anchor="middle">looks safe → borrow more dollars</text>
  </svg>
  <figcaption>The double mismatch: short-term dollar debt funding long-term local assets, insured only by a peg. When the peg broke, every borrower’s debt doubled in the currency they earned.</figcaption>
</figure>
```

- [ ] **Step 4: Write `src/content/crashes/asia-1997.mdx`**
(Replace `−NN%` with Step 1’s computed figure, frontmatter and step 4.)

```mdx
---
title: 'The Asian Financial Crisis'
years: '1993–1998'
tagline: 'Miracle economies discover what a pegged currency really costs'
order: 8
dataDir: 'asia'
stat: { value: '−NN%', label: 'Thai baht vs the dollar, June 1997 to the 1998 trough' }
phases:
  - { name: displacement, from: '1994-01-01', to: '1995-12-31', step: 0 }
  - { name: boom, from: '1996-01-01', to: '1996-12-31', step: 1 }
  - { name: euphoria, from: '1997-01-01', to: '1997-07-01', step: 2 }
  - { name: distress, from: '1997-07-02', to: '1997-10-31', step: 3 }
  - { name: panic, from: '1997-11-01', to: '1998-01-31', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramAsia from '../../components/diagrams/DiagramAsia.astro';
import series from '../../data/asia/series.json';

## The Setup

The World Bank called it the East Asian Miracle, and the growth was real:
Thailand, Malaysia, Indonesia, and Korea had industrialized faster than
any economies in history. The displacement of the 1990s was financial
opening — Thailand’s offshore banking window, the Bangkok International
Banking Facility, was built to import dollars, and it worked spectacularly.

Dollar loans came in short-term and cheap; pegged exchange rates made
hedging look like a waste of money. The borrowed dollars went long — into
Bangkok office towers, Jakarta conglomerates, Korean chaebol capacity —
creating the double mismatch of currency and maturity that the book marks
as the signature of every emerging-market bust since 1825.

<DiagramAsia />

By 1996 exports had stalled, the towers were empty, and the finance
companies that funded them were quietly insolvent. The money kept coming
anyway — the peg guaranteed it, everyone said.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1997-02-05', label: 'Somprasong misses a payment', step: 2 },
        { date: '1997-06-27', label: 'Finance companies suspended', step: 2 },
        { date: '1997-07-02', label: 'The baht floats', step: 3 },
        { date: '1997-11-21', label: 'Korea goes to the IMF', step: 4 },
        { date: '1998-01-31', label: 'The baht’s weakest month', step: 4 },
      ]}
      title="Thai baht per US dollar, monthly, 1994–1999 — a rising line means a weaker baht"
      source="Federal Reserve H.10 via FRED (DEXTHUS)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1993–95</h3>
      <p>
        Financial opening turns a trade miracle into a capital-inflow
        machine. The baht sits welded at 25 to the dollar, which is
        precisely what makes the borrowing feel safe.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom past the fundamentals, 1996</h3>
      <p>
        Export growth stops; construction doesn’t. Finance companies roll
        short dollar funding into empty towers, and the current account
        deficit hits 8% of GDP — Mexican territory, two years after Mexico.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>The doomed defense, first half of 1997</h3>
      <p>
        Defaults begin — Somprasong in February, Finance One by May — and
        speculators test the peg. The central bank fights back with $30bn
        of forward sales it doesn’t really have, doubling the bet at the
        top of the cycle. The chart stays flat to the last day.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress becomes contagion, July–October 1997</h3>
      <p>
        Floated on July 2, the baht drops by a fifth in a day — and every
        dollar debtor in Asia is suddenly suspect. The Philippines,
        Malaysia, and Indonesia follow within weeks; the rupiah goes into
        free fall.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, November 1997 – January 1998</h3>
      <p>
        Korea — the world’s eleventh-largest economy — runs out of reserves
        rolling its banks’ short-term debt and signs with the IMF in
        December. The baht bottoms −NN% from June; Indonesia’s GDP will
        shrink by an eighth, and Suharto’s thirty-year regime falls with
        the rupiah.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="$118bn" label="IMF-led packages: Thailand, Indonesia, Korea" />
  <StatCallout value="−13%" label="Indonesian GDP, 1998" />
  <StatCallout value="2×" label="what a peg break does to a dollar debt" />
</div>

The rescues came with austerity that deepened the slump, and Asia drew a
generational conclusion: never again depend on the IMF. The region spent
the next decade hoarding the reserves that would cushion 2008. In the
book’s framework, 1997 is the definitive twin crisis — banking and
currency collapsing together — and the proof that the lender of last
resort’s conditions matter as much as its money.
```

- [ ] **Step 5: timeline.ts hookup** — entry `title: "The Asian Financial Crisis"`: insert `slug: "asia-1997", dataDir: "asia",` after `title:`.

- [ ] **Step 6: Verify** — trio plus:

```bash
grep -c 'href="/crashes/asia-1997/"' dist/index.html && grep -c "asia-1997" dist/crashes/mexico-1994/index.html
```

- [ ] **Step 7: Commit**

```bash
git add src/data/asia/ src/components/diagrams/DiagramAsia.astro src/content/crashes/asia-1997.mdx src/data/timeline.ts
git commit -m "feat: Asian financial crisis flagship page with FRED H.10 data"
```

---

### Task 10: Dot-Com — data + page

**Files:**
- Create: `src/data/dot-com/series.json`, `src/data/dot-com/sources.md`, `src/components/diagrams/DiagramDotCom.astro`, `src/content/crashes/dot-com-2000.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Dot-Com Bubble"`: insert `slug: "dot-com-2000", dataDir: "dot-com",` after `title:`)

**Interfaces:**
- Consumes: converter; template components.
- Produces: crash entry `dot-com-2000` (order 9).

- [ ] **Step 1: Fetch, convert, validate**

```bash
mkdir -p src/data/dot-com
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=NASDAQCOM" -o "$SCRATCH/nasdaq.csv"
node scripts/csv-to-series.mjs "$SCRATCH/nasdaq.csv" --col 1 --monthly --from 1994-01-01 --to 2003-12-31 > src/data/dot-com/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/dot-com/series.json', 'utf8'));
if (s.length < 110) throw new Error('too few points: ' + s.length);
const peak = s.reduce((a, b) => (b.value > a.value ? b : a));
if (peak.value < 4500 || peak.value > 5100) throw new Error('peak implausible: ' + peak.value);
if (!peak.date.startsWith('2000-0')) throw new Error('peak not early 2000: ' + peak.date);
const trough = s.filter((p) => p.date > peak.date).reduce((a, b) => (b.value < a.value ? b : a));
if (trough.value < 1100 || trough.value > 1400) throw new Error('trough implausible: ' + trough.value);
console.log('OK', s.length, 'points, peak', Math.round(peak.value), peak.date, 'trough', Math.round(trough.value), trough.date);
"
```

- [ ] **Step 2: Write `src/data/dot-com/sources.md`**

```markdown
# Data source — The Dot-Com Bubble 1995–2002

- Series: NASDAQ Composite index, monthly (last daily close per month),
  1994-01 to 2003-12.
- Source: NASDAQ OMX via FRED, series NASDAQCOM,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=NASDAQCOM.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the famous intraday records (peak 5,132.52 on 2000-03-10; close
  5,048.62; trough 1,114.11 on 2002-10-09) are daily values; monthly
  closes land near them and the text cites the daily record.
```

- [ ] **Step 3: Write `src/components/diagrams/DiagramDotCom.astro`**

```astro
---
// The IPO window: venture money in, paper wealth out, eyeballs as collateral.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label="How the venture-IPO loop financed the dot-com bubble">
    <defs>
      <marker id="arrD" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Venture capital</text><text x="110" y="84" text-anchor="middle">$100bn/yr by 2000</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">The IPO window</text><text x="360" y="84" text-anchor="middle">first-day doublings</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Paper wealth</text><text x="610" y="84" text-anchor="middle">options, day traders</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Eyeball metrics</text><text x="360" y="244" text-anchor="middle">replace earnings</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrD)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">18-month runways</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrD)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">exit at any revenue</text>
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrD)" />
    <text class="flow-label" x="590" y="180" text-anchor="middle">spend it on ads &amp; telecom capacity</text>
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrD)" />
    <text class="flow-label" x="145" y="220" text-anchor="middle">growth “proves” the story → more funds raised</text>
  </svg>
  <figcaption>Losses were rebranded as land-grabs: venture money bought growth metrics, the IPO window converted metrics into paper wealth, and the spending of that wealth — ads, servers, fiber — showed up as the next company’s “growth.”</figcaption>
</figure>
```

- [ ] **Step 4: Write `src/content/crashes/dot-com-2000.mdx`**

```mdx
---
title: 'The Dot-Com Bubble'
years: '1995–2002'
tagline: 'The internet was real; the business models were optional'
order: 9
dataDir: 'dot-com'
stat: { value: '−78%', label: 'NASDAQ Composite, March 2000 to October 2002' }
phases:
  - { name: displacement, from: '1995-01-01', to: '1996-11-30', step: 0 }
  - { name: boom, from: '1996-12-01', to: '1998-12-31', step: 1 }
  - { name: euphoria, from: '1999-01-01', to: '2000-03-10', step: 2 }
  - { name: distress, from: '2000-03-11', to: '2000-12-31', step: 3 }
  - { name: panic, from: '2001-01-01', to: '2002-10-09', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramDotCom from '../../components/diagrams/DiagramDotCom.astro';
import series from '../../data/dot-com/series.json';

## The Setup

The displacement was the browser. When Netscape went public in August 1995
— eighteen months old, profitless, and up 108% by lunch — it demonstrated
two things at once: the internet would change everything, and you could be
paid today for a change that would take a decade. Both were true. That is
what made the next five years so expensive.

The financing machine was equity, not bank debt — venture funds, an IPO
window that never seemed to close, and a public happy to day-trade the
future on new online brokerage accounts.

<DiagramDotCom />

By 1999 the metrics had detached from money entirely: eyeballs, click-
throughs, “mindshare.” Companies IPO’d on a promise to lose money faster
than their rivals, and the losses — spent on Super Bowl ads and leased
fiber — became someone else’s revenue growth.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '1995-08-09', label: 'Netscape IPO', step: 0 },
        { date: '1996-12-05', label: '“Irrational exuberance”', step: 1 },
        { date: '2000-03-10', label: 'Peak: 5,048', step: 2 },
        { date: '2000-04-14', label: 'The window slams', step: 3 },
        { date: '2002-07-21', label: 'WorldCom files', step: 4 },
        { date: '2002-10-09', label: 'Trough: 1,114', step: 4 },
      ]}
      title="NASDAQ Composite, monthly close, 1994–2003 (log scale)"
      source="NASDAQ via FRED (NASDAQCOM)"
      log={true}
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 1995–96</h3>
      <p>
        Netscape, Yahoo, Amazon: the pioneers are genuine, the technology
        is genuine, and the early prices are merely optimistic. Greenspan
        wonders aloud about “irrational exuberance” in December 1996 —
        three years and 3,500 NASDAQ points early.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 1997–98</h3>
      <p>
        Every setback is bought: the Asian crisis, then LTCM in 1998 — and
        the Fed’s three rescue cuts after LTCM pour fuel straight into the
        one market that didn’t need help.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 1999 – March 2000</h3>
      <p>
        The NASDAQ rises 86% in 1999 alone. Pets.com, eToys, Webvan;
        analysts price “price-to-eyeballs”; Y2K liquidity gives one last
        shove. On March 10, 2000 the index closes at 5,048 — five times
        its level four years earlier.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, spring–autumn 2000</h3>
      <p>
        No single Black Thursday — the IPO window just closes. Barron’s
        counts the burn rates; companies six months from empty find no
        buyer of last resort. The dot-coms die quietly, alphabetically.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, 2001–02</h3>
      <p>
        The bust climbs the food chain: telecoms that borrowed real money
        for dark fiber, then the frauds the tide exposes — Enron in 2001,
        WorldCom in 2002, the largest bankruptcy in US history. The index
        bottoms at 1,114, −78% from the top.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="−78%" label="NASDAQ, peak to trough" />
  <StatCallout value="~$5tn" label="US market value erased, 2000–02" />
  <StatCallout value="0" label="major banks failed" />
</div>

Five trillion dollars vanished and the banking system barely noticed — the
book’s cleanest demonstration that what turns a crash into a catastrophe
is not the size of the losses but who was leveraged against them. An
equity bubble bursts on its investors; a credit bubble bursts on everyone.
The Fed’s easy money after this crash flowed into housing, where the
distinction would be demonstrated the expensive way.
```

- [ ] **Step 5: timeline.ts hookup** — entry `title: "The Dot-Com Bubble"`: insert `slug: "dot-com-2000", dataDir: "dot-com",` after `title:`.

- [ ] **Step 6: Verify** — trio plus:

```bash
grep -c 'href="/crashes/dot-com-2000/"' dist/index.html && grep -c "dot-com-2000" dist/crashes/asia-1997/index.html
```

- [ ] **Step 7: Commit**

```bash
git add src/data/dot-com/ src/components/diagrams/DiagramDotCom.astro src/content/crashes/dot-com-2000.mdx src/data/timeline.ts
git commit -m "feat: dot-com bubble flagship page with FRED NASDAQ data"
```

---

### Task 11: GFC — data + page

**Files:**
- Create: `src/data/gfc/series.json`, `src/data/gfc/sources.md`, `src/components/diagrams/DiagramGfc.astro`, `src/content/crashes/gfc-2008.mdx`
- Modify: `src/data/timeline.ts` (entry `title: "The Global Financial Crisis"`: insert `slug: "gfc-2008", dataDir: "gfc",` after `title:`)

**Interfaces:**
- Consumes: converter; template components.
- Produces: crash entry `gfc-2008` (order 10) — completes the chain into Crypto (11).

- [ ] **Step 1: Fetch, convert, validate**

```bash
mkdir -p src/data/gfc
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=CSUSHPINSA" -o "$SCRATCH/cs.csv"
node scripts/csv-to-series.mjs "$SCRATCH/cs.csv" --col 1 --monthly --from 1998-01-01 --to 2012-12-31 > src/data/gfc/series.json
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/gfc/series.json', 'utf8'));
if (s.length < 170) throw new Error('too few points: ' + s.length);
const peak = s.reduce((a, b) => (b.value > a.value ? b : a));
if (!peak.date.startsWith('2006-0') && !peak.date.startsWith('2006-1')) throw new Error('peak not 2006: ' + peak.date);
const trough = s.filter((p) => p.date > peak.date).reduce((a, b) => (b.value < a.value ? b : a));
const drop = Math.round((1 - trough.value / peak.value) * 100);
if (drop < 22 || drop > 32) throw new Error('drawdown implausible: ' + drop + '%');
console.log('OK', s.length, 'points; peak', peak.date, '→ trough', trough.date, '−' + drop + '%');
"
```
(The index is not seasonally adjusted, so the exact peak month may print as mid-2006 and the trough in winter 2011–12 — both fine; the page quotes −27% ±1 as printed.)

- [ ] **Step 2: Write `src/data/gfc/sources.md`**

```markdown
# Data source — The Global Financial Crisis 2002–09

- Series: S&P CoreLogic Case-Shiller US National Home Price Index (NSA),
  monthly, 1998-01 to 2012-12.
- Source: S&P Dow Jones Indices via FRED, series CSUSHPINSA,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=CSUSHPINSA.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: the chart shows the bubble’s underlying asset — houses — rather
  than equities; the S&P 500’s −57% (Oct 2007 – Mar 2009) is cited in
  text from the daily record. Case-Shiller publishes with a two-month lag;
  dates are index months.
```

- [ ] **Step 3: Write `src/components/diagrams/DiagramGfc.astro`**

```astro
---
// The securitization machine, funded overnight in the shadow banking system.
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 320" role="img" aria-label="How securitization and overnight funding inflated the housing bubble">
    <defs>
      <marker id="arrG" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">Mortgage originators</text><text x="110" y="84" text-anchor="middle">paid per loan, not per repayment</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">Wall Street</text><text x="360" y="84" text-anchor="middle">MBS → CDO → AAA</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">Global investors &amp; SIVs</text><text x="610" y="84" text-anchor="middle">funded overnight (repo, ABCP)</text></g>
    <g class="box hot"><rect x="280" y="210" width="160" height="64" /><text x="360" y="236" text-anchor="middle">House prices</text><text x="360" y="254" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrG)" />
    <text class="flow-label" x="239" y="60" text-anchor="middle">loans sold on</text>
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrG)" />
    <text class="flow-label" x="479" y="60" text-anchor="middle">ratings alchemy</text>
    <path class="flow" d="M610,104 L610,242 L442,242" marker-end="url(#arrG)" />
    <text class="flow-label" x="590" y="185" text-anchor="middle">demand for yield → demand for loans</text>
    <path class="flow" d="M280,242 L110,242 L110,106" marker-end="url(#arrG)" />
    <text class="flow-label" x="140" y="230" text-anchor="middle">standards fall to keep the machine fed</text>
  </svg>
  <figcaption>Originate-to-distribute severed lending from repayment: the machine needed mortgages, any mortgages, and overnight-funded shadow banks held the AAA output. Doubt the collateral, and the funding runs — a 1907 bank run wearing a repo haircut.</figcaption>
</figure>
```

- [ ] **Step 4: Write `src/content/crashes/gfc-2008.mdx`**
(Use the exact `−NN%` drawdown printed by Step 1 — expected −27% — in stat.value and step 4.)

```mdx
---
title: 'The Global Financial Crisis'
years: '2002–2009'
tagline: 'The housing bubble that took the world’s banking system with it'
order: 10
dataDir: 'gfc'
stat: { value: '−27%', label: 'US home prices, 2006 peak to 2012 trough (stocks: −57%)' }
phases:
  - { name: displacement, from: '2001-01-01', to: '2003-06-30', step: 0 }
  - { name: boom, from: '2003-07-01', to: '2005-06-30', step: 1 }
  - { name: euphoria, from: '2005-07-01', to: '2006-07-31', step: 2 }
  - { name: distress, from: '2006-08-01', to: '2008-09-14', step: 3 }
  - { name: panic, from: '2008-09-15', to: '2009-06-30', step: 4 }
---
import Chart from '../../components/Chart.astro';
import StatCallout from '../../components/StatCallout.astro';
import DiagramGfc from '../../components/diagrams/DiagramGfc.astro';
import series from '../../data/gfc/series.json';

## The Setup

The displacement came out of the last crash: with the dot-com bust and
9/11 behind it, the Fed held rates at 1% into 2004 while a glut of global
savings — Asia’s post-1997 reserves prominent among them — hunted for
anything safe that yielded more than Treasuries. American housing debt,
laundered to AAA, became the world’s favorite answer.

The machinery was securitization. Originators sold loans the day they
were signed; Wall Street pooled them into bonds, re-pooled the leftovers
into CDOs, and the rating agencies — paid by the issuers — stamped the
top slices AAA. Shadow banks bought the paper with money borrowed
overnight.

<DiagramGfc />

When house prices themselves became the only thing keeping the loans
current — refinance or default — the machine responded by lowering
standards to keep fed: no income, no job, no problem.

<div class="scrolly">
  <div class="scrolly-figure">
    <Chart
      series={series}
      phases={frontmatter.phases}
      events={[
        { date: '2003-06-25', label: 'Fed funds at 1%', step: 0 },
        { date: '2006-07-31', label: 'House prices peak', step: 2 },
        { date: '2007-08-09', label: 'BNP freezes three funds', step: 3 },
        { date: '2008-09-15', label: 'Lehman files', step: 4 },
        { date: '2012-02-29', label: 'Bottom: −27%', step: 4 },
      ]}
      title="S&P CoreLogic Case-Shiller US national home price index, monthly, 1998–2012"
      source="S&P DJI via FRED (CSUSHPINSA)"
    />
  </div>
  <div class="scrolly-steps">
    <div class="step" data-step="0">
      <h3>Displacement, 2001–03</h3>
      <p>
        Emergency rates for an emergency that fades, plus a wall of foreign
        savings: the raw material of every credit bubble, delivered to the
        one asset Americans believed could never fall nationwide.
      </p>
    </div>
    <div class="step" data-step="1">
      <h3>Boom, 2003–05</h3>
      <p>
        Subprime origination triples. Since the originator sells the loan
        by Friday, the only underwriting question that matters is whether
        Wall Street will buy it — and Wall Street buys everything.
      </p>
    </div>
    <div class="step" data-step="2">
      <h3>Euphoria, 2005–06</h3>
      <p>
        Interest-only, negative-amortization, piggyback seconds; a fifth of
        buyers in the hot states are flippers. Prices peak in mid-2006 with
        the machine still running at full speed — the loans made at the top
        are the worst ever written.
      </p>
    </div>
    <div class="step" data-step="3">
      <h3>Distress, 2006–08</h3>
      <p>
        The two-year distress phase is the shadow bank run in slow motion:
        subprime lenders die through 2007, BNP’s August freeze reveals that
        nobody can price the AAA paper, Bear Stearns is sold for the price
        of its building in March 2008. Everyone knows; nobody moves first.
      </p>
    </div>
    <div class="step" data-step="4">
      <h3>Panic, autumn 2008</h3>
      <p>
        Lehman files on September 15 and the run goes general: money funds
        break the buck, commercial paper freezes, AIG is nationalized over
        a weekend. The panic ends only when the state stands under the
        whole system — guarantees, TARP, swap lines, QE. Houses grind down
        to −27% by 2012; the S&P has already given up 57%.
      </p>
    </div>
  </div>
</div>

## The Reckoning

<div class="stats">
  <StatCallout value="−57%" label="S&P 500, October 2007 to March 2009" />
  <StatCallout value="$700bn" label="TARP — plus trillions in guarantees" />
  <StatCallout value="8.7M" label="US jobs lost" />
</div>

2008 is the book’s vindication chapter. A credit bubble on the most
leveraged asset in the economy produced exactly what Kindleberger’s model
predicts — and the response, lending freely against the panic, is what he
spent his career arguing for. The Fed’s swap lines quietly made it the
lender of last resort to the entire world, the role the book’s final
chapters say someone must fill and nobody wants to name. A decade of
moral-hazard argument later, the crypto mania was already underway.
```

- [ ] **Step 5: timeline.ts hookup** — entry `title: "The Global Financial Crisis"`: insert `slug: "gfc-2008", dataDir: "gfc",` after `title:`.

- [ ] **Step 6: Verify** — trio plus the completed chain:

```bash
grep -c 'href="/crashes/gfc-2008/"' dist/index.html \
  && grep -c "gfc-2008" dist/crashes/dot-com-2000/index.html \
  && grep -c "crypto-2022" dist/crashes/gfc-2008/index.html
```

- [ ] **Step 7: Commit**

```bash
git add src/data/gfc/ src/components/diagrams/DiagramGfc.astro src/content/crashes/gfc-2008.mdx src/data/timeline.ts
git commit -m "feat: global financial crisis flagship page with Case-Shiller data"
```

---

### Task 12: Whole-site verification

**Files:**
- None created; verification only (fix anything it catches in place).

- [ ] **Step 1: Full chain check**

```bash
npm test && npm run build && node scripts/check-links.mjs
node -e "
const { readFileSync } = require('node:fs');
const chain = [
  ['tulip-mania', 'mississippi-1720'], ['mississippi-1720', 'south-sea-1720'],
  ['south-sea-1720', '1929-wall-street'], ['1929-wall-street', 'japan-1990'],
  ['japan-1990', 'nordics-1990s'], ['nordics-1990s', 'mexico-1994'],
  ['mexico-1994', 'asia-1997'], ['asia-1997', 'dot-com-2000'],
  ['dot-com-2000', 'gfc-2008'], ['gfc-2008', 'crypto-2022'],
];
for (const [from, to] of chain) {
  const html = readFileSync('dist/crashes/' + from + '/index.html', 'utf8');
  if (!html.includes('/crashes/' + to + '/')) throw new Error(from + ' does not chain to ' + to);
}
const hub = readFileSync('dist/index.html', 'utf8');
const live = (hub.match(/Read the deep dive/g) || []).length;
if (live !== 11) throw new Error('hub shows ' + live + ' live deep dives, expected 11');
console.log('chain complete: 11 crashes, 10 links, hub shows 11 live pages');
"
```

- [ ] **Step 2: Typography sweep**

```bash
grep -rn "n't\|'s \|s' " src/content/crashes/*.mdx | grep -v "’" | grep -v "import\|label=" || echo "typography clean"
```
Expected: `typography clean` (any hits are straight apostrophes in prose — fix them).

- [ ] **Step 3: Reconstruction labeling check**

```bash
for p in tulip-mania mississippi-1720 south-sea-1720; do grep -c "Reconstruction" "dist/crashes/$p/index.html"; done
```
Expected: ≥ 1 each.

- [ ] **Step 4: Commit (only if fixes were needed), then user review gate**

Report completion to the controller. The user reviews all nine new pages in the browser before Phase 4 (tier-2 episodes) is planned.

---

## Self-review notes

- Spec coverage: spec §7 phase 3 (“remaining nine flagships, in batches”) → Tasks 3–11; data rules §6 → Tasks 1–2 and each fetch task’s validation + sources.md; §4 visual system reused, no new CSS.
- Orders/chain: 1,2,3,(4),5,6,7,8,9,10,(11) — verified by Task 12’s chain check.
- Marker ids unique: arrT/arrM/arrS/arrJ/arrN/arrX/arrA/arrD/arrG vs existing arr/arrc.
- The two computed-stat pages (Nordics, Mexico, Asia uses computed figure too) each define the exact computation and plausibility band — procedures, not placeholders.
