# Crash-History Website — Phase 4 Implementation Plan (Tier-2 Episodes)

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build the eleven tier-2 episode pages so every entry on the hub map is a live page, completing the site's coverage of the book.

**Architecture:** A second content collection (`episodes`) rendered by one lighter route — no scrollytelling, no bespoke diagram per page. Each episode gets a **parameterized credit-loop diagram**: the book's thesis is that every episode is the same machine with different labels, so one `LoopDiagram.astro` takes four node labels plus a caption and draws it. The hub map becomes tier-aware so tier-1 slugs resolve to `/crashes/` and tier-2 slugs to `/episodes/`.

**Tech Stack:** Existing stack (Astro 5, MDX content collections, build-time SVG charts). No new dependencies.

**Spec:** `docs/superpowers/specs/2026-08-30-crash-website-design.md`
(Read also `src/content/crashes/1929-wall-street.mdx` for the house MDX style, and `src/components/diagrams/DiagramGfc.astro` for the diagram idiom being generalized.)

## Global Constraints

- **Deliberate deviation from the spec, already decided:** spec §3 says a tier-2 page carries "one chart **or** one mechanics diagram". Every episode here gets the shared loop diagram; only the Panic of 1907 also gets a chart (Task 7), because it is the one episode with a trustworthy series already proven in this repo. Uniformity is what makes tier 2 read as a lighter tier.
- Data honesty (spec §6): never fabricate a series. Ten of the eleven episodes ship **no chart at all** — that is the spec's own prescribed remedy where no trustworthy series exists. Never invent one to fill the template.
- Every prose word is original paraphrase. Never copy sentences from the book. Facts must be the well-established public record (dates, failures, magnitudes).
- Typography in all prose AND in `.astro` templates: curly apostrophes `’` (U+2019), curly quotes `“ ”`, em dashes `—`, en dashes `–` in year ranges. Astro auto-curls MDX but NOT `.astro` files — type curly directly in components.
- Reuse existing CSS classes (`.parchment`, `.eyebrow`, `.stats`, `.stat-callout`, `.prose`, `.mech-diagram`, `.phase-strip`). Add only the small `.episode-*` block defined in Task 1. Never restyle flagship pages.
- Internal links MUST go through `url()` from `src/lib/url.ts` — the site deploys under base path `/boom-and-bust`, and `scripts/check-links.mjs` fails the build on any bare internal href.
- Marker ids inside SVG must be unique **within a page**; `LoopDiagram.astro` uses `arrLoop` and only one instance renders per page.
- Existing episode-independent facts: the `crashes` collection has 11 entries (orders 1–11); `src/data/timeline.ts` holds all 22 hub entries with `tier: 1 | 2`, and tier-2 entries currently have no `slug`.
- Verification trio after every task: `npm test` · `npm run build` · `node scripts/check-links.mjs`.
- Git commits end with these two trailer lines exactly:
  `Co-Authored-By: Claude Fable 5 <noreply@anthropic.com>`
  `Claude-Session: https://claude.ai/code/session_015RPVqP6G6KgFNSVmuHCqyE`
- Work on branch `build-phase-4`. Do NOT push — pushing `main` triggers the public deploy and the controller owns that.

## File Structure (end state)

```
src/components/LoopDiagram.astro          # parameterized credit-loop SVG
src/content.config.ts                     # + episodes collection schema
src/content/episodes/
  amsterdam-1763.mdx  latin-america-1825.mdx  overend-gurney-1866.mdx
  barings-1890.mdx    panic-1907.mdx          german-credit-1931.mdx
  ldc-debt-1982.mdx   black-monday-1987.mdx   savings-and-loan.mdx
  iceland-ireland-2008.mdx                    china-property-2021.mdx
src/pages/episodes/[slug].astro           # lighter episode route
src/data/1907/series.json + sources.md    # only chart in tier 2 (Task 7)
src/data/timeline.ts                      # slug added to 11 tier-2 entries
src/components/MapTour.astro              # tier-aware hrefs
src/styles/global.css                     # + .episode-* block
```

---

### Task 1: Episode collection, route, loop diagram, and the pilot episode

**Files:**
- Create: `src/components/LoopDiagram.astro`, `src/content/episodes/amsterdam-1763.mdx`, `src/pages/episodes/[slug].astro`
- Modify: `src/content.config.ts`, `src/styles/global.css` (append)

**Interfaces:**
- Consumes: `Base.astro` (`Props { title, description? }`), `PhaseStrip.astro` (no props), `StatCallout.astro` (`Props { value, label }`), `url()` from `src/lib/url.ts`.
- Produces:
  - collection `episodes` with schema `{ title, years, tagline, order: number, place, stats: [{value,label}] (exactly 3), phases: PhaseName[], loop: { source, sourceNote, intermediary, intermediaryNote, asset, assetNote, feedback, caption }, dataDir?: string }` where `PhaseName` is one of `displacement|boom|euphoria|distress|panic`.
  - route `/episodes/<file-id>/` with prev/next derived from `order`.
  - `<LoopDiagram source sourceNote intermediary intermediaryNote asset assetNote feedback caption />`.

- [ ] **Step 1: Add the episodes collection to `src/content.config.ts`**

Replace the whole file with:

```ts
import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const phaseName = z.enum(['displacement', 'boom', 'euphoria', 'distress', 'panic']);

const phase = z.object({
  name: phaseName,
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

const episodes = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/episodes' }),
  schema: z.object({
    title: z.string(),
    years: z.string(),
    tagline: z.string(),
    order: z.number(),
    place: z.string(),
    dataDir: z.string().optional(),
    stats: z.array(z.object({ value: z.string(), label: z.string() })).length(3),
    phases: z.array(phaseName),
    loop: z.object({
      source: z.string(),
      sourceNote: z.string(),
      intermediary: z.string(),
      intermediaryNote: z.string(),
      asset: z.string(),
      assetNote: z.string(),
      feedback: z.string(),
      caption: z.string(),
    }),
  }),
});

export const collections = { crashes, episodes };
```

- [ ] **Step 2: Write `src/components/LoopDiagram.astro`**

