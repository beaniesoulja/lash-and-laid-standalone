import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
if (!urls.length || urls.some(url => !url.startsWith('https://www.lashandlaid.com/'))) {
  throw new Error('IndexNow: refusing to submit unexpected or non-production sitemap URLs');
}
const keyFile = readdirSync(root).find(name => /^[a-f0-9]{32}\.txt$/.test(name));
if (!keyFile) throw new Error('IndexNow: no 32-character hex key file found in public/');
const key = readFileSync(join(root, keyFile), 'utf8').trim();
const host = 'www.lashandlaid.com';
const endpoint = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';
const response = await fetch(endpoint, {
  method: 'POST',
  headers: { 'Content-Type': 'application/json; charset=utf-8' },
  body: JSON.stringify({ host, key, keyLocation: `https://${host}/${keyFile}`, urlList: urls })
});
console.log(`IndexNow ${endpoint}: HTTP ${response.status} ${response.statusText}; submitted ${urls.length} URLs; key file ${keyFile}`);
if (![200, 202].includes(response.status)) {
  console.error((await response.text()).slice(0, 800));
  process.exit(1);
}
