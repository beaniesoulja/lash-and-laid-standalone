// Keep the sitemap in sync with the English and Arabic static pages.
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { blogPosts } from '../content/blog-posts.mjs';
import { blogPosts as blogPostsAr } from '../content/blog-posts.ar.mjs';
import { origin, publicDir } from './build-helpers.mjs';

// Bump when the static page copy or shared header/footer changes.
const updated = '2026-12-18';
const staticRoutes = ['/', '/hair-services/', '/lash-extensions/', '/wig-customization/', '/booking/', '/contact/'];
const blogRoutes = ['/blog/', ...blogPosts.map(post => `/blog/${post.slug}/`)];

if (blogPosts.map(post => post.slug).join() !== blogPostsAr.map(post => post.slug).join()) {
  throw new Error('English and Arabic blog slug lists do not match.');
}

const arabicDates = new Map(blogPostsAr.map(post => [post.slug, post.updatedAt]));
const latest = posts => posts.map(post => post.updatedAt).sort().at(-1);
const lastmod = new Map([
  ...staticRoutes.map(route => [`/ar${route}`, '2026-12-29']),
  ['/blog/', latest(blogPosts)],
  ['/ar/blog/', latest(blogPostsAr)],
  ...blogPosts.flatMap(post => [
    [`/blog/${post.slug}/`, post.updatedAt],
    [`/ar/blog/${post.slug}/`, arabicDates.get(post.slug)]
  ])
]);
const routes = [...staticRoutes, ...blogRoutes];
const allPaths = routes.flatMap(route => [route, `/ar${route}`]);
const entries = allPaths.map(route => {
  return `  <url>\n    <loc>${origin}${route}</loc>\n    <lastmod>${lastmod.get(route) || updated}</lastmod>\n  </url>`;
}).join('\n');

writeFileSync(join(publicDir, 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${entries}\n</urlset>\n`);
console.log(`Built sitemap with ${allPaths.length} URLs (${routes.length} in each language).`);