```astro
---
interface Props {
  source: string;
  sourceNote: string;
  intermediary: string;
  intermediaryNote: string;
  asset: string;
  assetNote: string;
  feedback: string;
  caption: string;
}
const { source, sourceNote, intermediary, intermediaryNote, asset, assetNote, feedback, caption } = Astro.props;
---
<figure class="mech-diagram">
  <svg viewBox="0 0 720 300" role="img" aria-label={`How credit flowed: ${source} to ${intermediary} to ${asset}`}>
    <defs>
      <marker id="arrLoop" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
        <path d="M0,0 L10,5 L0,10 z" fill="#1a1712" />
      </marker>
    </defs>
    <g class="box"><rect x="20" y="40" width="180" height="64" /><text x="110" y="66" text-anchor="middle">{source}</text><text x="110" y="84" text-anchor="middle" class="note">{sourceNote}</text></g>
    <g class="box"><rect x="280" y="40" width="160" height="64" /><text x="360" y="66" text-anchor="middle">{intermediary}</text><text x="360" y="84" text-anchor="middle" class="note">{intermediaryNote}</text></g>
    <g class="box"><rect x="520" y="40" width="180" height="64" /><text x="610" y="66" text-anchor="middle">{asset}</text><text x="610" y="84" text-anchor="middle" class="note">{assetNote}</text></g>
    <g class="box hot"><rect x="280" y="200" width="160" height="64" /><text x="360" y="226" text-anchor="middle">Collateral values</text><text x="360" y="244" text-anchor="middle">rise</text></g>
    <path class="flow" d="M200,72 L278,72" marker-end="url(#arrLoop)" />
    <path class="flow" d="M440,72 L518,72" marker-end="url(#arrLoop)" />
    <path class="flow" d="M610,104 L610,232 L442,232" marker-end="url(#arrLoop)" />
    <path class="flow" d="M280,232 L110,232 L110,106" marker-end="url(#arrLoop)" />
    <text class="flow-label" x="150" y="220" text-anchor="middle">{feedback}</text>
  </svg>
  <figcaption>{caption}</figcaption>
</figure>
```

- [ ] **Step 3: Write `src/pages/episodes/[slug].astro`**

```astro
---
import { getCollection, render } from 'astro:content';
import LoopDiagram from '../../components/LoopDiagram.astro';
import PhaseStrip from '../../components/PhaseStrip.astro';
import StatCallout from '../../components/StatCallout.astro';
import Base from '../../layouts/Base.astro';
import { url } from '../../lib/url';

export async function getStaticPaths() {
  const episodes = await getCollection('episodes');
  return episodes.map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

const { entry } = Astro.props;
const { Content } = await render(entry);

const all = (await getCollection('episodes')).sort((a, b) => a.data.order - b.data.order);
const idx = all.findIndex((e) => e.id === entry.id);
const prev = idx > 0 ? all[idx - 1] : undefined;
const next = idx < all.length - 1 ? all[idx + 1] : undefined;
const { loop } = entry.data;
---
<Base title={`${entry.data.title} · Boom & Bust`} description={entry.data.tagline}>
  <article class="episode">
    <header class="hero parchment">
      <p class="eyebrow">Episode · {entry.data.years} · {entry.data.place}</p>
      <h1>{entry.data.title}</h1>
      <p class="tagline">{entry.data.tagline}</p>
    </header>

    <div class="prose episode-body">
      <div class="stats">
        {entry.data.stats.map((s) => <StatCallout value={s.value} label={s.label} />)}
      </div>

      <LoopDiagram
        source={loop.source}
        sourceNote={loop.sourceNote}
        intermediary={loop.intermediary}
        intermediaryNote={loop.intermediaryNote}
        asset={loop.asset}
        assetNote={loop.assetNote}
        feedback={loop.feedback}
        caption={loop.caption}
      />

      <Content />

      <p class="episode-phases">
        <span class="label">Phases on show:</span>
        {entry.data.phases.map((p) => <span class={`phase-tag tag-${p}`}>{p}</span>)}
      </p>
    </div>

    <footer class="episode-nav parchment">
      <PhaseStrip />
      <div class="episode-links">
        {prev && <a href={url(`/episodes/${prev.id}/`)}>← {prev.data.title}</a>}
        {next && <a href={url(`/episodes/${next.id}/`)}>{next.data.title} →</a>}
      </div>
    </footer>
  </article>
</Base>
```

- [ ] **Step 4: Append the episode styles to `src/styles/global.css`**

```css
/* ============ Episode pages (tier 2) ============ */
.episode .hero { padding: 4rem 1.25rem 2.5rem; text-align: center; }
.episode .tagline { font-style: italic; color: var(--ink-soft); font-size: 1.1rem; margin: 0.4rem 0 0; }
.episode-body { padding-top: 2rem; }
.episode-body .stats { justify-content: center; }
.mech-diagram .note { font-size: 12px; fill: var(--ink-soft); }
.episode-phases { margin-top: 2rem; display: flex; flex-wrap: wrap; gap: 0.4rem; align-items: center; }
.episode-phases .label { font-size: 0.72rem; letter-spacing: 0.22em; text-transform: uppercase; color: var(--ink-soft); margin-right: 0.3rem; }
.phase-tag {
  font-size: 0.7rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  padding: 0.2rem 0.6rem;
  border-radius: 999px;
  color: #fff;
}
.tag-displacement { background: var(--ph-displacement); }
.tag-boom { background: var(--ph-boom); }
.tag-euphoria { background: var(--ph-euphoria); color: var(--ink); }
.tag-distress { background: var(--ph-distress); color: var(--ink); }
.tag-panic { background: var(--ph-panic); }
.episode-nav {
  margin-top: 3rem;
  padding: 2.5rem 1.25rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 1.25rem;
}
.episode-links { display: flex; flex-wrap: wrap; gap: 1.5rem; font-family: var(--font-display); }
```

- [ ] **Step 5: Write the pilot episode `src/content/episodes/amsterdam-1763.mdx`**

```mdx
---
title: 'The Amsterdam Crisis'
years: '1763'
tagline: 'Peace breaks out, and the first modern banking panic follows'
order: 1
place: 'Amsterdam'
stats:
  - { value: '38', label: 'Amsterdam houses that failed or suspended' }
  - { value: '~10×', label: 'leverage typical in acceptance-loan chains' }
  - { value: '6 weeks', label: 'from first failure to the end of the panic' }
phases: [displacement, boom, distress, panic]
loop:
  source: 'Merchant bankers'
  sourceNote: 'Amsterdam and Hamburg'
  intermediary: 'Acceptance credit'
  intermediaryNote: 'bills endorsed and re-endorsed'
  asset: 'Wartime commodities'
  assetNote: 'grain, sugar, tobacco'
  feedback: 'rising prices justified the next bill'
  caption: 'A bill of exchange endorsed by five houses looked five times as safe. When commodity prices broke, the same endorsements meant one failure was five failures.'
---

The Seven Years’ War had been extremely good for Amsterdam. Neutral Dutch
merchants financed and shipped what the belligerents needed, and the great
merchant-banking houses funded it with acceptance credit — bills of
exchange that each house endorsed in turn, so that a single cargo might
carry the guarantee of five firms at once. Each endorsement made the paper
look safer, and safer paper meant more of it.

Peace, signed in February 1763, was the displacement in reverse. Wartime
demand vanished, commodity prices fell hard, and the collateral behind the
bills was suddenly worth less than the bills themselves. The house of De
Neufville — the most aggressive of the accepting firms, and by then
essentially a machine for turning endorsements into leverage — suspended
payments in July.

Because the endorsements had bound the houses to each other, the failure
did not stay local. It ran along the chains through Amsterdam, then to
Hamburg and Berlin, taking dozens of firms with it in a matter of weeks.
The Bank of Amsterdam, which had never conceived of itself as a rescuer,
eventually lent against commodity collateral and slowed the collapse — an
early, half-formed rehearsal of the lender of last resort the book spends
its second half arguing about.

Two centuries before securitization, 1763 had already produced its
essential features: an instrument that made risk look diversified while
concentrating it, a boom that ended not in a crash of prices but in a
crisis of who owed what to whom, and the discovery that a chain of
guarantees is only as strong as its weakest signatory.
```

