# "What It Cost" — Human-Cost Sections Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Add a sourced "What it cost" section — human toll figures, one documented vignette, and political aftermath — to all 22 crash and episode pages.

**Architecture:** The content lives in a new optional `humanCost` frontmatter block on both content collections, rendered by one shared `HumanCost.astro` component that both page templates drop in after `<Content />` (which is after "The Reckoning" on flagships and after the prose on episodes). A vitest content-lint test enforces the honesty rules — every figure carries a source, no straight quotes — and a `REQUIRED` slug list in that test grows task by task, so each task has a red-green cycle. The final task flips the schema field from optional to required, which makes a missing block a build failure forever after.

**Tech Stack:** Astro 5 content collections (Zod schemas in `src/content.config.ts`), `.astro` components with styles in `src/styles/global.css`, vitest, MDX frontmatter in YAML.

**Spec:** `docs/superpowers/specs/2026-08-31-human-cost-design.md` (read it before Task 1; it is short and it is the argument this plan implements).

## Global Constraints

- **No figure ships without a source.** Every toll, vignette and aftermath statement carries a named source string that is rendered on the page. This is the project's binding rule (see spec §"Two disciplines" and `docs/superpowers/specs/2026-08-30-crash-website-design.md` §6).
- **Verify every figure against a real source before writing it.** Use WebSearch/WebFetch. The figures in this plan's content drafts are *research leads, not facts* — each one must be confirmed against a source you actually read. If a figure does not check out, correct it or drop it. Never ship a number you could not verify.
- **Never invent a vignette.** Vignettes come strictly from the documented historical record. Paraphrase in our own words — the site reproduces no verbatim text beyond short attributed quotes.
- **Do not repeat folklore.** Widely-circulated stories that historians have debunked (ruined brokers jumping from Wall Street windows in 1929 is the canonical example) do not go on the site, however good they sound.
- **Where a crash cost people little, say so plainly.** 1987, tulips and largely dot-com are those pages. Forcing a toll onto them would be dishonest and would blunt the book's own point: equity bubbles burn investors, credit bubbles burn everyone.
- **Curly typography in frontmatter.** Astro curls quotes in MDX *prose* but NOT in frontmatter. All `humanCost` strings must be written with `’`, `“`, `”` directly. The lint test fails on a straight `'` or `"` inside any `humanCost` string.
- **Internal links go through `url()`** (`src/lib/url.ts`); the site is served from base path `/boom-and-bust` and `scripts/check-links.mjs` fails the build on a bare internal href.
- **Tone:** plain declarative sentences, no melodrama, no editorialising adjectives. The facts are heavy enough; the site's voice does not lean on them.
- **Length:** lede 2–4 sentences; 2–3 tolls per page; vignette 35–110 words; aftermath 2–4 sentences. (The 35–110 band is what `tests/human-cost.test.ts` enforces, and it is the binding constraint; aim for the middle of it rather than the edges.)
- **Branch:** all work happens on branch `human-cost`, created in place in `/home/arun/crash` (not a worktree). Merging to `main` publishes publicly and is the user's call.

---

## File Structure

| File | Responsibility |
|---|---|
| `src/content.config.ts` (modify) | `humanCost` Zod schema, shared by both collections |
| `src/components/HumanCost.astro` (create) | Renders one "What it cost" section |
| `src/styles/global.css` (modify, append) | `.human-cost` block styles — the project keeps all styles here, components carry no `<style>` blocks |
| `src/pages/crashes/[slug].astro` (modify) | Renders `<HumanCost>` after `<Content />` inside `.prose` |
| `src/pages/episodes/[slug].astro` (modify) | Same, before the phase-tag line |
| `tests/human-cost.test.ts` (create) | Content lint: sources present, typography, required slugs |
| `src/content/crashes/*.mdx` (modify, 11 files) | `humanCost` frontmatter block |
| `src/content/episodes/*.mdx` (modify, 11 files) | `humanCost` frontmatter block |
| `src/pages/about.astro` (modify) | One paragraph on how human-cost figures are sourced |
| `package.json` / `package-lock.json` (modify) | `yaml` devDependency for the lint test |

---

### Task 1: Schema, component, and the two proving pages

Builds the whole mechanism and proves it on the two hardest pages: 1929 (the flagship template) and the 1931 German credit wave (the episode template, and the page whose political aftermath needs the most care).

**Files:**
- Modify: `package.json`
- Create: `tests/human-cost.test.ts`
- Modify: `src/content.config.ts`
- Create: `src/components/HumanCost.astro`
- Modify: `src/styles/global.css` (append)
- Modify: `src/pages/crashes/[slug].astro:44-46`
- Modify: `src/pages/episodes/[slug].astro:52-57`
- Modify: `src/content/crashes/1929-wall-street.mdx` (frontmatter)
- Modify: `src/content/episodes/german-credit-1931.mdx` (frontmatter)

