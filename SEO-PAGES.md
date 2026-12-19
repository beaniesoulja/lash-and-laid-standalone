# SEO and content pages

Updated 19 December 2026. This covers the English and Egyptian Arabic release; the public location copy is now Cairo only.

## Indexable routes

English stays at the original URLs. Arabic mirrors every path under `/ar/` with an `ar` language tag and `dir="rtl"`.

| English | Arabic |
| --- | --- |
| `/` | `/ar/` |
| `/hair-services/` | `/ar/hair-services/` |
| `/lash-extensions/` | `/ar/lash-extensions/` |
| `/wig-customization/` (December send-in focus) | `/ar/wig-customization/` |
| `/booking/` | `/ar/booking/` |
| `/contact/` | `/ar/contact/` |
| `/blog/` | `/ar/blog/` |
| `/blog/<slug>/` (4 guides) | `/ar/blog/<slug>/` (same 4 slugs) |

Every page has one `h1`, a unique title and description, a self-referencing absolute canonical, an Open Graph/Twitter image and `index, follow, max-image-preview:large`.

On 19 December 2026, the two location-specific article slugs were renamed from `frontal-or-closure-new-cairo` to `frontal-or-closure-cairo` and from `lash-extensions-new-cairo-what-to-expect` to `lash-extensions-cairo-what-to-expect`. The old English and Arabic paths return 301 redirects via `public/_redirects` (Cloudflare Pages) and `server.mjs` (local preview).

## Bilingual signals

- Every page lists reciprocal `hreflang="en"`, `hreflang="ar"` and `hreflang="x-default"` links. `x-default` points to the English URL.
- The header has a visible `data-lang-switch` link to the equivalent page in the other language. Builders retarget its `href` for each subpage.
- `<html lang="ar" dir="rtl">` plus `public/rtl.css` handles direction, Arabic fonts, spacing and input icons.
- `app.js` and `phone.js` localize validation, country names, status messages, date formatting and the WhatsApp booking message.
- Form option `value`s and `data-service` values stay canonical English so the existing Worker contract does not change. Only their visible labels are translated.
- There are no IP, browser-language or cookie redirects. Google advises exposing both language versions with separate URLs and links, so the switch is the user's choice.

## Structured data

- Homepage: `BeautySalon` (with `addressLocality` Cairo, `addressRegion`, `areaServed` for Cairo/Egypt, offer URLs and `priceSpecification.minPrice` because prices are "from"), plus `WebSite` and `WebPage`. `sameAs` links Instagram, TikTok, Snapchat, WhatsApp, Telegram and the Lash & Laid Facebook Page.
- Service pages: `WebPage`/`ContactPage` and `BreadcrumbList`.
- Journal index: `Blog` with its `BlogPosting` list and `BreadcrumbList`.
- Articles: `BlogPosting` (headline, image, dates, author, publisher, `mainEntityOfPage`, `wordCount`, `inLanguage`), `WebPage` and a three-item `BreadcrumbList`.
- Do not add ratings, reviews, street addresses, opening hours or map coordinates until the owner supplies verified facts.

## Social previews

All 22 pages have `og:title`, `og:description`, `og:url`, `og:type`, locale tags, `og:image` plus `secure_url`, JPEG type, 1200x630 dimensions and alt text, followed by a matching `twitter:card="summary_large_image"` block. `og:url` matches the canonical and Twitter mirrors the Open Graph title, description and image.

The preview cards live in `public/assets/social/` as five language-neutral 1200x630 JPEGs between 60-120 KB. They are intentionally separate from the portrait WebP page photos, which are not a reliable link-preview format on every social crawler. Build them with `python3 scripts/build-social-images.py` (needs Pillow); `scripts/check-social.mjs` checks every sitemap URL for complete metadata and that each image exists, is JPEG, is 1200x630 and is under 300 KB.

Social platforms cache old cards aggressively. After deploying, re-scrape in Meta's Sharing Debugger and share the live URL in a fresh WhatsApp/Instagram chat. Use a query-string test only for cache busting, not for links published to customers.

## Sitemap and robots

`public/sitemap.xml` is generated with all 22 URLs (eleven English and eleven Arabic), absolute `<loc>` values and W3C dates. `lastmod` for articles comes from each language's `updatedAt`; for static pages it uses the `updated` constant in `scripts/build-sitemap.mjs`. Bump that constant when static copy or shared chrome changes significantly. `robots.txt` allows crawling and declares the sitemap.

## Maintenance

```sh
npm run build        # service pages, journal, homepage teasers and sitemap
npm run check        # JS syntax
npm run check:pages  # canonical, hreflang, schema, links, sitemap, RTL
```

Sources:

- Homepage and shared chrome: `public/index.html`, `public/ar/index.html`
- English service page copy: `scripts/build-service-pages.mjs`
- Arabic service page copy: `content/service-pages.ar.mjs`
- Send-in wig-customization page copy: `content/wig-customization.mjs`
- Journal copy: `content/blog-posts.mjs`, `content/blog-posts.ar.mjs`
- Journal and sitemap builders: `scripts/build-blog.mjs`, `scripts/build-sitemap.mjs`

Keep English and Arabic article slugs aligned. Generated files in `public/hair-services/`, `public/lash-extensions/`, `public/wig-customization/`, `public/booking/`, `public/contact/` and `public/blog/` (plus their `/ar/` counterparts) are checked-in output; do not edit them directly. The journal generator only rewrites the `BLOG_TEASERS_START` / `BLOG_TEASERS_END` block in each homepage.

For HTTP checks against a local preview:

```sh
PREVIEW_ORIGIN=http://127.0.0.1:3431 npm run check:pages
```

## Before expecting Google visibility

1. Deploy the build. Production is a separate Cloudflare Pages deployment and does not change when local files change.
2. In Google Search Console, confirm the DNS-verified domain property, submit `https://www.lashandlaid.com/sitemap.xml`, and use URL Inspection + Request indexing for the new Arabic and journal URLs.
3. Complete and link a Google Business Profile with the same name, category, phone and service area. Local ranking depends heavily on profile signals that are not in this repo.
4. The GA4 measurement ID and Meta Pixel ID are set in the analytics script tag in both homepages. Rebuild after any ID change and verify consent-gated events in DebugView/Test Events.
5. Confirm real address/public hours or service-area settings before adding them to visible copy and schema.

See `SEO-REVIEW-2026-12-18.md` for the full audit findings and what remains owner-supplied, and `SEARCH-DISCOVERY.md` for Google/Bing/Yandex/Brave verification, IndexNow instructions and the scheduled follow-ups.