- [ ] **Step 6: Verify**

```bash
npm run build \
  && test -f dist/episodes/amsterdam-1763/index.html && echo ROUTE-OK \
  && grep -c "arrLoop" dist/episodes/amsterdam-1763/index.html \
  && grep -c "phase-tag" dist/episodes/amsterdam-1763/index.html \
  && grep -c "stat-callout" dist/episodes/amsterdam-1763/index.html
npm test && node scripts/check-links.mjs
```
Expected: `ROUTE-OK`; arrLoop ≥ 1; phase-tag = 4; stat-callout = 3; tests 9/9; links resolve.
(There is no prev/next yet — one episode exists. That is correct.)

- [ ] **Step 7: Commit**

```bash
git add src/content.config.ts src/components/LoopDiagram.astro src/pages/episodes/ src/content/episodes/ src/styles/global.css
git commit -m "feat: tier-2 episode template with shared credit-loop diagram"
```
(All commits in this plan end with the two trailer lines from Global Constraints.)

---

### Task 2: Tier-aware hub links

**Files:**
- Modify: `src/components/MapTour.astro`, `src/data/timeline.ts`

**Interfaces:**
- Consumes: collections `crashes` and `episodes`.
- Produces: hub map entries whose `slug` resolves to `/crashes/<slug>/` when `tier === 1` and `/episodes/<slug>/` when `tier === 2`, gated on the slug existing in the matching collection.

- [ ] **Step 1: Make `MapTour.astro` tier-aware**

In `src/components/MapTour.astro`, replace the line

```astro
const builtIds = new Set((await getCollection('crashes')).map((e) => e.id));
```

with

```astro
const crashIds = new Set((await getCollection('crashes')).map((e) => e.id));
const episodeIds = new Set((await getCollection('episodes')).map((e) => e.id));
```

and replace the href computation line

```astro
        const href = t.slug && builtIds.has(t.slug) ? url(`/crashes/${t.slug}/`) : undefined;
```

with

```astro
        const built = t.slug ? (t.tier === 1 ? crashIds.has(t.slug) : episodeIds.has(t.slug)) : false;
        const href = t.slug && built
          ? url(t.tier === 1 ? `/crashes/${t.slug}/` : `/episodes/${t.slug}/`)
          : undefined;
```

- [ ] **Step 2: Give the Amsterdam timeline entry its slug**

In `src/data/timeline.ts`, in the entry with `title: "The Amsterdam Crisis"`, insert `slug: "amsterdam-1763",` immediately after the `title:` field. Change nothing else.

- [ ] **Step 3: Verify**

```bash
npm run build \
  && grep -c 'href="/boom-and-bust/episodes/amsterdam-1763/"' dist/index.html \
  && grep -c "Read the deep dive" dist/index.html
node scripts/check-links.mjs && npm test
```
Expected: the episodes link appears ≥ 1; "Read the deep dive" count is 12 (11 crashes + Amsterdam); links resolve; tests 9/9.

- [ ] **Step 4: Commit**

```bash
git add src/components/MapTour.astro src/data/timeline.ts
git commit -m "feat: hub map routes tier-2 entries to episode pages"
```

---

### Task 3: Episodes batch A — 1825, 1866, 1890

**Files:**
- Create: `src/content/episodes/latin-america-1825.mdx`, `src/content/episodes/overend-gurney-1866.mdx`, `src/content/episodes/barings-1890.mdx`
- Modify: `src/data/timeline.ts` (three slug insertions)

**Interfaces:**
- Consumes: the `episodes` schema and `/episodes/[slug].astro` route from Task 1; the tier-aware hub from Task 2.
- Produces: episode entries with orders 2, 3, 4.

- [ ] **Step 1: Write `src/content/episodes/latin-america-1825.mdx`**

```mdx
---
title: 'The Latin America Loan Bust'
years: '1822–1826'
tagline: 'London lends to new republics, including one that does not exist'
order: 2
place: 'London'
stats:
  - { value: '£21m', label: 'lent to Latin American governments, 1822–25' }
  - { value: 'All but one', label: 'of those loans in default by 1829' }
  - { value: '60+', label: 'English country banks that failed in the panic' }
phases: [displacement, boom, euphoria, panic]
loop:
  source: 'London investors'
  sourceNote: 'yield-starved after the war'
  intermediary: 'Loan contractors'
  intermediaryNote: 'paid in fees, not repayment'
  asset: 'Republic bonds & mining shares'
  assetNote: 'sold on prospectus alone'
  feedback: 'rising quotes proved the story true'
  caption: 'The contractors earned their money at issue, not at maturity, so the only thing that had to work was the sale. Six thousand miles of ocean did the rest of the due diligence.'
---

The displacement was genuine and enormous: Spain’s American empire had
broken apart, and a dozen new republics needed money. London had it.
Government bonds paid little after Waterloo, and investors who had spent a
decade in safe consols went looking for yield.

The mechanism was the loan contractor, who bought a republic’s issue
wholesale and sold it on to the public — earning a fee at the moment of
sale, whatever happened afterwards. Nobody in the chain was paid to ask
whether Peru could service its debt, and the distance made checking
impractical anyway. Mining companies followed the bonds, floated on the
promise of Andean silver that mostly stayed in the ground.

The mania’s most famous product was Poyais, a country that did not exist.
Gregor MacGregor, styling himself its Cazique, sold both its bonds and
passage to settlers, several hundred of whom sailed to a stretch of empty
Honduran coast; most of those who landed died there. That a fictional
nation could raise money in London says everything about how little the
paper’s buyers were checking.

The reckoning came in 1825. The Bank of England, belatedly alarmed at its
own reserve, tightened — and the country banks that had funded the
speculation began to fail, more than sixty of them in weeks. What makes
the episode matter to the book is the response: the Bank eventually lent
“by every possible means, and in modes we never had adopted before,” as
one director put it afterwards. It was the crudest possible version of
Bagehot’s rule, arrived at forty years before Bagehot wrote it down.
```

- [ ] **Step 2: Write `src/content/episodes/overend-gurney-1866.mdx`**

