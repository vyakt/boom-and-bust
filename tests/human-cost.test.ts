import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'yaml';
import { describe, expect, test } from 'vitest';

/** Pages that must carry a humanCost block. Each content task appends its slugs. */
const REQUIRED = [
  'crashes/1929-wall-street',
  'episodes/german-credit-1931',
  'crashes/tulip-mania',
  'crashes/mississippi-1720',
  'crashes/south-sea-1720',
  'crashes/japan-1990',
  'crashes/nordics-1990s',
  'crashes/mexico-1994',
  'crashes/asia-1997',
  'crashes/dot-com-2000',
  'crashes/gfc-2008',
  'crashes/crypto-2022',
  'episodes/amsterdam-1763',
  'episodes/latin-america-1825',
  'episodes/overend-gurney-1866',
  'episodes/barings-1890',
  'episodes/panic-1907',
  'episodes/ldc-debt-1982',
  'episodes/black-monday-1987',
  'episodes/savings-and-loan',
  'episodes/iceland-ireland-2008',
  'episodes/china-property-2021',
];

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

/** Prose is measured in words; sentence splitting trips over U.S., p.p. and 8th ed. */
function words(text: string): number {
  return text.trim().split(/\s+/).filter(Boolean).length;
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

    test(`${page.id}: lede is real prose, 80-600 characters`, () => {
      const lede = hc.lede ?? '';
      const size = `${page.id}: humanCost.lede is ${lede.length} characters, wanted 80-600`;
      expect(lede, `${page.id}: humanCost.lede is empty`).toMatch(/\S/);
      expect(lede.length, size).toBeGreaterThan(80);
      expect(lede.length, size).toBeLessThanOrEqual(600);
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
      for (const [field, c] of [
        ['vignette', hc.vignette],
        ['aftermath', hc.aftermath],
      ] as const) {
        if (!c) continue;
        expect(c.text ?? '', `${page.id}: humanCost.${field}.text is empty`).toMatch(/\S/);
        expect(
          (c.source ?? '').length,
          `${page.id}: humanCost.${field}.source is not a citation`,
        ).toBeGreaterThan(8);
        if (c.link) {
          expect(
            c.link.href ?? '',
            `${page.id}: humanCost.${field}.link.href is not a site route`,
          ).toMatch(/^\/(crashes|episodes|pattern)\//);
          expect(c.link.label ?? '', `${page.id}: humanCost.${field}.link.label is empty`).toMatch(
            /\S/,
          );
        }
      }
    });

    // The spec asks for 40-90 words; the band is a guard against gross drift.
    test(`${page.id}: vignette runs 35-110 words`, () => {
      if (!hc.vignette?.text) return;
      const n = words(hc.vignette.text);
      expect(n, `${page.id}: humanCost.vignette.text is ${n} words, wanted 35-110`).toBeGreaterThanOrEqual(
        35,
      );
      expect(n, `${page.id}: humanCost.vignette.text is ${n} words, wanted 35-110`).toBeLessThanOrEqual(
        110,
      );
    });

    test(`${page.id}: aftermath is at most 700 characters`, () => {
      if (!hc.aftermath?.text) return;
      const n = hc.aftermath.text.length;
      expect(
        n,
        `${page.id}: humanCost.aftermath.text is ${n} characters, wanted at most 700 (2-4 sentences)`,
      ).toBeLessThanOrEqual(700);
    });

    test(`${page.id}: typography is curly (frontmatter is not auto-curled)`, () => {
      for (const s of strings(hc)) {
        expect(s).not.toMatch(/['"]/);
      }
    });
  }
});
