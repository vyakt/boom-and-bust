import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

const dist = 'dist';
// Built links carry the deployment base path; dist/ does not nest under it.
const base = (readFileSync('astro.config.mjs', 'utf8').match(/base:\s*'([^']*)'/)?.[1] ?? '').replace(/\/$/, '');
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
    if (base && !href.startsWith(base)) {
      console.error(`${file}: internal link missing base path ${base}: ${href}`);
      bad++;
      continue;
    }
    const rel = base ? href.slice(base.length) || '/' : href;
    const asPage = join(dist, rel, 'index.html');
    const asFile = join(dist, rel);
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