```mdx
---
title: 'Overend, Gurney & Co.'
years: '1857–1866'
tagline: 'The Corner House falls on Black Friday, and Bagehot writes the rule'
order: 3
place: 'London'
stats:
  - { value: '£11m', label: 'liabilities at failure — the largest yet seen' }
  - { value: '10%', label: 'Bank Rate, held for three months afterwards' }
  - { value: '200+', label: 'firms that failed in the following weeks' }
phases: [boom, distress, panic]
loop:
  source: 'Deposits at call'
  sourceNote: 'withdrawable on demand'
  intermediary: 'Overend, Gurney'
  intermediaryNote: 'London’s biggest discount house'
  asset: 'Long, illiquid ventures'
  assetNote: 'railways, ships, plantations'
  feedback: 'the name alone attracted more deposits'
  caption: 'Money borrowed for a day, lent for a decade. The mismatch was invisible while the reputation held, and fatal the moment it did not.'
---

Overend, Gurney had been the most respected discount house in London — the
Corner House, banker’s banker, second only to the Bank of England in the
City’s estimation. That reputation was the problem. It let the firm fund
itself with deposits withdrawable on demand while its partners, after the
prudent founders passed on, moved the money into ventures that could not
be liquidated at any speed: shipping lines, railways, an Irish plantation,
a Welsh iron works.

By 1865 the firm was effectively insolvent, which it solved by
incorporating and selling shares to a public that still trusted the name.
The buyers acquired the losses along with the letterhead.

On Thursday 10 May 1866, Overend, Gurney suspended payments. The next day
— Black Friday — the panic ran through the City, and the Bank of England
lent £4 million in a single day against whatever collateral was offered,
raising Bank Rate to 10% and holding it there for three months while it
did so. Over two hundred firms failed anyway.

The episode’s importance is what it taught. Walter Bagehot, watching from
the editor’s chair at The Economist, drew from it the doctrine that still
governs central banking in a panic: lend freely, at a penalty rate,
against good collateral. Note the shape of the failure — not a price
crash but a funding run, money borrowed short against assets that could
not be sold. It is the same failure that killed the shadow banks in 2008,
rehearsed 142 years earlier.
```

- [ ] **Step 3: Write `src/content/episodes/barings-1890.mdx`**

```mdx
---
title: 'The Barings Crisis'
years: '1888–1891'
tagline: 'Argentine paper nearly sinks Britain’s grandest bank — and the bailout is invented'
order: 4
place: 'Buenos Aires & London'
stats:
  - { value: '£17m', label: 'rescue guarantee syndicate, November 1890' }
  - { value: '£4.5m', label: 'unsold Buenos Aires water bonds on Barings’ books' }
  - { value: '−40%', label: 'Argentine gold peso, 1889–91' }
phases: [displacement, boom, distress, panic]
loop:
  source: 'British savings'
  sourceNote: 'chasing colonial yields'
  intermediary: 'Baring Brothers'
  intermediaryNote: 'underwriting on its own book'
  asset: 'Argentine bonds & land'
  assetNote: 'railways, ports, waterworks'
  feedback: 'each placement proved the market'
  caption: 'An underwriter keeps what it cannot sell. Barings kept selling itself the story, and when Buenos Aires stopped paying, the unsold inventory was the bank’s own balance sheet.'
---

Argentina in the 1880s was the emerging market of its age: railways
pushing into the pampas, immigrants arriving by the shipload, and British
capital financing all of it. Baring Brothers — older than the Bank of
England’s independence, banker to governments — was the principal channel,
and increasingly the principal risk-taker, underwriting issues it then
could not place.

The trouble was that Argentine provinces borrowed faster than their
revenues grew, and the peso was slipping. When the Buenos Aires water
supply and drainage issue failed to sell in 1890, Barings was left holding
paper it had guaranteed. By November the firm — not a marginal house, but
the establishment itself — could not meet its obligations.

What happened next was new. William Lidderdale at the Bank of England,
judging that a Barings failure would take the City with it, assembled a
guarantee fund of £17 million from the other banks: the Bank of England
first, then Rothschilds, Glyn Mills, the joint-stock banks, everyone.
Barings was quietly liquidated and reconstituted as a limited company over
the following years, and no panic occurred at all.

That is why 1890 matters here. The crisis was contained, so almost nobody
remembers it — which is precisely the book’s point about the lender of
last resort. The bill was paid by the survivors rather than the state, and
the pattern of a rescue syndicate assembled overnight for an institution
too central to fail was set for the next century. Argentina, for its part,
defaulted anyway and spent the decade in depression.
```

- [ ] **Step 4: timeline.ts hookups**

In `src/data/timeline.ts` insert, immediately after the `title:` field of each named entry:
- entry `title: "The Latin America Loan Bust"` → `slug: "latin-america-1825",`
- entry `title: "Overend Gurney"` → `slug: "overend-gurney-1866",`
- entry `title: "The Barings Crisis"` → `slug: "barings-1890",`

Change nothing else in that file.

- [ ] **Step 5: Verify**

```bash
npm run build \
  && for s in latin-america-1825 overend-gurney-1866 barings-1890; do
       test -f "dist/episodes/$s/index.html" || { echo "MISSING $s"; exit 1; }
       grep -c 'href="/boom-and-bust/episodes/'"$s"'/"' dist/index.html
     done \
  && grep -c "amsterdam-1763" dist/episodes/latin-america-1825/index.html
npm test && node scripts/check-links.mjs
```
Expected: all three pages exist and are linked from the hub; the 1825 page links back to Amsterdam (prev); tests 9/9; links resolve.

- [ ] **Step 6: Commit**

```bash
git add src/content/episodes/ src/data/timeline.ts
git commit -m "feat: episode pages for 1825, Overend Gurney, and Barings"
```

---

### Task 4: Episodes batch B — 1907, 1931, 1982

**Files:**
- Create: `src/content/episodes/panic-1907.mdx`, `src/content/episodes/german-credit-1931.mdx`, `src/content/episodes/ldc-debt-1982.mdx`
- Modify: `src/data/timeline.ts` (three slug insertions)

**Interfaces:**
- Consumes: the `episodes` schema and route.
- Produces: episode entries with orders 5, 6, 7. The 1907 entry gains a chart in Task 7 — leave its frontmatter without `dataDir` here.

- [ ] **Step 1: Write `src/content/episodes/panic-1907.mdx`**

```mdx
---
title: 'The Panic of 1907'
years: '1906–1908'
tagline: 'A cornering scheme fails, and a private banker becomes the central bank'
order: 5
place: 'New York'
stats:
  - { value: '−37%', label: 'peak-to-trough fall in US share prices' }
  - { value: '$25m', label: 'Morgan’s pooled rescue for the trusts, in days' }
  - { value: '1913', label: 'the Federal Reserve Act this panic produced' }
phases: [boom, distress, panic]
loop:
  source: 'Interior bank reserves'
  sourceNote: 'deposited in New York'
  intermediary: 'Trust companies'
  intermediaryNote: 'lightly regulated, uninsured'
  asset: 'Call loans on stocks'
  assetNote: 'and copper corner schemes'
  feedback: 'rising stocks made the loans look safe'
  caption: 'Trust companies took deposits like banks but kept a fraction of the reserves, and lent the difference into the stock market. Nothing stood behind them but confidence — and in October 1907, confidence was withdrawn in person, in queues.'
---

The San Francisco earthquake of 1906 had drained gold from New York to pay
insurance claims, leaving the money market tight for a year. Into that
tightness stepped F. Augustus Heinze, whose attempt to corner the stock of
United Copper collapsed in mid-October 1907.

The corner’s failure would have been a private embarrassment except that
Heinze was connected to a chain of banks and, crucially, to the
Knickerbocker Trust Company — the third largest trust in New York. Trust
companies took deposits like banks but held far smaller reserves, and lent
aggressively against stock collateral. When depositors learned of the
connection, they queued. Knickerbocker paid out $8 million in three hours
and suspended.

The United States had no central bank. What it had was J. Pierpont Morgan,
then seventy, who set up in his library and ran the rescue personally:
auditing trusts overnight to decide which were solvent, extracting pooled
money from bankers he locked in a room until they agreed, and directing it
to the institutions that could be saved. The Treasury deposited funds and
followed his lead.

It worked, and that was the scandal. The country had been rescued by a
private citizen’s judgment, with no accountability and no successor.
Congress commissioned an inquiry, the inquiry produced the National
Monetary Commission, and the Commission produced the Federal Reserve Act
of 1913. The panic that Morgan stopped is the reason America built an
institution to do it next time — the institution that, twenty-two years
later, would decline to.
```

