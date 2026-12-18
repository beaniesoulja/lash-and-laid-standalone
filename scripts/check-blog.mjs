import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { blogPosts as blogPostsEn, blogIntro as blogIntroEn } from '../content/blog-posts.mjs';
import { blogPosts as blogPostsAr, blogIntro as blogIntroAr } from '../content/blog-posts.ar.mjs';

const root = fileURLToPath(new URL('../public/', import.meta.url));
const origin = 'https://www.lashandlaid.com';
const locales = [
  { locale: 'en', posts: blogPostsEn, intro: blogIntroEn, htmlLang: 'en', prefix: '' },
  { locale: 'ar', posts: blogPostsAr, intro: blogIntroAr, htmlLang: 'ar', prefix: '/ar' }
];
const keys = ['slug', 'title', 'seoTitle', 'description', 'excerpt', 'category', 'publishedAt', 'updatedAt', 'image', 'imageAlt', 'keyTakeaways', 'body'];
const escapeHtml = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');
const readPage = (locale, route) => readFileSync(join(root, locale === 'ar' ? 'ar' : '', route, 'index.html'), 'utf8');
const checkLinks = (html, url, label) => {
  for (const match of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
    const raw = match[1];
    if (raw.startsWith('#')) {
      assert.ok(html.includes(`id="${raw.slice(1)}"`), `${label}: anchor ${raw} exists`);
      continue;
    }
    if (!raw.startsWith('/')) continue;
    const target = new URL(raw, url);
    const pathname = decodeURIComponent(target.pathname);
    const file = join(root, pathname, pathname.endsWith('/') ? 'index.html' : '');
    assert.ok(existsSync(file), `${label}: linked file exists ${raw}`);
    if (target.hash) {
      assert.ok(readFileSync(file, 'utf8').includes(`id="${decodeURIComponent(target.hash.slice(1))}"`), `${label}: linked anchor exists ${raw}`);
    }
  }
};

assert.equal(blogPostsEn.length, 4, 'four launch articles');
assert.deepEqual(blogPostsEn.map(post => post.slug), blogPostsAr.map(post => post.slug), 'same English and Arabic slugs');
assert.equal(new Set(blogPostsEn.map(post => post.slug)).size, blogPostsEn.length, 'unique slugs');

for (const { locale, posts, intro } of locales) {
  assert.ok(intro.title.trim() && intro.description.trim(), `${locale}: blog index metadata`);
  for (const post of posts) {
    assert.deepEqual(Object.keys(post), keys, `${post.slug}: field shape`);
    assert.match(post.slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/, `${post.slug}: kebab-case slug`);
    assert.ok(post.title.trim() && post.seoTitle.trim() && post.description.trim() && post.excerpt.trim(), `${post.slug}: metadata`);
    assert.ok(post.description.length >= 100 && post.description.length <= 180, `${post.slug}: description length`);
    assert.ok(post.body.length > 1000, `${post.slug}: substantive body`);
    assert.ok(post.body.includes('<h2 id='), `${post.slug}: section headings`);
    assert.ok(!/<h1\b/i.test(post.body), `${post.slug}: no nested h1`);
    assert.ok(!post.body.includes('—'), `${post.slug}: no em dashes`);
    assert.ok(existsSync(join(root, 'assets', post.image)), `${post.slug}: image exists`);
    assert.ok(post.keyTakeaways.length >= 3, `${post.slug}: key takeaways`);
    if (locale === 'ar') assert.ok(/[\u0600-\u06FF]/.test(post.title + post.excerpt + post.body), `${post.slug}: Arabic copy`);
    assert.ok(/[\u0600-\u06FF]/.test(post.title) === (locale === 'ar'), `${post.slug}: locale language in title`);
  }
}

