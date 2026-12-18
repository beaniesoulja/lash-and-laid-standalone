import assert from 'node:assert/strict';
import { readFileSync, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { blogPosts } from '../content/blog-posts.mjs';
import { blogPosts as blogPostsAr } from '../content/blog-posts.ar.mjs';
const root = fileURLToPath(new URL('../public/', import.meta.url));
const baseRoutes = ['/', '/hair-services/', '/lash-extensions/', '/wig-customization/', '/booking/', '/contact/'];
const blogRoutes = ['/blog/', ...new Set([...blogPosts, ...blogPostsAr].map(post => `/blog/${post.slug}/`))];
const routes = [...baseRoutes, ...blogRoutes].flatMap(route => [route, `/ar${route}`]);
const read = route => readFileSync(join(root, route, 'index.html'), 'utf8');
const home = read('/');
const homeAr = read('/ar/');
for (const [language, html] of [['English', home], ['Arabic', homeAr]]) {
  const business = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)]
    .map(match => JSON.parse(match[1]))
    .find(block => block['@type'] === 'BeautySalon');
  assert.ok(business, `${language} homepage: BeautySalon schema exists`);
  assert.ok(business.alternateName.includes('لاش أند ليد') && business.alternateName.includes('لاش اند ليد'), `${language} homepage: Arabic brand aliases`);
}
const hairPage = read('/hair-services/');
assert.ok(hairPage.includes('id="frontal-or-closure"'), 'Hair guide is present');
assert.ok(!home.includes('/assets/frontal-closure-guide/'), 'Guide images are not added to homepage payload');
for (let slide = 1; slide <= 6; slide++) {
  const imageName = slide === 1 ? 'slide-1-clean.webp' : `slide-${slide}.webp`;
  assert.ok(hairPage.includes(`href="/assets/frontal-closure-guide/${imageName}"`), `Guide slide ${slide} available at full size`);
  assert.ok(hairPage.includes(`src="/assets/frontal-closure-guide/${imageName}"`), `Guide slide ${slide} displayed`);
  const imagePath = join(root, 'assets', 'frontal-closure-guide', imageName);
  assert.ok(existsSync(imagePath), `${imageName} exists`);
  assert.ok(statSync(imagePath).size < 150 * 1024, `${imageName} is optimised under 150 KB`);
}
assert.ok(!hairPage.includes('/assets/frontal-closure-guide/slide-1.png'), 'Original contact-strip cover is not displayed or linked');
assert.ok(!hairPage.includes('/assets/frontal-closure-guide/slide-1-clean.png'), 'Unoptimised cover PNG is not referenced');
const hairServices = ['Frontal Installation', 'Wig Revamping', 'Wig Styling', 'Wig Customization', 'Glueless Frontal Installation', 'Wig Maintenance'];
const lashServices = ['Lash Extension', 'Lash Refill', 'Lash Removal', 'Strip Lash Application'];
for (const [route, services] of [['/', [...hairServices, ...lashServices]], ['/hair-services/', hairServices], ['/lash-extensions/', lashServices]]) {
  const html = read(route);
  for (const service of services) assert.ok(html.includes(`<li>${service}</li>`), `${route}: lists ${service}`);
}
const dialog = html => html.match(/<dialog class="booking-dialog"[\s\S]*?<\/dialog>/)[0];
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const titles = new Set();
for (const route of routes) {
  const html = read(route);
  const isArabic = route.startsWith('/ar/');
  const englishRoute = isArabic ? route.slice(3) : route;
  if (isArabic) assert.ok(html.includes('<html lang="ar" dir="rtl">'), `${route}: Arabic document direction`);
  else assert.ok(html.includes('<html lang="en"'), `${route}: English document language`);
  assert.equal((html.match(/<h1\b/g) || []).length, 1, `${route}: one h1`);
  assert.ok(html.includes(`<link rel="canonical" href="https://www.lashandlaid.com${route}">`));
  assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="https://www.lashandlaid.com${englishRoute}">`), `${route}: en hreflang`);
  assert.ok(html.includes(`<link rel="alternate" hreflang="ar" href="https://www.lashandlaid.com/ar${englishRoute}">`), `${route}: ar hreflang`);
  assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="https://www.lashandlaid.com${englishRoute}">`), `${route}: x-default hreflang`);
  const languageSwitch = html.match(/<a\b[^>]*\bdata-lang-switch\b[^>]*>/)?.[0];
  assert.ok(languageSwitch, `${route}: visible language switch`);
  assert.ok(languageSwitch.includes(`href="${isArabic ? englishRoute : `/ar${englishRoute}`}"`), `${route}: language switch targets its counterpart`);
  assert.ok(sitemap.includes(`<loc>https://www.lashandlaid.com${route}</loc>`));
  const title = html.match(/<title>(.*?)<\/title>/)[1];
  assert.ok(!titles.has(title), `${route}: unique title`); titles.add(title);
  for (const block of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) JSON.parse(block[1]);
  assert.equal(dialog(html), dialog(isArabic ? homeAr : home), `${route}: unchanged shared booking form`);
  assert.ok(!html.includes('LashAndLaidBookingsBot'), 'No customer links to staff bot');
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const target = match[1];
    if (!target.startsWith('/') && !target.startsWith('#')) continue;
    const url = new URL(target, `https://www.lashandlaid.com${route}`);
    const file = join(root, url.pathname, url.pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(existsSync(file), `${route}: link exists ${target}`);
    if (url.hash) {
      const destination = readFileSync(file, 'utf8');
      assert.ok(destination.includes(`id="${url.hash.slice(1)}"`), `${route}: anchor exists ${target}`);
    }
  }
}
if (process.env.PREVIEW_ORIGIN) {
  for (const route of routes) {
    const response = await fetch(`${process.env.PREVIEW_ORIGIN}${route}`);
    assert.equal(response.status, 200, route);
    assert.ok((await response.text()).includes('<h1'));
  }
  const missing = await fetch(`${process.env.PREVIEW_ORIGIN}/not-a-real-page`);
  assert.equal(missing.status, 404);
  assert.ok((await missing.text()).includes('noindex'));
  const redirect = await fetch(`${process.env.PREVIEW_ORIGIN}/hair-services?utm_source=test`, {redirect:'manual'});
  assert.ok([301, 308].includes(redirect.status), 'slashless URL permanently redirects');
  assert.equal(redirect.headers.get('location'), '/hair-services/?utm_source=test');
  const redirectAr = await fetch(`${process.env.PREVIEW_ORIGIN}/ar/hair-services?utm_source=test`, {redirect:'manual'});
  assert.ok([301, 308].includes(redirectAr.status), 'slashless Arabic URL permanently redirects');
  assert.equal(redirectAr.headers.get('location'), '/ar/hair-services/?utm_source=test');
}
console.log(`PASS: ${routes.length} bilingual canonical pages, unique titles, hreflang, JSON-LD, sitemap, local links and unchanged booking forms.`);

for (const route of routes) {
  const page = read(route);
  const isArabic = route.startsWith('/ar/');
  assert.match(page, /data-booking-endpoint="\/api\/submit-booking"/, "same-origin Cloudflare booking endpoint");
  assert.match(page, /<input[^>]*name="email"[^>]*required/, "email is required on every page");
  assert.doesNotMatch(page, /Email (?:address \(optional\)|is optional)/, "email is never described as optional");
  assert.doesNotMatch(page, /xdjajqohyikwnfcqroyy\.supabase\.co/, "no legacy backend dependency in page");
  assert.ok(page.includes(`<input type="hidden" name="language" value="${isArabic ? 'ar' : 'en'}">`), `${route}: booking language follows page language`);
  assert.ok(page.includes('data-date-picker') && page.includes('id="bookingDateDisplay"') && page.includes('data-calendar-title'), `${route}: localized booking calendar is present`);
  assert.match(page, /<input id="bookingDateDisplay"[^>]*required/, `${route}: date selection is required`);
  assert.doesNotMatch(page, /type="date"/, `${route}: no browser-locale native date input`);
}