- [ ] **Step 2: Write `src/content/episodes/german-credit-1931.mdx`**

```mdx
---
title: 'The German Credit Wave'
years: '1924–1931'
tagline: 'Reparations recycled as short-term loans, and the crisis that broke the gold standard'
order: 6
place: 'Berlin & Vienna'
stats:
  - { value: '~$3bn', label: 'foreign lending to Germany, 1924–29' }
  - { value: '½', label: 'of it short-term, funding long-term assets' }
  - { value: 'July 1931', label: 'German banks close; the standstill begins' }
phases: [displacement, boom, distress, panic]
loop:
  source: 'American investors'
  sourceNote: 'after the Dawes Plan, 1924'
  intermediary: 'German banks & municipalities'
  intermediaryNote: 'borrowing short'
  asset: 'Plant, housing, public works'
  assetNote: 'long-lived and illiquid'
  feedback: 'each loan repaid the last one'
  caption: 'Germany paid reparations with money borrowed from the country receiving them, in loans that had to be rolled over constantly. The scheme worked precisely as long as Americans kept lending.'
---

The Dawes Plan of 1924 stabilised the mark and made Germany respectable to
lenders again. What followed was one of the strangest circuits in
financial history: American investors bought German bonds; Germany paid
reparations to Britain and France; Britain and France paid war debts to
the United States. Each leg depended on the first.

The German borrowing was heavily short-term — bank deposits and credits
that had to be renewed continually — while the money went into things that
could not be sold quickly: municipal works, industrial plant, housing. As
long as new lending arrived, the maturity mismatch was invisible.

It stopped arriving in 1928, when American money found a better use at
home in the New York stock market, and then stopped absolutely after
October 1929. By 1931 the structure was standing on nothing. The Austrian
Creditanstalt failed in May; the panic moved to Germany, where the
Danatbank failed in July and the government closed the banks, froze
foreign deposits, and imposed exchange controls.

The contagion did not stop at the border. Britain, its reserves drained by
the German freeze, abandoned the gold standard that September — an
unthinkable act that turned a severe recession into the global slump. The
book treats 1931, not 1929, as the true catastrophe of the interwar years:
a stock market crash is survivable, but a banking collapse propagated
internationally through short-term credit is what turns one country’s bust
into everyone’s depression.
```

- [ ] **Step 3: Write `src/content/episodes/ldc-debt-1982.mdx`**

```mdx
---
title: 'The LDC Debt Crisis'
years: '1974–1989'
tagline: 'Petrodollars recycled into a lost decade'
order: 7
place: 'Mexico City & New York'
stats:
  - { value: '$327bn', label: 'developing-country debt outstanding by 1982' }
  - { value: '>100%', label: 'of the nine largest US banks’ capital lent to Latin America' }
  - { value: '−9%', label: 'Latin American income per head across the 1980s' }
phases: [displacement, boom, distress, panic]
loop:
  source: 'OPEC surpluses'
  sourceNote: 'deposited in London banks'
  intermediary: 'Syndicated bank lending'
  intermediaryNote: 'floating rate, dollar denominated'
  asset: 'Sovereign borrowers'
  assetNote: 'Mexico, Brazil, Argentina'
  feedback: 'countries don’t go bankrupt — so lend more'
  caption: 'The loans floated with US interest rates while the borrowers’ export earnings did not. When Volcker raised rates to break American inflation, he repriced the entire developing world’s debt overnight.'
---

The oil shocks of the 1970s left OPEC producers with more dollars than
they could spend and the oil-importing world short of them. The banks
solved both problems at once: take the deposits in London, lend them on to
developing countries in syndicated loans. Walter Wriston of Citibank
supplied the era’s reassuring formula — countries do not go bankrupt.

They do not, but they can stop paying. The loans were dollar-denominated
and floating-rate, so the borrowers carried both the currency risk and the
interest-rate risk. Through the late 1970s, with real rates near zero and
commodity prices high, this looked costless.

Paul Volcker ended that. To break US inflation he pushed policy rates
above 20% in 1981, and the developing world’s debt service repriced
instantly while a global recession crushed the commodity exports meant to
service it. On 12 August 1982 Mexico told Washington it could not meet the
following week’s payment.

Because the nine largest US banks had lent more than their entire capital
to Latin America, an honest write-down would have rendered them insolvent.
So the crisis was managed instead: emergency IMF programmes, involuntary
new lending to cover old interest, and seven years of rescheduling that
kept the loans at face value on bank balance sheets until the banks had
earned enough to absorb the loss. The Brady Plan finally wrote the debt
down in 1989. Latin America called the intervening years the lost decade,
and the arithmetic of who was actually rescued is the book’s standing
question about international crisis lending.
```

- [ ] **Step 4: timeline.ts hookups**

In `src/data/timeline.ts` insert, immediately after the `title:` field of each named entry:
- entry `title: "The Panic of 1907"` → `slug: "panic-1907",`
- entry `title: "The German Credit Wave"` → `slug: "german-credit-1931",`
- entry `title: "The LDC Debt Crisis"` → `slug: "ldc-debt-1982",`

- [ ] **Step 5: Verify**

```bash
npm run build \
  && for s in panic-1907 german-credit-1931 ldc-debt-1982; do
       test -f "dist/episodes/$s/index.html" || { echo "MISSING $s"; exit 1; }
       grep -c 'href="/boom-and-bust/episodes/'"$s"'/"' dist/index.html
     done
npm test && node scripts/check-links.mjs
```
Expected: three pages exist and are hub-linked; tests 9/9; links resolve.

- [ ] **Step 6: Commit**

```bash
git add src/content/episodes/ src/data/timeline.ts
git commit -m "feat: episode pages for 1907, the German credit wave, and LDC debt"
```

---

### Task 5: Episodes batch C — Black Monday, S&L, Iceland & Ireland

**Files:**
- Create: `src/content/episodes/black-monday-1987.mdx`, `src/content/episodes/savings-and-loan.mdx`, `src/content/episodes/iceland-ireland-2008.mdx`
- Modify: `src/data/timeline.ts` (three slug insertions)

