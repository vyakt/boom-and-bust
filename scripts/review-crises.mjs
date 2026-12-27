// Run after npm run build. Keep this local index outside the GitHub Pages artifact.
import { readFileSync, mkdirSync, writeFileSync, symlinkSync, existsSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { parse } from 'yaml';

const out = resolve(tmpdir(), 'asia-preview');
mkdirSync(out, { recursive: true });
const mount = resolve(out, 'boom-and-bust');
if (!existsSync(mount)) symlinkSync(resolve('dist'), mount, 'dir');
if (realpathSync(mount) !== realpathSync('dist'))
  throw new Error('Preview directory belongs to another checkout');
const escape = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
const expansion = process.argv.includes('--atlas-40');
const sections = [];
let count = 0;
for (const line of readFileSync(expansion ? 'docs/atlas-40.md' : 'docs/crisis-review.md', 'utf8').split('\n')) {
  if (line.startsWith('### ')) sections.push('<h2>' + escape(line.slice(4)) + '</h2>');
  const path = line.match(/\.\.\/src\/content\/((?:crashes|episodes)\/[\w-]+)\.mdx/)?.[1];
  if (!path) continue;
  const { title, years } = parse(readFileSync('src/content/' + path + '.mdx', 'utf8').split('---\n')[1]);
  const page = readFileSync('dist/' + path + '/index.html', 'utf8');
  const decision = page.match(/id="decision-title"[^>]*>([^<]+)/)?.[1];
  if (!decision) throw new Error('Rebuild ' + path);
  const href = '/boom-and-bust/' + path + '/';
  sections.push(`<article><div><a href="${href}">${escape(title)}</a> <small>${escape(String(years))}</small></div>
    <a href="${href}#decision">${decision} ↗</a></article>`);
  count++;
}
if (count !== (expansion ? 17 : 21)) throw new Error('Incomplete story list');
writeFileSync(
  resolve(out, expansion ? 'atlas-40.html' : 'index.html'),
  `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex"><title>Boom &amp; Bust · Editorial review</title>
<style>
body{background:#f4efe6;color:#1a1712;font:18px/1.5 Georgia,serif;margin:3rem auto;max-width:960px;padding:0 1.15rem}
header{border-top:4px double #b98c3a;padding-top:1.1rem}
header small{letter-spacing:.16em;text-transform:uppercase;color:#8a2e2e;font-size:.8rem}
h1,h2{line-height:1.15}h1{font-size:clamp(2.4rem,7vw,4.2rem);margin:.6rem 0}
h2{font-size:1.45rem;margin:2.4rem 0 .6rem}
article{border-top:1px solid #b8aa93;padding:.75rem 0;display:grid;grid-template-columns:1fr 1fr;gap:1rem}
article a{color:#2e4a3d;text-underline-offset:4px}article div a{font-weight:bold;color:#8a2e2e}
small{color:#62594e;white-space:nowrap}a:hover{color:#1a1712}
@media(max-width:700px){article{grid-template-columns:1fr;gap:.3rem}}
</style><main><header><small>Local review · ${count} drafts</small><h1>Boom &amp; Bust</h1>
<p>Choose a story to read from the beginning or select an experiment to try the new choices.</p></header>
${sections.join('\n')}</main></html>`,
);
console.log('python3 -m http.server 4936 --bind 127.0.0.1 --directory ' + out);