const allSiteRoutes = ['/', '/hair-services/', '/lash-extensions/', '/wig-customization/', '/booking/', '/contact/', '/blog/', ...blogPostsEn.map(post => `/blog/${post.slug}/`)];
const sitemap = readFileSync(join(root, 'sitemap.xml'), 'utf8');
const locs = new Set([...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(match => match[1]));
assert.equal(locs.size, allSiteRoutes.length * 2, 'sitemap contains both languages');
for (const route of allSiteRoutes) {
  assert.ok(locs.has(`${origin}${route}`), `sitemap: ${route}`);
  assert.ok(locs.has(`${origin}/ar${route}`), `sitemap: /ar${route}`);
}
assert.match(readFileSync(join(root, 'robots.txt'), 'utf8'), /Sitemap: https:\/\/www\.lashandlaid\.com\/sitemap\.xml/);

for (const { locale, posts, intro, htmlLang, prefix } of locales) {
  const indexUrl = `${origin}${prefix}/blog/`;
  const index = readPage(locale, '/blog/');
  assert.ok(index.includes(`<html lang="${htmlLang}"${locale === 'ar' ? ' dir="rtl"' : ''}>`), `${locale}: index document language`);
  assert.equal((index.match(/<h1\b/g) || []).length, 1, `${locale}: index has one h1`);
  assert.ok(index.includes(`<title>${escapeHtml(intro.title)}</title>`), `${locale}: index title`);
  assert.ok(index.includes(`<meta name="description" content="${escapeHtml(intro.description)}">`), `${locale}: index description`);
  assert.ok(index.includes(`<link rel="canonical" href="${indexUrl}">`), `${locale}: index canonical`);
  assert.ok(index.includes(`<link rel="alternate" hreflang="en" href="${origin}/blog/">`), `${locale}: index en alternate`);
  assert.ok(index.includes(`<link rel="alternate" hreflang="ar" href="${origin}/ar/blog/">`), `${locale}: index ar alternate`);
  assert.ok(index.includes(`<link rel="alternate" hreflang="x-default" href="${origin}/blog/">`), `${locale}: index x-default`);
  assert.equal(locale === 'ar', index.includes('/rtl.css'), `${locale}: RTL stylesheet only on Arabic`);
  checkLinks(index, indexUrl, `${locale} blog index`);

  const indexSchema = JSON.parse(index.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
  const blogNode = indexSchema['@graph'].find(node => node['@type'] === 'Blog');
  assert.ok(blogNode, `${locale}: Blog schema`);
  assert.equal(blogNode.blogPost.length, posts.length, `${locale}: index lists all posts in schema`);
  for (const post of posts) {
    const path = `${prefix}/blog/${post.slug}/`;
    const url = `${origin}${path}`;
    assert.ok(index.includes(`href="${path}"`), `${locale}: card links ${path}`);
    const html = readPage(locale, `/blog/${post.slug}/`);
    const title = escapeHtml(post.seoTitle);
    assert.ok(html.includes(`<html lang="${htmlLang}"${locale === 'ar' ? ' dir="rtl"' : ''}>`), `${post.slug}: document language`);
    assert.equal((html.match(/<h1\b/g) || []).length, 1, `${post.slug}: one h1`);
    assert.ok(html.includes(`<h1>${escapeHtml(post.title)}</h1>`), `${post.slug}: h1 matches content`);
    assert.ok(html.includes(`<title>${title}</title>`), `${post.slug}: title`);
    assert.ok(html.includes(`<meta name="description" content="${escapeHtml(post.description)}">`), `${post.slug}: description`);
    assert.ok(html.includes(`<link rel="canonical" href="${url}">`), `${post.slug}: canonical`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="en" href="${origin}/blog/${post.slug}/">`), `${post.slug}: en alternate`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="ar" href="${origin}/ar/blog/${post.slug}/">`), `${post.slug}: ar alternate`);
    assert.ok(html.includes(`<link rel="alternate" hreflang="x-default" href="${origin}/blog/${post.slug}/">`), `${post.slug}: x-default alternate`);
    assert.equal(locale === 'ar', html.includes('/rtl.css'), `${post.slug}: RTL stylesheet only on Arabic`);
    assert.ok(html.includes(`<meta property="article:published_time" content="${post.publishedAt}">`), `${post.slug}: published meta`);
    checkLinks(html, url, `${locale} ${post.slug}`);

    const blocks = [...html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)].map(match => JSON.parse(match[1]));
    const graph = blocks.flatMap(block => block['@graph'] || [block]);
    const article = graph.find(node => node['@type'] === 'BlogPosting');
    assert.ok(article, `${post.slug}: BlogPosting schema`);
    assert.equal(article.headline, post.title, `${post.slug}: schema headline`);
    assert.equal(article.description, post.description, `${post.slug}: schema description`);
    assert.equal(article.datePublished, post.publishedAt, `${post.slug}: schema datePublished`);
    assert.equal(article.dateModified, post.updatedAt, `${post.slug}: schema dateModified`);
    assert.equal(article.inLanguage, locale, `${post.slug}: schema language`);
    assert.equal(article.image.url, `${origin}/assets/${post.image}`, `${post.slug}: schema image`);
    assert.ok(article.author?.name && article.publisher?.name && article.publisher?.logo?.url, `${post.slug}: schema author and publisher`);
    assert.ok(article.wordCount > 500, `${post.slug}: schema wordCount`);
    assert.equal(article.mainEntityOfPage['@id'], `${url}#webpage`, `${post.slug}: schema webpage`);
    assert.ok(graph.some(node => node['@type'] === 'BreadcrumbList' && node.itemListElement.length === 3), `${post.slug}: breadcrumb schema`);
    assert.ok(html.includes(`id="article-toc-title"`), `${post.slug}: table of contents`);
    assert.ok(html.includes('class="article-takeaways"'), `${post.slug}: key takeaways block`);
    assert.ok(html.includes(`id="related-reading-title"`), `${post.slug}: related reading block`);
  }

  const home = readFileSync(join(root, locale === 'ar' ? 'ar' : '', 'index.html'), 'utf8');
  const teaser = home.match(/<section class="journal"[\s\S]*?<\/section>/)?.[0];
  assert.ok(teaser, `${locale}: homepage journal teaser`);
  assert.equal((teaser.match(/<article class="post-card">/g) || []).length, 3, `${locale}: three homepage teasers`);
  assert.ok(teaser.includes(`href="${prefix}/blog/"`), `${locale}: homepage link to blog index`);
  for (const post of posts.slice(0, 3)) assert.ok(teaser.includes(`href="${prefix}/blog/${post.slug}/"`), `${locale}: teaser link ${post.slug}`);
}

console.log('PASS: bilingual blog, article schema, hreflang, RTL markup, internal links, teasers and sitemap.');