**Interfaces:**
- Consumes: the `episodes` schema and route.
- Produces: episode entries with orders 8, 9, 10.

- [ ] **Step 1: Write `src/content/episodes/black-monday-1987.mdx`**

```mdx
---
title: 'Black Monday'
years: '1987'
tagline: 'The largest one-day crash on record, caused mostly by insurance against crashes'
order: 8
place: 'New York'
stats:
  - { value: '−22.6%', label: 'Dow Jones, 19 October 1987 — one session' }
  - { value: '$60bn+', label: 'equities under portfolio-insurance programmes' }
  - { value: '2 years', label: 'to regain the August 1987 peak' }
phases: [euphoria, distress, panic]
loop:
  source: 'Institutional funds'
  sourceNote: 'pensions and endowments'
  intermediary: 'Portfolio insurance'
  intermediaryNote: 'sell futures as prices fall'
  asset: 'US equities'
  assetNote: 'up 44% in nine months'
  feedback: 'hedged downside justified more exposure'
  caption: 'Portfolio insurance promised a floor by selling into declines. Sold to enough institutions at once, the floor became a trapdoor: every seller’s hedge was the next seller’s trigger.'
---

Nothing much happened on 19 October 1987. No bank failed, no war began,
no company of consequence went bankrupt. The Dow Jones Industrial Average
fell 22.6% anyway — still, decades later, the worst single day in its
history, roughly twice the worst day of 1929.

The setup was a genuine boom: American shares had risen 44% in the first
nine months of the year, on takeover money, tax cuts and a widespread
sense that equities had been too cheap for too long. The trigger was
mundane — a widening trade deficit, rising rates, a poor Friday.

The mechanism was the interesting part, and it was a machine built to
prevent exactly this. Portfolio insurance was a strategy sold to
institutions as synthetic downside protection: as the market falls, sell
index futures, so losses in the portfolio are offset. Backtested on one
fund, it worked. Applied to sixty billion dollars of equities
simultaneously, it meant that a decline generated automatic selling, which
generated more decline. The futures market gapped below the cash market,
arbitrageurs sold stock against it, and the two markets chased each other
down through a day when many stocks simply could not be traded.

The Federal Reserve’s response, one sentence from Alan Greenspan
affirming its readiness to supply liquidity, stopped it in a day. That is
why the book files 1987 as an anomaly with a lesson rather than a
catastrophe: an asset-price collapse with almost no credit behind it, met
by an immediate lender of last resort, left the real economy untouched.
The lesson institutions actually drew — that the Fed would always be
there — has been called the Greenspan put ever since.
```

- [ ] **Step 2: Write `src/content/episodes/savings-and-loan.mdx`**

```mdx
---
title: 'The Savings & Loan Crisis'
years: '1980–1995'
tagline: 'Deregulated thrifts gamble for resurrection with insured deposits'
order: 9
place: 'Texas & the Sun Belt'
stats:
  - { value: '1,043', label: 'thrifts closed or resolved, 1986–95' }
  - { value: '$124bn', label: 'the cost to US taxpayers' }
  - { value: '~0', label: 'net worth of the industry by 1982, marked to market' }
phases: [displacement, boom, distress, panic]
loop:
  source: 'Federally insured deposits'
  sourceNote: 'brokered, rate-shopped'
  intermediary: 'Deregulated thrifts'
  intermediaryNote: 'insolvent but still open'
  asset: 'Commercial real estate'
  assetNote: 'and junk bonds, land, casinos'
  feedback: 'appraisals rose with the lending'
  caption: 'Insurance meant depositors did not care what the thrift did with their money, and insolvency meant the owners were playing with someone else’s. Every incentive pointed at the riskiest available bet.'
---

The savings and loan industry existed to do one thing: take short-term
deposits and make thirty-year fixed-rate mortgages. When Paul Volcker
pushed interest rates into the high teens to break inflation, that business
model died instantly. Thrifts were paying more for deposits than their old
mortgages earned, and marked honestly the industry’s net worth was gone by
1982.

Rather than close hundreds of institutions, Washington chose forbearance
and deregulation: relax the accounting, let thrifts hold whatever assets
they liked, and raise deposit insurance to $100,000 per account. The
combination was combustible. An insolvent thrift has nothing left to lose,
its owners capture the upside of any gamble, and federal insurance means
depositors will fund it regardless — brokers assembled deposits nationwide
for whoever paid the highest rate.

The money went into Texas office towers, Arizona land, casinos and junk
bonds, often lent to the owners’ own ventures on appraisals the lending
itself had inflated. When Sun Belt property turned in the late 1980s, the
losses were catastrophic and the fraud extensive — Charles Keating’s
Lincoln Savings became the emblem, along with the five senators who
intervened on his behalf.

The cleanup took the Resolution Trust Corporation, 1,043 closures, and
$124 billion of public money. The book uses the episode as its clearest
case of moral hazard operating in the open: the crisis was not caused by a
mania in the usual sense but by a guarantee that removed the depositor’s
reason to care, applied to institutions with nothing left to protect.
```

- [ ] **Step 3: Write `src/content/episodes/iceland-ireland-2008.mdx`**

```mdx
---
title: 'Iceland & Ireland'
years: '2003–2011'
tagline: 'Two small countries discover what “too big to save” means'
order: 10
place: 'Reykjavík & Dublin'
stats:
  - { value: '~10×', label: 'Icelandic bank assets relative to GDP by 2008' }
  - { value: '32%', label: 'of Irish GDP: the 2010 deficit after bank rescues' }
  - { value: '−50%', label: 'Irish house prices, 2007 peak to 2013' }
phases: [displacement, boom, euphoria, panic]
loop:
  source: 'Wholesale euro funding'
  sourceNote: 'cheap after monetary union'
  intermediary: 'Three banks per country'
  intermediaryNote: 'racing each other for growth'
  asset: 'Property & foreign acquisitions'
  assetNote: 'Dublin estates, UK high street names'
  feedback: 'asset growth attracted more funding'
  caption: 'Both countries let their banking systems outgrow their economies — which is fine until the state has to stand behind the banks, and the sums exceed what the state is worth.'
---

Iceland and Ireland ran the same experiment with different accents.
Iceland privatised its banks in 2003; within five years Kaupthing,
Landsbanki and Glitnir had grown assets to roughly ten times the national
economy, funded by wholesale borrowing and by internet deposit accounts
sold to British and Dutch savers. Ireland, cheap to borrow in after
joining the euro, poured the same wholesale money into a property boom so
large that construction reached a fifth of its economy.

Both booms were validated by everyone whose opinion mattered: rating
agencies, regulators, the IMF. Michael Lewis’s later account made the
Icelandic version famous — fishermen turned currency traders — but the
economics were mundane. Small countries with newly opened capital accounts
attracted more foreign money than their productive capacity could use, and
the surplus went into assets whose prices then rose, confirming the story.

In October 2008 the wholesale funding vanished for both. Iceland let its
banks fail, refused to cover foreign depositors, imposed capital controls
and devalued — and was sued by Britain and the Netherlands for the
privilege. Ireland did the opposite: on 30 September 2008 it guaranteed
its banks’ liabilities in full, converting a banking crisis into a
sovereign one, and by 2010 needed an EU-IMF programme itself.

The comparison is the book’s most pointed natural experiment in crisis
management. Iceland’s recession was sharper and its recovery faster;
Ireland protected its creditors and paid with a decade of austerity.
Neither had the option that a large country has — being able to afford
its own banks.
```

