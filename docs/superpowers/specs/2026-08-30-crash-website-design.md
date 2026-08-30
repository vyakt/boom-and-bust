# Manias, Panics & Crashes — Visual History Website: Design Spec

**Date:** 2026-08-30
**Status:** Approved pending final user review
**Source material:** Kindleberger, Aliber & McCauley, *Manias, Panics, and Crashes: A History of Financial Crises*, 8th ed. (2023)

## 1. Purpose & audience

A public educational website that visually explains the history of financial
crashes as chronicled in *Manias, Panics, and Crashes*. General audience — no
economics background assumed. The site teaches two things:

1. The individual stories: what actually happened in each crash.
2. The book's thesis: every crash is an instance of the same recurring
   pattern (Minsky's cycle: displacement → credit boom → euphoria →
   distress → panic), amplified by credit expansion and spread by contagion.

All prose is paraphrased in our own words. The book is the source of framing
and facts, credited on the About page. No verbatim reproduction of the book's
text beyond short attributed quotes.

## 2. Site map

```
/                     Hub: hero + Minsky-cycle explainer + master timeline (1618–2022)
/crashes/<slug>/      ~11 flagship scrollytelling deep dives (tier 1)
/episodes/<slug>/     ~10 lighter one-screen episode pages (tier 2)
/pattern/             "The Anatomy of a Crash" — the Minsky model in full
/about/               Credits, data sources, method
```

**Tier 1 flagships:** Tulip Mania 1636 · Mississippi Bubble 1720 · South Sea
Bubble 1720 · Wall Street 1929 · Japan's twin bubbles 1985–90 · Nordic
banking crises early 1990s · Mexico 1994 · Asian Financial Crisis 1997 ·
Dot-com 2000 · Global Financial Crisis 2008 · Crypto 2020–22.
(Mexico 1994 may be demoted to tier 2 if the material proves thin; decided
during content writing, not now.)

**Tier 2 episodes:** Amsterdam 1763 · Latin America loans 1825 · Overend
Gurney 1866 · Barings/Argentina 1890 · Panic of 1907 · 1920s German credit
wave · LDC debt crisis 1982 · Black Monday 1987 · US S&L crisis ·
Iceland/Ireland 2008 · China real estate 2021 (the book's epilogue).

**Cross-linking:** every timeline entry links to its page; every page carries
a Minsky "phase strip" linking back to `/pattern/`; each flagship page ends
with a link to the next crash chronologically.

## 3. Page anatomy

### Flagship page (tier 1) — scrollytelling in five acts

1. **Hero** — title, years, one killer stat (e.g. "Nikkei: −80% over 13
   years"), miniature bubble-curve fingerprint. Full parchment treatment.
2. **The Setup (displacement)** — what changed; prose plus a mechanics
   diagram (who lent to whom, where the credit came from).
3. **The Mania** — annotated price chart pinned on screen while scroll steps
   highlight phases and events (GSAP ScrollTrigger + D3).
4. **The Crash** — same chart continues into collapse; panic events annotated.
5. **The Reckoning** — aftermath stats as infographic callouts, policy
   response, phase strip mapping this crash onto the Minsky cycle, link
   forward to the next crash.

### Episode page (tier 2) — one template, no scrollytelling

Title + years · one chart **or** one mechanics diagram · 3 key stats ·
~300 words · Minsky phase tags · prev/next navigation.

## 4. Visual system — "Archival Editorial"

- **Palette:** cream paper `#f4efe6`, aged parchment `#efe4cc`, ink
  `#1a1712`, oxblood accent `#8a2e2e`, forest `#2e4a3d`, brass `#b98c3a`.
- **Typography:** serif display + serif text pairing from Google Fonts
  (candidate: Playfair Display + Source Serif 4; final pick during Phase 1
  with real page content). Italic serif captions; small-caps/letter-spaced
  uppercase eyebrows.
- **Texture (decision: "parchment heroes, calm body"):** full aged-parchment
  treatment — low-frequency SVG `feTurbulence` stain noise plus radial
  edge vignette — on heroes, section dividers, timeline, and stat callouts;
  subtle fine-grain paper texture behind body text and charts. All textures
  generated as inline/data-URI SVG noise (no image assets, no HTTP requests).
- **Chart grammar (every chart):** thin ink strokes in engraving style,
  dashed vertical event lines, dot markers, italic serif captions,
  reconstruction-vs-real data labeling.
- **Minsky phase color language (every chart, phase strip, timeline entry):**
  displacement `#4a7fb5` · boom `#4aa578` · euphoria `#d9a53a` · distress
  `#d97b3a` · panic `#c0392b`.
- **Crash fingerprint:** each crash has a miniature of its own bubble curve
  used as its icon on the timeline, hub, and prev/next links.
- **Mechanics diagrams:** hand-built SVGs in the same ink style.

## 5. Tech stack

- **Astro** static site. Content collections: each crash/episode is an MDX
  file; frontmatter carries years, peak/trough stats, Minsky phase dates,
  chart config. Two layout templates (tier 1, tier 2) render everything.
- **D3** for SVG charts, data loaded from per-crash JSON at build/client time.
- **GSAP ScrollTrigger** for scrollytelling (pinned charts, phase scrubbing).
  Graceful fallback to static annotated charts when `prefers-reduced-motion`
  is set or on small screens.
- **No backend, no runtime API calls.** All data committed to the repo.
- **Deploy target:** GitHub Pages or Netlify (chosen at Phase 5).

## 6. Data pipeline

- `data/<crash>/series.json` per crash plus `sources.md` documenting origin.
- **Modern crashes** — real public series committed as JSON: Dow (1929),
  Nikkei (Japan), NASDAQ (dot-com), S&P + Case-Shiller (2008), Bitcoin
  (crypto), Thai baht / Hang Seng (Asia 1997), etc. Fetched once from public
  sources (Stooq, FRED public CSVs, academic datasets) during development.
- **Early crashes** — published academic reconstructions (e.g. Thompson's
  tulip indices; Frehen/Goetzmann/Rouwenhorst for South Sea/Mississippi),
  digitized as sparse series and labeled "reconstruction" on the chart.
- **Rule:** if no trustworthy series exists for an episode, that page gets a
  mechanics diagram instead of a chart. Never a fabricated curve presented
  as data.

## 7. Build phases

1. **Foundation** — Astro scaffold; design system (typography, palette,
   textures, chart style, phase strip component); hub page with master
   timeline; `/pattern/` page; About page.
2. **Two flagship pages** — Wall Street 1929 (historical data) and Crypto
   2020–22 (modern data) to prove the full template end to end.
   **User review gate before mass production.**
3. **Remaining nine flagships**, in batches.
4. **Tier 2** — episode template + ~10 pages.
5. **Polish & deploy** — responsive and reduced-motion checks, Lighthouse
   pass, deployment.

## 8. Testing & quality

- Astro build passes with zero errors; internal links validated.
- Charts render correctly with JS disabled (server-rendered static SVG or
  noscript fallback image is acceptable for the pinned scrollytelling chart).
- `prefers-reduced-motion` honored; mobile layout checked at 375px.
- Data files spot-checked against sources; every chart cites its source.
- Lighthouse: performance and accessibility ≥ 90 on hub and one flagship.

## 9. Out of scope

- CMS, comments, search, i18n, dark mode (the parchment aesthetic is
  deliberately single-theme).
- Reproducing the book's text; the site is an original visual companion.
