// Shared helpers for the static English and Arabic page generators.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const origin = 'https://www.lashandlaid.com';
export const publicDir = fileURLToPath(new URL('../public/', import.meta.url));
export const SOCIAL_WIDTH = 1200;
export const SOCIAL_HEIGHT = 630;

export const locales = {
  en: { prefix: '', htmlLang: 'en', dir: 'ltr', ogLocale: 'en_US', alternateOgLocale: 'ar_EG' },
  ar: { prefix: '/ar', htmlLang: 'ar', dir: 'rtl', ogLocale: 'ar_EG', alternateOgLocale: 'en_US' }
};

export const escapeHtml = text => String(text).replaceAll('&', '&amp;').replaceAll('<', '&lt;')
  .replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#39;');

export function readHtml(route) {
  return readFileSync(join(publicDir, route, 'index.html'), 'utf8');
}

export function localPath(locale, route) {
  return locale === 'ar' ? `/ar${route}` : route;
}

export function localUrl(locale, route) {
  return `${origin}${localPath(locale, route)}`;
}

export function socialImagePath(image = 'lash-laid-hero.webp') {
  return `/assets/social/${image.replace(/\.webp$/, '-og.jpg')}`;
}

export function socialImageUrl(image = 'lash-laid-hero.webp') {
  return `${origin}${socialImagePath(image)}`;
}

// Open Graph drives WhatsApp, Instagram/Meta and most other link previews;
// summary_large_image is the matching X/Twitter card. Use a landscape JPEG
// because the portrait WebP page photos are not reliably supported by crawlers.
export function socialMetaTags({ title, description, url, image = 'lash-laid-hero.webp', imageAlt, type = 'website', locale = 'en' }) {
  const lang = locales[locale];
  const shareUrl = socialImageUrl(image);
  const alt = escapeHtml(imageAlt || 'Lash & Laid hair and lash studio in New Cairo');
  return [
    `<meta property="og:type" content="${type}">`,
    '<meta property="og:site_name" content="Lash &amp; Laid">',
    `<meta property="og:title" content="${escapeHtml(title)}">`,
    `<meta property="og:description" content="${escapeHtml(description)}">`,
    `<meta property="og:url" content="${url}">`,
    `<meta property="og:image" content="${shareUrl}">`,
    `<meta property="og:image:url" content="${shareUrl}">`,
    `<meta property="og:image:secure_url" content="${shareUrl}">`,
    '<meta property="og:image:type" content="image/jpeg">',
    `<meta property="og:image:width" content="${SOCIAL_WIDTH}">`,
    `<meta property="og:image:height" content="${SOCIAL_HEIGHT}">`,
    `<meta property="og:image:alt" content="${alt}">`,
    `<meta property="og:locale" content="${lang.ogLocale}">`,
    `<meta property="og:locale:alternate" content="${lang.alternateOgLocale}">`,
    '<meta name="twitter:card" content="summary_large_image">',
    `<meta name="twitter:title" content="${escapeHtml(title)}">`,
    `<meta name="twitter:description" content="${escapeHtml(description)}">`,
    `<meta name="twitter:image" content="${shareUrl}">`,
    `<meta name="twitter:image:alt" content="${alt}">`
  ].join('\n');
}

export function alternateLinks(route) {
  return [
    `<link rel="alternate" hreflang="en" href="${origin}${route}">`,
    `<link rel="alternate" hreflang="ar" href="${origin}/ar${route}">`,
    `<link rel="alternate" hreflang="x-default" href="${origin}${route}">`
  ].join('\n');
}

// Each homepage is also the source of the shared header, footer, booking dialog and consent panel.
export function extractChrome(home, locale) {
  const shared = pattern => {
    const result = home.match(pattern);
    if (!result) throw new Error(`Missing shared component: ${pattern}`);
    return result[0];
  };
  const root = locale === 'ar' ? '/ar/' : '/';
  const rootLinks = html => html.replaceAll('href="#', `href="${root}#`);
  const scripts = [...home.matchAll(/<script src="[^"]+"[^>]*><\/script>/g)].map(match => match[0]).join('\n');

  return {
    header: rootLinks(shared(/<header class="nav"[\s\S]*?<\/header>/)),
    footer: rootLinks(shared(/<footer class="footer"[\s\S]*?<\/footer>/)),
    dialog: shared(/<dialog class="booking-dialog"[\s\S]*?<\/dialog>/),
    consent: shared(/<aside id="trackingConsent"[\s\S]*?<\/aside>/),
    scripts
  };
}

// Point the visible language switcher at the same page in the other language.
export function switchLanguage(html, locale, route) {
  const pattern = /<a\b[^>]*\bdata-lang-switch\b[^>]*>[\s\S]*?<\/a>/;
  if (!pattern.test(html)) throw new Error('Missing data-lang-switch link in shared header');
  const target = locale === 'ar' ? route : `/ar${route}`;
  return html.replace(pattern, link => link.replace(/\bhref="[^"]*"/, `href="${target}"`));
}