- [ ] **Step 4: timeline.ts hookups**

In `src/data/timeline.ts` insert, immediately after the `title:` field of each named entry:
- entry `title: "Black Monday"` → `slug: "black-monday-1987",`
- entry `title: "The US S&L Crisis"` → `slug: "savings-and-loan",`
- entry `title: "Iceland & Ireland"` → `slug: "iceland-ireland-2008",`

- [ ] **Step 5: Verify**

```bash
npm run build \
  && for s in black-monday-1987 savings-and-loan iceland-ireland-2008; do
       test -f "dist/episodes/$s/index.html" || { echo "MISSING $s"; exit 1; }
       grep -c 'href="/boom-and-bust/episodes/'"$s"'/"' dist/index.html
     done
npm test && node scripts/check-links.mjs
```
Expected: three pages exist and are hub-linked; tests 9/9; links resolve.

- [ ] **Step 6: Commit**

```bash
git add src/content/episodes/ src/data/timeline.ts
git commit -m "feat: episode pages for Black Monday, the S&L crisis, and Iceland & Ireland"
```

---

### Task 6: Final episode — China's property squeeze

**Files:**
- Create: `src/content/episodes/china-property-2021.mdx`
- Modify: `src/data/timeline.ts` (one slug insertion)

**Interfaces:**
- Consumes: the `episodes` schema and route.
- Produces: episode entry with order 11 — the last episode, so its page has a prev link and no next link.

- [ ] **Step 1: Write `src/content/episodes/china-property-2021.mdx`**

```mdx
---
title: 'China’s Property Squeeze'
years: '2015–'
tagline: 'The largest asset class on earth meets three red lines'
order: 11
place: 'Shenzhen & Beijing'
stats:
  - { value: '~25%', label: 'of Chinese GDP tied to property at the peak' }
  - { value: '$300bn', label: 'Evergrande liabilities at default, 2021' }
  - { value: '70%', label: 'of Chinese household wealth held in housing' }
phases: [displacement, boom, euphoria, distress]
loop:
  source: 'Household savings'
  sourceNote: 'few alternatives, capital controls'
  intermediary: 'Developers & local governments'
  intermediaryNote: 'presales fund the next land purchase'
  asset: 'Apartments'
  assetNote: 'often bought unbuilt, as a store of value'
  feedback: 'land sales funded the local budgets that zoned more land'
  caption: 'Buyers paid for apartments years before construction, and developers spent the money on more land. The model needed prices to keep rising and buyers to keep trusting — which held for two decades.'
---

Chinese housing became the largest asset class in the world by doing
something no other bubble in this collection did: it lasted long enough
that a generation grew up assuming it could not fall. Households had
capital controls limiting foreign investment, a shallow domestic stock
market with a poor reputation, and deposit rates below inflation. Property
was where savings went — roughly seventy percent of household wealth,
much of it in apartments bought as stores of value rather than homes.

The supply side ran on presales. Developers collected payment for
apartments years before completion and used the cash to buy more land from
local governments, which depended on land sales for a large share of
their revenue and therefore had every reason to keep the cycle turning.
Evergrande industrialised the model, growing on debt into the world’s most
indebted property company.

Beijing recognised the risk and, in August 2020, tried to deflate it
deliberately with the “three red lines” — leverage limits that cut
developers off from new borrowing. The intent was a controlled descent.
Evergrande defaulted in late 2021, Country Garden followed, presold
apartments went unbuilt, and in 2022 buyers in dozens of cities refused to
pay mortgages on homes that did not exist.

This is the one episode here that is still running, which is why the site
ends with it. The Chinese state has tools no 1929 official possessed —
state-owned banks, capital controls, direct instruction — and it is using
them to stretch the deflation over years rather than months. Whether that
avoids the reckoning or merely lengthens it is the open question the
book’s epilogue leaves standing.
```

- [ ] **Step 2: timeline.ts hookup**

In `src/data/timeline.ts`, in the entry with `title: "China’s Real Estate Long Squeeze"` (note the curly apostrophe), insert `slug: "china-property-2021",` immediately after the `title:` field.

- [ ] **Step 3: Verify**

```bash
npm run build \
  && test -f dist/episodes/china-property-2021/index.html && echo ROUTE-OK \
  && grep -c 'href="/boom-and-bust/episodes/china-property-2021/"' dist/index.html \
  && grep -c "iceland-ireland-2008" dist/episodes/china-property-2021/index.html \
  && grep -c "Read the deep dive" dist/index.html
npm test && node scripts/check-links.mjs
```
Expected: `ROUTE-OK`; hub link ≥ 1; prev link to Iceland ≥ 1; "Read the deep dive" count = 22 (every timeline entry now live); tests 9/9; links resolve.

- [ ] **Step 4: Commit**

```bash
git add src/content/episodes/ src/data/timeline.ts
git commit -m "feat: episode page for China's property squeeze — every timeline entry now live"
```

---

### Task 7: The one tier-2 chart — Panic of 1907

**Files:**
- Create: `src/data/1907/series.json`, `src/data/1907/sources.md`
- Modify: `src/content/episodes/panic-1907.mdx` (add `dataDir` + chart). The route needs no change: the chart is rendered from inside the MDX body, which `<Content />` already emits.

**Interfaces:**
- Consumes: `scripts/csv-to-series.mjs` (supports `--col N --from D --to D --monthly`); `Chart.astro` (`Props { series, phases?, events?, title, source, log?, reconstruction? }`).
- Produces: proof that the episode template's optional-chart path works, for any future episode that gains data.

- [ ] **Step 1: Fetch and convert**

`$SCRATCH` = the session scratchpad directory. The NBER Dow table on FRED is split across sibling series: M1109AUSM293NNBR covers 1897-01 to 1916-09 (use this one for 1907), while M1109BUSM293NNBR — used by the 1929 flagship — starts only in 1914-12.

```bash
mkdir -p src/data/1907
curl -sL "https://fred.stlouisfed.org/graph/fredgraph.csv?id=M1109AUSM293NNBR" -o "$SCRATCH/dji1907.csv"
head -2 "$SCRATCH/dji1907.csv"
node scripts/csv-to-series.mjs "$SCRATCH/dji1907.csv" --col 1 --monthly --from 1903-01-01 --to 1912-12-31 > src/data/1907/series.json
```

- [ ] **Step 2: Validate**

