// The parent site serves the shared public verification file at /indexnow.txt.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import config from '../astro.config.mjs';

const root = new URL(config.base + '/', config.site);
const xml = readFileSync('dist/sitemap.xml', 'utf8');
const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1].replaceAll('&amp;', '&'));
const args = process.argv.slice(2);
const selected = args.filter(arg => arg !== '--submit');
const urlList = selected.length ? [...new Set(selected.map(path => new URL(path, root).href))] : urls;
assert(urlList.length && urlList.every(url => url.startsWith(root.href) && urls.includes(url)));
if (!args.includes('--submit')) {
  console.log('Dry run. No URLs submitted.', urlList);
} else {
  const get = async url => {
    const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
    assert(response.ok, url.href);
    return response.text();
  };
  const keyLocation = new URL('/indexnow.txt', root);
  const key = (await get(keyLocation)).trim();
  assert.match(key, /^[a-zA-Z0-9-]{8,128}$/);
  assert.equal(await get(new URL('sitemap.xml', root)), xml, 'Check the live deployment first');
  const response = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ host: root.host, key, keyLocation, urlList }),
    signal: AbortSignal.timeout(30000),
  });
  assert([200, 202].includes(response.status), `IndexNow HTTP ${response.status}: ${await response.text()}`);
  console.log(`IndexNow HTTP ${response.status} for ${urlList.length} URLs. Indexing is unconfirmed.`);
}
