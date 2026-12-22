import { createHash } from 'node:crypto';
import assert from 'node:assert/strict';
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { parse } from 'parse5';
import { socialCard } from './social-card.mjs';
import config from '../astro.config.mjs';

const root = new URL(config.base + '/', config.site);
// Discover the shared atlas chunks at build time so the browser can fetch
// them alongside the entry module instead of waiting for its imports.
const chunks = readdirSync('dist/_astro');
for (const page of ['index.html', 'embed/index.html', 'contagion/index.html']) {
  const path = join('dist', page);
  const html = readFileSync(path, 'utf8');
  const entries = chunks.filter(name => name.endsWith('.js') && html.includes('/_astro/' + name));
  const modules = entries.map(name => readFileSync(join('dist/_astro', name), 'utf8'));
  const hints = chunks
    .filter(name => /^(atlas|analytics)\.[\w-]+\.js$/.test(name))
    .filter(name => modules.some(code => code.includes('./' + name)) && !html.includes('/_astro/' + name))
    .map(name => `<link rel="modulepreload" href="${root.pathname}_astro/${name}">`)
    .join('');
  if (hints) writeFileSync(path, html.replace('</head>', hints + '</head>'));
}
const locations = [];
const storyImages = new Set();
const unique = { title: new Set(), description: new Set(), image: new Set() };
mkdirSync('dist/social', { recursive: true });
for (const file of readdirSync('dist', { recursive: true }).sort()) {
  if (!file.endsWith('index.html')) continue;
  const doc = parse(readFileSync(join('dist', file), 'utf8'));
  const html = doc.childNodes.find(n => n.tagName === 'html');
  const head = html.childNodes.find(n => n.tagName === 'head').childNodes;
  const body = html.childNodes.find(n => n.tagName === 'body');
  const attr = (node, name) => node.attrs?.find(a => a.name === name)?.value;
  const tags = Object.fromEntries(head.filter(n => n.tagName === 'meta')
    .map(n => [attr(n, 'property') ?? attr(n, 'name'), attr(n, 'content')]));
  const canonical = attr(head.find(n => attr(n, 'rel') === 'canonical'), 'href');
  const trackers = head.filter(n => n.tagName === 'script' && attr(n, 'data-website-id'));
  // The small homepage iframe is an alternate view of the atlas.
  if (file.replaceAll('\\', '/') === 'embed/index.html') {
    assert.equal(trackers.length, 0, file);
    assert.equal(tags.robots, 'noindex');
    assert.equal(canonical, root.href);
    continue;
  }
  assert.equal(trackers.length, 1, file);
  assert.equal(attr(trackers[0], 'data-exclude-search'), 'true', file);
  assert.equal(attr(trackers[0], 'data-exclude-hash'), 'true', file);
  const expected = new URL(file.replaceAll('\\', '/').slice(0, -'index.html'.length), root).href;
  assert.equal(canonical, expected, file);
  locations.push(canonical);
  const title = head.find(n => n.tagName === 'title').childNodes[0].value;
  const description = tags.description, image = tags['og:image'];
  for (const [key, value] of Object.entries({ title, description, image })) {
    assert(value && !unique[key].has(value), 'Missing or duplicate ' + key + ' on ' + file);
    unique[key].add(value);
    assert.equal(tags['og:' + key], value, file);
    assert.equal(tags['twitter:' + key], value, file);
  }
  assert.equal(tags['og:url'], canonical);
  assert.equal(tags['twitter:card'], 'summary_large_image');
  const json = head.find(n => attr(n, 'type') === 'application/ld+json').childNodes[0].value;
  const [page, trail] = JSON.parse(json)['@graph'];
  assert.equal(page.url, canonical);
  assert.equal(page.image, image);
  assert.equal(page.description, description);
  assert.equal(page.author.name, tags.author);
  assert.equal(page.author.url, 'https://github.com/oldmonkABA');
  assert(!page.publisher);
  if (canonical !== root.href) assert.equal(trail.itemListElement.at(-1).item, canonical);
  if (/^(crashes|episodes)[/\\]/.test(file)) assert.equal(page['@type'], 'Article');
  assert(image.startsWith(root.href + 'social/'));
  const name = image.slice(root.href.length);
  assert.match(name, /^social\/[a-z0-9-]+\.png$/);
  const png = socialCard(page, attr(body, 'data-years'));
  assert.equal(png.readUInt32BE(16), 1200);
  assert.equal(png.readUInt32BE(20), 630);
  if (page['@type'] === 'Article') {
    const digest = createHash('sha256').update(png).digest('hex');
    assert(!storyImages.has(digest), 'Duplicate story preview on ' + file);
    storyImages.add(digest);
    assert.equal(tags['og:image:alt'], title, file);
    assert.equal(tags['twitter:image:alt'], title, file);
  }
  writeFileSync(join('dist', name), png);
}
assert(locations.includes(root.href));
const entries = locations.map(loc => '  <url><loc>' + loc.replaceAll('&', '&amp;') + '</loc></url>');
writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.join('\n')}
</urlset>
`);
console.log(`Checked ${locations.length} canonicals, previews and sitemap entries, including ${storyImages.size} distinct story images.`);