```bash
node -e "
const s = JSON.parse(require('fs').readFileSync('src/data/1907/series.json','utf8'));
if (s.length < 100) throw new Error('too few points: ' + s.length);
if (!s[0].date.startsWith('1903')) throw new Error('bad start: ' + s[0].date);
const win = s.filter(p => p.date >= '1906-01-01' && p.date <= '1907-12-31');
const peak = win.reduce((a,b) => b.value > a.value ? b : a);
const trough = s.filter(p => p.date > peak.date && p.date <= '1908-06-30').reduce((a,b) => b.value < a.value ? b : a);
const drop = Math.round((1 - trough.value / peak.value) * 100);
if (drop < 28 || drop > 48) throw new Error('1907 drawdown implausible: ' + drop + '%');
console.log('OK', s.length, 'points; peak', peak.date, '→ trough', trough.date, '−' + drop + '%');
"
```
Expected: ~120 points and a drawdown in the thirties. **Record the printed `−NN%`** — it replaces the `−37%` stat in Step 4 if it differs. Thresholds are binding: if validation fails, report BLOCKED rather than widening the band.

- [ ] **Step 3: Write `src/data/1907/sources.md`**

```markdown
# Data source — The Panic of 1907

- Series: Dow Jones Industrial Average (NBER historical series), monthly,
  1903-01 to 1912-12.
- Source: NBER via FRED, series M1109AUSM293NNBR,
  https://fred.stlouisfed.org/graph/fredgraph.csv?id=M1109AUSM293NNBR —
  the 1897–1916 sibling of the series used by the 1929 flagship page.
- Retrieved: 2026-08-30 via `scripts/csv-to-series.mjs --col 1 --monthly`.
- Notes: monthly observations, so the chart shows the shape of the 1906–07
  decline rather than the daily extremes of October 1907. The drawdown
  quoted on the page is computed from this exact series.
```

- [ ] **Step 4: Add the chart to `src/content/episodes/panic-1907.mdx`**

Add `dataDir: '1907'` to the frontmatter immediately after the `place:` line. If Step 2 printed a drawdown other than 37, change the first stat's value to the printed figure. Then insert these two lines at the very top of the MDX body (above the first prose paragraph):

```mdx
import Chart from '../../components/Chart.astro';
import series from '../../data/1907/series.json';

<Chart
  series={series}
  events={[
    { date: '1906-04-18', label: 'San Francisco earthquake' },
    { date: '1907-10-16', label: 'United Copper corner fails' },
    { date: '1907-10-22', label: 'Knickerbocker suspends' },
  ]}
  title="Dow Jones Industrial Average (NBER series), monthly, 1903–1912"
  source="NBER via FRED (M1109AUSM293NNBR)"
/>
```

- [ ] **Step 5: Verify**

```bash
npm run build \
  && grep -c "class=\"series\"" dist/episodes/panic-1907/index.html \
  && grep -c "Knickerbocker suspends" dist/episodes/panic-1907/index.html \
  && grep -c "arrLoop" dist/episodes/panic-1907/index.html
npm test && node scripts/check-links.mjs
```
Expected: chart path, event label and the loop diagram all render on the same page; tests 9/9; links resolve.

- [ ] **Step 6: Commit**

```bash
git add src/data/1907/ src/content/episodes/panic-1907.mdx
git commit -m "feat: NBER Dow chart on the Panic of 1907 episode"
```

---

### Task 8: Whole-site verification

**Files:**
- None created; verification only. Fix in place anything it catches, then commit.

- [ ] **Step 1: Every timeline entry is live and reachable**

```bash
npm test && npm run build && node scripts/check-links.mjs
node -e "
const { readFileSync, readdirSync } = require('node:fs');
const hub = readFileSync('dist/index.html','utf8');
const live = (hub.match(/Read the deep dive/g) || []).length;
if (live !== 22) throw new Error('hub shows ' + live + ' live entries, expected 22');
const crashes = readdirSync('dist/crashes').length;
const episodes = readdirSync('dist/episodes').length;
if (crashes !== 11) throw new Error('expected 11 crash pages, got ' + crashes);
if (episodes !== 11) throw new Error('expected 11 episode pages, got ' + episodes);
console.log('site complete:', crashes, 'crashes,', episodes, 'episodes, 22 live hub entries');
"
```

- [ ] **Step 2: Episode prev/next chain is unbroken**

```bash
node -e "
const { readFileSync } = require('node:fs');
const order = ['amsterdam-1763','latin-america-1825','overend-gurney-1866','barings-1890','panic-1907','german-credit-1931','ldc-debt-1982','black-monday-1987','savings-and-loan','iceland-ireland-2008','china-property-2021'];
for (let i = 0; i < order.length - 1; i++) {
  const html = readFileSync('dist/episodes/' + order[i] + '/index.html','utf8');
  if (!html.includes('/episodes/' + order[i+1] + '/')) throw new Error(order[i] + ' has no next link to ' + order[i+1]);
}
const last = readFileSync('dist/episodes/' + order[10] + '/index.html','utf8');
if (!last.includes('/episodes/' + order[9] + '/')) throw new Error('last episode missing prev link');
console.log('episode chain complete: 11 episodes, 10 forward links');
"
```

- [ ] **Step 3: Typography sweep — MDX *and* templates**

```bash
grep -rn "n't\|'s \|s' " src/content/episodes/*.mdx | grep -v "’" | grep -v "import\|label=" || echo "mdx clean"
grep -rn '"' src/components/LoopDiagram.astro | grep -v 'class=\|id=\|viewBox=\|role=\|aria-\|x=\|y=\|d=\|fill=\|width=\|height=\|refX=\|refY=\|orient=\|marker-end=\|text-anchor=\|interface\|import\|const' || echo "template clean"
```
Expected: `mdx clean` and `template clean`. Any hit is a straight quote in prose — fix it to curly.

- [ ] **Step 4: Commit any fixes and report**

```bash
git add -A && git commit -m "fix: phase 4 verification sweep"
```
(Skip the commit if nothing needed fixing.) Report completion to the controller; the user reviews the episode pages in the browser before the branch is merged.

---

## Self-review notes

- Spec coverage: spec §3 tier-2 page anatomy → Task 1's template (stats, ~300 words, phase tags, prev/next, one diagram); spec §7 phase 4 ("episode template + ~10 pages") → Tasks 1, 3–6 (11 pages); spec §6 data rules → Task 7's single validated chart and the deliberate no-chart choice recorded in Global Constraints; spec §2 site map `/episodes/<slug>/` → Task 1's route.
- Orders 1–11 across episodes are contiguous and match Task 8's chain array exactly.
- Slugs are consistent across filename, frontmatter-free route id, timeline hookup, and every verification grep.
- `LoopDiagram` prop names match between the component (Task 1 Step 2), the schema (Task 1 Step 1), and the route's pass-through (Task 1 Step 3).
- The `.note` SVG class used by `LoopDiagram` is defined in Task 1 Step 4's CSS block.
- Task 7 is the only task that touches `src/pages/episodes/[slug].astro` after Task 1 — and in fact needs no change there, because the chart is rendered from inside the MDX body, which `<Content />` already emits.