**Interfaces:**
- Consumes: nothing (first task).
- Produces:
  - `HumanCost.astro` props: `{ lede: string; tolls: Toll[]; vignette?: Cited; aftermath?: Cited }` where `Toll = { value: string; label: string; source: string }` and `Cited = { text: string; source: string; link?: { href: string; label: string } }`.
  - The frontmatter key is exactly `humanCost`, with sub-keys `lede`, `tolls`, `vignette`, `aftermath` — every later task writes this shape.
  - `tests/human-cost.test.ts` exports nothing but contains a top-level `const REQUIRED: string[]` of `collection/slug` strings that later tasks append to.

- [ ] **Step 0: Create the branch**

```bash
cd /home/arun/crash
git checkout -b human-cost
```

- [ ] **Step 1: Add the `yaml` devDependency**

The lint test parses MDX frontmatter directly; no YAML parser is currently installed (Astro's is internal).

```bash
npm install --save-dev yaml
```

If this fails because there is no network, report **BLOCKED** rather than hand-rolling a YAML parser.

- [ ] **Step 2: Write the failing content-lint test**

Create `tests/human-cost.test.ts`:

```ts
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, test } from 'vitest';

/** Pages that must carry a humanCost block. Each content task appends its slugs. */
const REQUIRED = ['crashes/1929-wall-street', 'episodes/german-credit-1931'];

type Cited = { text?: string; source?: string; link?: { href?: string; label?: string } };
type HumanCost = {
  lede?: string;
  tolls?: { value?: string; label?: string; source?: string }[];
  vignette?: Cited;
  aftermath?: Cited;
};

function pages() {
  const out: { id: string; data: { humanCost?: HumanCost } }[] = [];
  for (const collection of ['crashes', 'episodes']) {
    const dir = join('src/content', collection);
    for (const file of readdirSync(dir).filter((f) => f.endsWith('.mdx'))) {
      const raw = readFileSync(join(dir, file), 'utf8');
      const fm = raw.match(/^---\r?\n([\s\S]*?)\r?\n---/);
      if (!fm) throw new Error(`${file}: no frontmatter`);
      out.push({ id: `${collection}/${file.replace(/\.mdx$/, '')}`, data: parse(fm[1]) });
    }
  }
  return out;
}

/** Every string inside a humanCost block, for typography checks. */
function strings(hc: HumanCost): string[] {
  const cited = (c?: Cited) => (c ? [c.text ?? '', c.source ?? '', c.link?.label ?? ''] : []);
  return [
    hc.lede ?? '',
    ...(hc.tolls ?? []).flatMap((t) => [t.value ?? '', t.label ?? '', t.source ?? '']),
    ...cited(hc.vignette),
    ...cited(hc.aftermath),
  ].filter(Boolean);
}

test('every required page carries a humanCost block', () => {
  const have = new Set(pages().filter((p) => p.data.humanCost).map((p) => p.id));
  const missing = REQUIRED.filter((id) => !have.has(id));
  expect(missing).toEqual([]);
});

describe('humanCost blocks are well formed', () => {
  for (const page of pages()) {
    const hc = page.data.humanCost;
    if (!hc) continue;

    test(`${page.id}: lede is real prose`, () => {
      expect(hc.lede ?? '').toMatch(/\S/);
      expect((hc.lede ?? '').length).toBeGreaterThan(80);
    });

    test(`${page.id}: at most three tolls, each with a value, a label and a source`, () => {
      const tolls = hc.tolls ?? [];
      expect(tolls.length).toBeLessThanOrEqual(3);
      for (const t of tolls) {
        expect(t.value ?? '').toMatch(/\S/);
        expect(t.label ?? '').toMatch(/\S/);
        // A citation, not a shrug: "FDIC, Historical Statistics on Banking".
        expect((t.source ?? '').length).toBeGreaterThan(8);
      }
    });

    test(`${page.id}: vignette and aftermath cite their sources`, () => {
      for (const c of [hc.vignette, hc.aftermath]) {
        if (!c) continue;
        expect(c.text ?? '').toMatch(/\S/);
        expect((c.source ?? '').length).toBeGreaterThan(8);
        if (c.link) {
          expect(c.link.href ?? '').toMatch(/^\/(crashes|episodes|pattern)\//);
          expect(c.link.label ?? '').toMatch(/\S/);
        }
      }
    });

    test(`${page.id}: typography is curly (frontmatter is not auto-curled)`, () => {
      for (const s of strings(hc)) {
        expect(s).not.toMatch(/['"]/);
      }
    });
  }
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL — "every required page carries a humanCost block" reports both slugs missing.

- [ ] **Step 4: Extend the content schema**

In `src/content.config.ts`, add above `const crashes = defineCollection({`:

```ts
const cited = z.object({
  text: z.string().min(1),
  source: z.string().min(1),
  link: z.object({ href: z.string().startsWith('/'), label: z.string().min(1) }).optional(),
});

const humanCost = z.object({
  lede: z.string().min(1),
  tolls: z
    .array(
      z.object({
        value: z.string().min(1),
        label: z.string().min(1),
        source: z.string().min(1),
      }),
    )
    .max(3),
  vignette: cited.optional(),
  aftermath: cited.optional(),
});
```

Then add this line to the `schema:` object of **both** collections, after the existing fields:

```ts
    humanCost: humanCost.optional(),
```

It stays optional until Task 8, so the site keeps building while the 22 pages are written.

- [ ] **Step 5: Create the component**

Create `src/components/HumanCost.astro`:

```astro
---
import { url } from '../lib/url';

export interface Toll { value: string; label: string; source: string }
export interface Cited { text: string; source: string; link?: { href: string; label: string } }

interface Props {
  lede: string;
  tolls: Toll[];
  vignette?: Cited;
  aftermath?: Cited;
}
const { lede, tolls, vignette, aftermath } = Astro.props;
---
<section class="human-cost" aria-labelledby="what-it-cost">
  <h2 id="what-it-cost">What it cost</h2>
  <p class="human-cost-lede">{lede}</p>

  {tolls.length > 0 && (
    <ul class="toll-list">
      {tolls.map((t) => (
        <li class="toll parchment">
          <span class="toll-value">{t.value}</span>
          <span class="toll-label">{t.label}</span>
          <span class="toll-source">{t.source}</span>
        </li>
      ))}
    </ul>
  )}

  {vignette && (
    <figure class="vignette">
      <p>{vignette.text}</p>
      <figcaption>{vignette.source}</figcaption>
    </figure>
  )}

  {aftermath && (
    <div class="aftermath">
      <h3>What followed</h3>
      <p>{aftermath.text}</p>
      <p class="aftermath-source">
        {aftermath.source}
        {aftermath.link && <> · <a href={url(aftermath.link.href)}>{aftermath.link.label}</a></>}
      </p>
    </div>
  )}
</section>
```

Note: the vignette is deliberately *not* a `<blockquote>` — it is our paraphrase of the record, not a quotation.

- [ ] **Step 6: Add the styles**

Append to `src/styles/global.css`:

```css
/* ============ "What it cost" sections ============ */
.human-cost {
  margin: 3.5rem 0 1rem;
  padding-top: 2rem;
  border-top: 2px solid var(--oxblood);
}
.human-cost h2 { margin-bottom: 0.6rem; }
.human-cost-lede { font-size: 1.1rem; }
.toll-list {
  list-style: none;
  margin: 1.75rem 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(13rem, 1fr));
  gap: 1rem;
}
.toll {
  display: flex;
  flex-direction: column;
  gap: 0.2rem;
  padding: 1rem 1.2rem;
  border: 1px solid rgba(120, 90, 40, 0.35);
  border-radius: 3px;
}
.toll-value { font-family: var(--font-display); font-weight: 900; font-size: 1.7rem; color: var(--oxblood); }
.toll-label { font-size: 0.9rem; line-height: 1.4; }
.toll-source { font-size: 0.72rem; font-style: italic; color: var(--ink-soft); margin-top: 0.35rem; }
.vignette {
  margin: 2rem 0;
  padding: 0 0 0 1.25rem;
  border-left: 3px solid var(--brass);
}
.vignette p { margin: 0 0 0.5em; }
.vignette figcaption { font-size: 0.75rem; font-style: italic; color: var(--ink-soft); }
.aftermath { margin: 2rem 0 0; }
.aftermath h3 { margin-bottom: 0.35em; }
.aftermath-source { font-size: 0.75rem; font-style: italic; color: var(--ink-soft); }
@media (max-width: 30rem) {
  .toll-list { grid-template-columns: 1fr; }
}
```

- [ ] **Step 7: Render it on flagship pages**

In `src/pages/crashes/[slug].astro`, add the import beside the others:

```astro
import HumanCost from '../../components/HumanCost.astro';
```

and replace the body div:

```astro
    <div class="prose flagship-body">
      <Content />
      {entry.data.humanCost && (
        <HumanCost
          lede={entry.data.humanCost.lede}
          tolls={entry.data.humanCost.tolls}
          vignette={entry.data.humanCost.vignette}
          aftermath={entry.data.humanCost.aftermath}
        />
      )}
    </div>
```

`<Content />` ends with "The Reckoning", so this lands exactly where the spec asks.

- [ ] **Step 8: Render it on episode pages**

In `src/pages/episodes/[slug].astro`, add the same import, then insert the block between `<Content />` and the `<p class="episode-phases">` line:

```astro
      <Content />

      {entry.data.humanCost && (
        <HumanCost
          lede={entry.data.humanCost.lede}
          tolls={entry.data.humanCost.tolls}
          vignette={entry.data.humanCost.vignette}
          aftermath={entry.data.humanCost.aftermath}
        />
      )}

      <p class="episode-phases">
```

- [ ] **Step 9: Research and write the 1929 block**

Verify each figure with WebSearch/WebFetch before writing it. Leads:
- Peak US unemployment 1933 (Lebergott series via *Historical Statistics of the United States*; note Darby's alternative treatment of relief workers if the sources disagree — cite whichever you actually read).
- US bank suspensions/failures 1930–33 (FDIC, *Historical Statistics on Banking*).
- A third toll, whichever you can source: farm foreclosure rates 1930–33 (USDA/BLS historical series) **or** the number of families on federal relief by 1933. If neither verifies, ship two tolls.
- Vignette candidate: the Bank of United States, which failed in December 1930 with several hundred thousand depositors, largely immigrant garment workers in New York — verify the depositor count and deposit total against Friedman & Schwartz, *A Monetary History*, or Wicker, *The Banking Panics of the Great Depression*. Do **not** use the jumping-brokers myth.
- Aftermath: the 1932 election and the New Deal are already implied by "The Reckoning"; the sharper aftermath point is that the Depression's political consequences ran through Europe. Link forward to the 1931 episode via `link: { href: '/episodes/german-credit-1931/', label: '…' }`.

Add to the frontmatter of `src/content/crashes/1929-wall-street.mdx`, after `phases:`, in this shape (replace every value with your verified figures and sources — curly apostrophes throughout):

```yaml
humanCost:
  lede: >-
    The Dow’s 89% fall is the number everyone remembers, but the market was the
    smaller catastrophe. What followed — three years of bank failures and debt
    deflation — put a quarter of American workers out of a job and emptied the
    savings of people who had never owned a share.
  tolls:
    - value: '24.9%'
      label: 'US unemployment at the 1933 peak, from 3.2% in 1929'
      source: 'Lebergott series, Historical Statistics of the United States'
    - value: '≈9,000'
      label: 'US banks failed, 1930–33, taking their depositors’ savings with them'
      source: 'FDIC, Historical Statistics on Banking'
  vignette:
    text: >-
      …verified account, 35–110 words, our own words…
    source: 'Friedman & Schwartz, A Monetary History of the United States'
  aftermath:
    text: >-
      …verified, 2–4 sentences…
    source: '…'
    link:
      href: '/episodes/german-credit-1931/'
      label: 'The German credit wave, 1931'
```

- [ ] **Step 10: Research and write the 1931 block**

This is the page the spec singles out. Verify:
- German registered unemployment at its 1932 peak, roughly 6 million (Statistisches Reichsamt figures, reproduced by the Bundesbank or in Feldman/James; cite what you read).
- The Nazi share of the Reichstag vote: 2.6% in May 1928, 18.3% in September 1930, 37.3% in July 1932 (official Reichstag election returns).
- A third toll if it verifies: wage and benefit cuts imposed by Brüning's emergency decrees, or the share of deposits frozen by the July 1931 bank closure.
- Vignette: the July 1931 bank holiday — depositors locked out of the Danatbank and the closed banks, foreign deposits frozen, exchange controls imposed. Documented in Ferguson & Temin, *Made in Germany*, or James, *The German Slump*.
- Aftermath: state the causal claim the way historians state it — the slump as a necessary condition for what followed, never as a slogan. Name the historian whose framing you use and whose work you actually checked. The chain of facts is: Brüning fell in May 1932, the July 1932 election made the NSDAP the largest party, Hitler was appointed Chancellor on 30 January 1933.

Same frontmatter shape as Step 9, added to `src/content/episodes/german-credit-1931.mdx` after `loop:`.

- [ ] **Step 11: Verify the whole thing**

```bash
npm test
npm run build && node scripts/check-links.mjs
```
Expected: all tests pass, build succeeds, link check reports no bad links. Then look at the two rendered pages in `npm run dev` and confirm the section reads as part of the page rather than bolted on.

- [ ] **Step 12: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost sections, with 1929 and 1931"
```

---

### Task 2: Early bubbles — tulips, Mississippi, South Sea

**Files:**
- Modify: `tests/human-cost.test.ts` (the `REQUIRED` list)
- Modify: `src/content/crashes/tulip-mania.mdx`, `src/content/crashes/mississippi-1720.mdx`, `src/content/crashes/south-sea-1720.mdx` (frontmatter)

**Interfaces:**
- Consumes: the `humanCost` frontmatter shape and `REQUIRED` list from Task 1.
- Produces: nothing new.

- [ ] **Step 1: Add the three slugs to `REQUIRED`**

```ts
const REQUIRED = [
  'crashes/1929-wall-street',
  'episodes/german-credit-1931',
  'crashes/tulip-mania',
  'crashes/mississippi-1720',
  'crashes/south-sea-1720',
];
```

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, listing the three new slugs as missing.

- [ ] **Step 3: Write the tulip block**

This is a **restraint page**. Goldgar's archival work (*Tulipmania: Money, Honor, and Knowledge in the Dutch Golden Age*, 2007) found that almost nobody was financially ruined: contracts were largely annulled or left unpaid, the courts declined to enforce them, and the damage fell on trust and reputation among a few hundred identifiable traders. The lede must say this plainly — it is the site's own argument that an asset bubble without credit burns few people. Verify with Goldgar and with Garber, *Famous First Bubbles*.

Leads to verify: the number of named traders Goldgar identified in the archives; the February 1637 Haarlem collapse; the Haarlem plague of 1636–37 (which killed a large share of the city and which Goldgar connects to the timing) — handle the plague carefully, it is context, not a toll of the bubble. Vignette candidate: Goldgar's account of a specific trader or of the Amsterdam/Haarlem contract disputes. Aftermath: none of consequence — say so; no government fell, and the Dutch Republic's economy was untouched.

- [ ] **Step 4: Write the Mississippi block**

Leads to verify (Murphy, *John Law: Economic Theorist and Policy-Maker*; Velde's work on the System; French archival accounts):
- The forced recruitment and deportation of the poor, vagrants and prisoners to Louisiana in 1719–20, and the mortality of those settlers.
- The wiping out of rentiers and note-holders by the 1720 collapse and the 1721 *visa* that repudiated much of the paper.
- Aftermath: Law fled France in December 1720; France abandoned paper money and a national bank for most of a century — a documented and consequential political outcome.

- [ ] **Step 5: Write the South Sea block**

Leads to verify (Carswell, *The South Sea Bubble*; Dale, *The First Crash*; the House of Commons Committee of Secrecy report):
- Ruined annuitants and subscribers; the scale of bankruptcies in London in 1721.
- Aftermath is unusually rich here: the parliamentary inquiry, the confiscation of the directors' estates, Chancellor of the Exchequer John Aislabie expelled from the Commons and imprisoned in the Tower, and the Bubble Act. Check any suicide claims against a named historian before using them; several are folklore.

- [ ] **Step 6: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```
Expected: pass, pass.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for the early bubbles"
```

---

### Task 3: Japan, the Nordics, Mexico

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED`)
- Modify: `src/content/crashes/japan-1990.mdx`, `src/content/crashes/nordics-1990s.mdx`, `src/content/crashes/mexico-1994.mdx`

**Interfaces:** consumes Task 1's shape; produces nothing new.

- [ ] **Step 1: Append `crashes/japan-1990`, `crashes/nordics-1990s`, `crashes/mexico-1994` to `REQUIRED`**

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, three slugs missing.

- [ ] **Step 3: Write the Japan block**

Leads to verify:
- Japan's suicide count jumped from roughly 24,000 to over 32,000 in 1998 and stayed above 30,000 for more than a decade (National Police Agency statistics); economic hardship and business failure are recorded motives in that data. Read the NPA series or a peer-reviewed paper using it before citing — and describe the association the way the literature does, without asserting a simple single cause.
- The "employment ice age" (就職氷河期) cohort who graduated into the slump and never got onto the regular-employment ladder (Japanese government labour statistics; MHLW).
- The 34 years it took the Nikkei to regain its 1989 close (February 2024) — a capital figure, but the human framing is a whole working life.
- Aftermath: the LDP lost power in 1993 for the first time since 1955.

- [ ] **Step 4: Write the Nordics block**

Leads to verify:
- Finnish unemployment rose from roughly 3% in 1990 to over 16% in 1993–94 (Statistics Finland); Swedish unemployment from under 2% to around 8%.
- The fiscal cost of the bank rescues as a share of GDP (Bank of Finland / Riksbank / Honohan-Laeven crisis database).
- Finland's suicide rate is a trap here: it peaked in 1990, *before* the worst of the slump. If you mention it, say that plainly — the honest complication is more valuable than a tidy correlation.
- Aftermath: the 1991 Finnish and 1994 Swedish elections; the Nordic model's welfare buffers are part of why the toll, though severe, did not translate into the political rupture seen elsewhere. Only claim that if you can source it.

- [ ] **Step 5: Write the Mexico block**

Leads to verify:
- The 1995 collapse in real wages, GDP (−6.2%) and the rise in poverty (World Bank, CONEVAL, or ECLAC — cite what you read).
- Vignette candidate: El Barzón, the debtors' movement of farmers, small businesses and mortgage holders whose peso debts repriced overnight; well documented in academic and press accounts.
- Aftermath: the PRI lost its congressional majority in 1997 and the presidency in 2000, ending 71 years in power. Historians tie this to the crisis as one cause among several — state it that way.

- [ ] **Step 6: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for Japan, the Nordics and Mexico"
```

---

### Task 4: Asia 1997, dot-com, the GFC, crypto

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED`)
- Modify: `src/content/crashes/asia-1997.mdx`, `src/content/crashes/dot-com-2000.mdx`, `src/content/crashes/gfc-2008.mdx`, `src/content/crashes/crypto-2022.mdx`

**Interfaces:** consumes Task 1's shape; produces nothing new.

- [ ] **Step 1: Append the four slugs to `REQUIRED`**

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, four slugs missing.

- [ ] **Step 3: Write the Asia 1997 block**

Leads to verify:
- The rise in Indonesian poverty and unemployment in 1998 (World Bank, ILO, BPS Indonesia — the estimates vary widely, so cite the source and its number rather than a round one).
- Vignette candidate: South Korea's gold-collecting campaign of January 1998, in which millions of citizens handed in personal gold — wedding rings, medals — to help repay the IMF loan. Verify the tonnage and the number of participants.
- The May 1998 Jakarta riots and the violence against ethnic Chinese Indonesians are documented by Indonesia's own Joint Fact-Finding Team; if you use them, use that report's findings and its language.
- Aftermath: Suharto resigned on 21 May 1998 after 32 years, and Thailand's government fell in November 1997. This is the clearest case in the book of a currency crisis ending a regime.

- [ ] **Step 4: Write the dot-com block**

Largely a **restraint page**, with one real exception. Verify:
- US unemployment rose only from about 3.8% in 2000 to 6.3% in 2003 — mild by the standards of every credit bust on this site.
- The exception is telecoms: hundreds of thousands of jobs went as the fibre build-out stopped (BLS industry series; verify the figure and the period).
- Retail investors carried the paper losses; there was no foreclosure wave and no banking collapse, because the bubble was financed with equity rather than credit. Say this plainly — it is the contrast the whole site is built on.
- Aftermath: Sarbanes–Oxley and the Enron/WorldCom prosecutions, not a change of government.

- [ ] **Step 5: Write the GFC block**

Leads to verify:
- US homes lost to foreclosure 2007–2015 (CoreLogic's completed-foreclosure series, or the Federal Reserve; the figures differ by definition — cite the one you read).
- US unemployment 4.4% (2007) to 10.0% (October 2009); the peak of 8.7m jobs lost (BLS).
- Spain's evictions and the PAH movement, or Greece's austerity-era health and suicide statistics (the Lancet/BMJ literature; describe the association as that literature does).
- Aftermath: governments fell across the euro periphery. Iceland and Ireland have their own episode page — link to it rather than duplicating.

- [ ] **Step 6: Write the crypto block**

Leads to verify:
- Celsius Network's bankruptcy: the amount owed to retail depositors and the number of accounts (SDNY bankruptcy filings, Judge Martin Glenn's opinions).
- Terra/Luna's May 2022 collapse and retail losses, especially in South Korea (cite an institutional estimate, not a press round number).
- Vignette candidate: the letters retail depositors filed with the Celsius bankruptcy court — a documented public record of what people lost, in their own account. Paraphrase; do not reproduce.
- Aftermath: no government fell; the consequences were criminal convictions (FTX) and regulation. Say that plainly rather than reaching.

- [ ] **Step 7: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for Asia 1997, dot-com, the GFC and crypto"
```

---

### Task 5: Episodes — Amsterdam 1763, Latin America 1825, Overend Gurney, Barings

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED`)
- Modify: `src/content/episodes/amsterdam-1763.mdx`, `src/content/episodes/latin-america-1825.mdx`, `src/content/episodes/overend-gurney-1866.mdx`, `src/content/episodes/barings-1890.mdx`

**Interfaces:** consumes Task 1's shape; produces nothing new.

- [ ] **Step 1: Append the four slugs to `REQUIRED`**

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, four slugs missing.

- [ ] **Step 3: Write the Amsterdam 1763 block**

Leads to verify (Schnabel & Shin, "Liquidity and Contagion: The Crisis of 1763"; Kindleberger):
- The number of Amsterdam, Hamburg and Berlin houses that failed in the weeks after de Neufville.
- Vignette candidate: Johann Ernst Gotzkowsky, the Berlin merchant whose own published account describes his ruin — a rare first-person record from 1763.
- Aftermath: little political consequence; the lasting change was in how the Bank of Amsterdam and the Prussian state handled the next panic.

- [ ] **Step 4: Write the Latin America 1825 block**

The Poyais vignette the spec names is this page's centrepiece. Verify against Sinclair, *The Land That Never Was*, and contemporaneous accounts: roughly 250 settlers sailed for a country that did not exist, and a large majority died of disease on the Mosquito Coast; the survivors were rescued via Belize. Confirm the numbers and state them as the sources state them.

Also verify: the scale of the 1825 London defaults, and the aftermath — Latin American states were shut out of the London market for decades, and the 1825–26 panic closed dozens of English country banks.

- [ ] **Step 5: Write the Overend Gurney block**

Leads to verify (Bank of England archives; Flandreau & Ugolini; contemporaneous press):
- The number of firms that failed after Black Friday, 11 May 1866.
- The East End distress of 1866–67: shipbuilding on the Thames collapsed after the panic, and the resulting unemployment in Poplar is documented in Poor Law records and contemporary accounts. This is the page's human toll — verify it properly.
- Aftermath: no government fell, but the Bank's conduct in 1866 is what Bagehot generalised into *Lombard Street*.

- [ ] **Step 6: Write the Barings 1890 block**

Leads to verify:
- Argentina's 1890 collapse: real wages, food prices and unemployment in Buenos Aires (della Paolera & Taylor, *Straining at the Anchor*, is the standard source).
- Aftermath, which is this page's strongest strand: the Revolución del Parque of July 1890 and President Miguel Juárez Celman's resignation in August 1890.

- [ ] **Step 7: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for the nineteenth-century episodes"
```

---

### Task 6: Episodes — 1907, LDC debt, Black Monday, the S&L crisis

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED`)
- Modify: `src/content/episodes/panic-1907.mdx`, `src/content/episodes/ldc-debt-1982.mdx`, `src/content/episodes/black-monday-1987.mdx`, `src/content/episodes/savings-and-loan.mdx`

**Interfaces:** consumes Task 1's shape; produces nothing new.

- [ ] **Step 1: Append the four slugs to `REQUIRED`**

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, four slugs missing.

- [ ] **Step 3: Write the Panic of 1907 block**

Leads to verify:
- The 1908 rise in US unemployment and the fall in industrial production (NBER historical series).
- Return migration: 1908 saw an unusually large flow of immigrants leaving the United States for Europe — documented in immigration statistics of the period. A good human figure if it verifies.
- Aftermath: the Aldrich–Vreeland Act, the National Monetary Commission, and the Federal Reserve Act of 1913.

- [ ] **Step 4: Write the LDC debt block**

This page has the largest toll on the site and the weakest current treatment. Verify:
- Latin America's "lost decade": the fall in GDP per capita and in real wages across the 1980s (ECLAC/CEPAL).
- UNICEF's *Adjustment with a Human Face* (1987) documented the effects of the adjustment programmes on child nutrition, schooling and infant mortality — a strong, citable source for a toll that is otherwise hard to quantify.
- Aftermath: debt crises ran alongside the transitions from military rule across the region, and Argentina's 1989 hyperinflation brought riots and an early handover of the presidency. Keep the causal claims as careful as the sources are.

- [ ] **Step 5: Write the Black Monday block**

The clearest **restraint page** on the site. Verify:
- No recession followed: US unemployment kept falling through 1988–89. A one-day 22.6% fall in the Dow left the real economy essentially untouched, because almost none of it was financed with bank credit.
- The toll that did land was on Wall Street itself: securities-industry job cuts through 1988 (BLS or contemporaneous NYSE figures).
- Vignette candidate: the Miami Merrill Lynch shooting of 26 October 1987, in which a ruined investor killed the branch manager — extensively reported at the time. It illustrates that "cost almost nothing" is a statement about aggregates, not about everyone. Use it only with a contemporaneous source, and write it without sensationalism.
- Aftermath: circuit breakers and the Brady Report, not a change of government.

- [ ] **Step 6: Write the S&L block**

Leads to verify:
- The Lincoln Savings vignette the spec names: roughly 23,000 customers, many of them elderly, bought uninsured American Continental Corporation bonds at Lincoln branch counters believing them to be insured deposits, and lost most of their money. Verify the count and the loss against the congressional hearings or the SEC/FDIC record.
- The total taxpayer cost of the S&L cleanup (GAO or the FDIC's *An Examination of the Banking Crises of the 1980s and Early 1990s*; figures around $124bn in direct federal cost are standard — cite the source you read).
- Aftermath: FIRREA, the Keating Five ethics investigation, and Charles Keating's conviction.

- [ ] **Step 7: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```

- [ ] **Step 8: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for 1907, LDC debt, Black Monday and the S&Ls"
```

---

### Task 7: Episodes — Iceland/Ireland, China property

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED`)
- Modify: `src/content/episodes/iceland-ireland-2008.mdx`, `src/content/episodes/china-property-2021.mdx`

**Interfaces:** consumes Task 1's shape; produces nothing new.

- [ ] **Step 1: Append the two slugs to `REQUIRED`**

- [ ] **Step 2: Run the test to verify it fails**

Run: `npm test -- human-cost`
Expected: FAIL, two slugs missing.

- [ ] **Step 3: Write the Iceland/Ireland block**

Two countries, one page, so pick the tolls that carry both. Verify:
- Iceland: the collapse of the króna and its effect on inflation-indexed and foreign-currency household mortgages; net emigration in 2009–10 (Statistics Iceland).
- Ireland: unemployment from roughly 4.5% to 15% (CSO); net emigration at its 2012 peak (CSO population and migration estimates); negative equity among mortgage holders.
- Vignette candidate: the Pots and Pans Revolution — the nightly protests outside the Althing through the winter of 2008–09 that brought down the government in January 2009.
- Aftermath, unusually strong on this page: Iceland's government fell in January 2009 and bankers were later imprisoned; Fianna Fáil, which had governed Ireland for most of its independent history, was reduced to 20 seats in the 2011 election. Verify the seat numbers.

- [ ] **Step 4: Write the China property block**

The book's epilogue, and the one page where the story is still running — write it as unfinished. Verify:
- Presold but unfinished apartments: institutional estimates run to roughly 20 million units (Nomura and others). Cite the estimate and whose it is; do not round it into a fact.
- The 2022 mortgage-payment boycotts across hundreds of stalled projects (research-house trackers and press reporting).
- Unpaid construction workers and suppliers in the Evergrande collapse.
- Youth unemployment reached 21.3% in June 2023, after which the series was suspended — the suspension is part of the story and is documented by the National Bureau of Statistics.
- Aftermath: no government fell. Keep the political strand factual and restrained; policy changed, and that is the honest end of the sentence.

- [ ] **Step 5: Verify**

```bash
npm test
npm run build && node scripts/check-links.mjs
```

- [ ] **Step 6: Commit**

```bash
git add -A
git commit -m "feat: what-it-cost for Iceland, Ireland and China"
```

---

### Task 8: Make the section mandatory, and document the method

Locks the work in: a page without a "What it cost" section can no longer build, and the About page tells readers how these figures are sourced.

**Files:**
- Modify: `tests/human-cost.test.ts` (`REQUIRED` → all 22)
- Modify: `src/content.config.ts` (drop `.optional()`)
- Modify: `src/pages/about.astro`

**Interfaces:** consumes everything above; produces nothing new.

- [ ] **Step 1: Require all 22 pages in the test**

Replace the hand-maintained list with a derived one so it can never drift:

```ts
/** Every page must carry a humanCost block (enforced in the schema too, since Task 8). */
const REQUIRED = ['crashes', 'episodes'].flatMap((collection) =>
  readdirSync(join('src/content', collection))
    .filter((f) => f.endsWith('.mdx'))
    .map((f) => `${collection}/${f.replace(/\.mdx$/, '')}`),
);
```

- [ ] **Step 2: Run the test**

Run: `npm test -- human-cost`
Expected: PASS — all 22 pages already have blocks. If any slug is reported missing, that page was skipped: go back and write it before continuing.

- [ ] **Step 3: Make the schema field required**

In `src/content.config.ts`, change the field in **both** collections from:

```ts
    humanCost: humanCost.optional(),
```

to:

```ts
    humanCost,
```

- [ ] **Step 4: Verify the build enforces it**

```bash
npm run build
```
Expected: PASS. To confirm the guard actually bites, temporarily delete the `humanCost:` block from one MDX file, run `npm run build`, confirm it fails with a Zod error naming that file, then restore the block with `git checkout -- <file>`.

- [ ] **Step 5: Add the method note to the About page**

In `src/pages/about.astro`, after the "The data" paragraph, insert:

```astro
    <h2>The human cost</h2>
    <p>
      Every page ends with what the crash cost the people who lived through it. Those
      figures follow the same rule as the charts: each one names its source, and the
      vignettes are drawn from the documented record — court filings, official statistics,
      archival research and the historians who have worked through them. Nothing in them
      is invented or dramatised. Where a crash cost people little, the page says so; the
      contrast between bubbles financed with equity and bubbles financed with credit is
      one of the book’s central claims.
    </p>
```

- [ ] **Step 6: Full verification**

```bash
npm test
npm run build && node scripts/check-links.mjs
```
Then run `npm run dev` and read three finished pages end to end — one flagship, one episode, and one restraint page (Black Monday or tulips) — checking that the section reads as part of the page, that no straight quotes survived, and that the tolls wrap properly at narrow widths.

- [ ] **Step 7: Commit**

```bash
git add -A
git commit -m "feat: require what-it-cost on every page, document the method"
```

---

## Review and merge

After Task 8, run the whole-branch review (`superpowers:requesting-code-review`), fix the Important findings, then merge to `main` and push — merging publishes the site publicly, so it is the user's call to authorise. Watch the Actions run and verify the live pages at https://www.pratyaksha.in/boom-and-bust/ rather than only in the local build.
