// Shared helpers for the static English and Arabic page generators.
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

export const origin = 'https://www.lashandlaid.com';
export const publicDir = fileURLToPath(new URL('../public/', import.meta.url));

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
