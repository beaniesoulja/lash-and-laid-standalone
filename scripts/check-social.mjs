import assert from 'node:assert/strict';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const origin = 'https://www.lashandlaid.com';
const decode = value => value.replaceAll('&amp;', '&').replaceAll('&quot;', '"').replaceAll('&#39;', "'").replaceAll('&lt;', '<').replaceAll('&gt;', '>');

function metaTags(html) {
  const map = new Map();
  for (const match of html.matchAll(/<meta\b[^>]*>/gi)) {
    const tag = match[0];
    const key = tag.match(/\b(?:property|name)="([^"]+)"/)?.[1];
    const value = tag.match(/\bcontent="([^"]*)"/)?.[1];
    if (!key) continue;
    assert.ok(!map.has(key), `duplicate meta ${key}`);
    map.set(key, decode(value ?? ''));
  }
  return map;
}

function jpegDimensions(buffer) {
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) { offset += 1; continue; }
    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9 || (marker >= 0xd0 && marker <= 0xd7)) { offset += 2; continue; }
    const length = buffer.readUInt16BE(offset + 2);
    if ([0xc0, 0xc1, 0xc2, 0xc3, 0xc5, 0xc6, 0xc7, 0xc9, 0xca, 0xcb, 0xcd, 0xce, 0xcf].includes(marker)) {
      return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    }
    offset += 2 + length;
  }
  throw new Error('JPEG dimensions not found');
}

const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const urls = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]);
assert.equal(urls.length, 22, '22 indexable pages');
const seenImages = new Set();

for (const url of urls) {
  const path = new URL(url).pathname;
  const html = readFileSync(join(root, path, 'index.html'), 'utf8');
  const meta = metaTags(html);
  const title = decode(html.match(/<title>([\s\S]*?)<\/title>/)[1]);
  const description = decode(html.match(/<meta name="description" content="([^"]*)">/)[1]);
  const canonical = html.match(/<link rel="canonical" href="([^"]+)">/)[1];
  const image = meta.get('og:image');
  const isArabic = path.startsWith('/ar/');
  const isArticle = /^(\/ar)?\/blog\/[^/]+\/$/.test(path);

  assert.equal(meta.get('og:title'), title, `${path}: OG title matches title`);
  assert.equal(meta.get('twitter:title'), title, `${path}: Twitter title matches title`);
  assert.equal(meta.get('og:description'), description, `${path}: OG description matches description`);
  assert.equal(meta.get('twitter:description'), description, `${path}: Twitter description matches description`);
  assert.equal(meta.get('og:url'), canonical, `${path}: OG URL matches canonical`);
  assert.equal(meta.get('og:type'), isArticle ? 'article' : 'website', `${path}: OG type`);
  assert.equal(meta.get('twitter:card'), 'summary_large_image', `${path}: large Twitter card`);
  assert.equal(meta.get('og:locale'), isArabic ? 'ar_EG' : 'en_US', `${path}: OG locale`);
  assert.equal(meta.get('og:locale:alternate'), isArabic ? 'en_US' : 'ar_EG', `${path}: alternate OG locale`);

  assert.match(image, /^https:\/\/www\.lashandlaid\.com\/assets\/social\/lash-laid-[a-z]+-og\.jpg$/, `${path}: JPEG social image`);
  for (const key of ['og:image:url', 'og:image:secure_url']) assert.equal(meta.get(key), image, `${path}: ${key}`);
  assert.equal(meta.get('og:image:type'), 'image/jpeg', `${path}: image type`);
  assert.equal(meta.get('og:image:width'), '1200', `${path}: image width`);
  assert.equal(meta.get('og:image:height'), '630', `${path}: image height`);
  assert.ok((meta.get('og:image:alt') || '').length > 10, `${path}: image alt`);
  assert.equal(meta.get('twitter:image'), image, `${path}: Twitter image`);
  assert.equal(meta.get('twitter:image:alt'), meta.get('og:image:alt'), `${path}: Twitter image alt`);

  if (isArticle) assert.ok(meta.get('article:published_time'), `${path}: article date`);

  const imageFile = join(root, new URL(image).pathname);
  assert.ok(existsSync(imageFile), `${path}: social image file exists`);
  const bytes = readFileSync(imageFile);
  assert.deepEqual([...bytes.subarray(0, 3)], [0xff, 0xd8, 0xff], `${path}: JPEG signature`);
  assert.ok(statSync(imageFile).size < 300 * 1024, `${path}: social image under 300 KB`);
  assert.deepEqual(jpegDimensions(bytes), { width: 1200, height: 630 }, `${path}: actual image dimensions`);
  seenImages.add(image);
}

assert.equal(seenImages.size, 5, 'five social images cover every page');
console.log(`PASS: ${urls.length} pages have complete Open Graph/Twitter previews with 1200x630 JPEG cards under 300 KB.`);
