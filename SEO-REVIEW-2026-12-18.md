# Lash & Laid SEO review — 18 December 2026

## Snapshot

_Counts below are the pre-follow-through audit snapshot. The deployed state and completed follow-through are recorded at the end of this page._

- The live site was still the old five-page English build during this review: `/ar/` and `/blog/` returned 404 and the live sitemap had five URLs.
- The local `feat/blog-seo` change set builds 20 indexable pages: five English pages, five Arabic pages, four English articles and four Arabic articles, plus both journal indexes. All 20 URLs returned 200 on the local preview server.
- No P0 indexation or rendering blocker was found in the candidate. Search Console and Google Business Profile data were not accessible from this machine, so rankings, impressions and live index coverage were not verified.

## Already strong before this pass

- HTTPS, www canonical, apex-to-www redirect, a real 404 with `noindex`, `robots.txt`, a declared sitemap, unique titles/descriptions and one H1 per page.
- `BeautySalon`, `WebSite`, `WebPage`, `BreadcrumbList` and service offer data were present and valid JSON.
- Booking, email validation, Worker tests and site security headers were in place; Cloudflare Web Analytics was active.
- A DNS TXT `google-site-verification` record exists for the domain. That proves the token exists, not that the Search Console property is confirmed or has indexed the site.
- A plain web-search lookup did not surface the brand. That is not evidence about indexing; use Search Console URL Inspection for the actual answer.

## Implemented in this change set

- **Arabic site:** ten `/ar/` pages with Egyptian Arabic copy, RTL styles, Arabic fonts, localized booking validation, country names, dates and WhatsApp message, and a visible header language switch. The switch maps to the equivalent page, not just the homepage.
- **Journal:** `/blog/` and `/ar/blog/` with four guides per language, article table of contents, key takeaways, related posts, breadcrumbs, homepage teasers and related-reading links on the hair and lash service pages.
- **International signals:** reciprocal `hreflang` for English and Arabic plus `x-default` to English; no forced IP/browser redirects, following Google's multilingual guidance.
- **Structured data:** added `Blog`/`BlogPosting` schema, corrected the Arabic homepage WebPage `@id`/URL, added `addressRegion`, New Cairo/Cairo/Egypt `areaServed`, offer URLs and starting-price data via `priceSpecification.minPrice` (not fixed prices). No reviews, ratings, addresses or hours were invented.
- **Discovery and consistency:** sitemap expanded to 20 URLs, `lastmod` now follows each language's article dates (static pages use the documented release date constant), language switcher targets checked, and the check accepts both 301 and 308 for Cloudflare's slashless permanent redirects.
- **Social link previews:** every page now has complete Open Graph and `summary_large_image` Twitter metadata pointing at a dedicated 1200x630 JPEG card (60-121 KB) rather than the portrait WebP page photo. Five social cards are generated from the studio photos by `scripts/build-social-images.py`; titles, descriptions, URLs, locale and image alt text are page-specific in each language (article cards use the article's own image and alt).
- **Accessibility and mobile:** made the article sidebar a non-landmark group, wrapped the floating WhatsApp link in a labelled complementary landmark, grouped labelled decorative blocks, improved placeholder contrast to pass 4.5:1, and tightened the header spacing so the logo stays on one line at 320-390px.
- **Arabic currency:** visible Arabic prices now read `1,500 جنيه` style while JSON-LD keeps `EGP`.

## Verification

```sh
npm run build
npm run check
npm run check:pages
node --test scripts/booking-regression.test.mjs cloudflare/worker.test.mjs
```

- Build: 8 service pages, 4 English + 4 Arabic articles, 2 journal indexes, 20 sitemap URLs.
- `check:pages`: PASS on 20 bilingual pages, titles, hreflang, JSON-LD, sitemap, internal links and shared booking forms; all 20 also have complete OG/Twitter metadata and valid 1200x630 JPEG preview cards under 300 KB.
- Booking/Worker regression tests: 15 passed, 0 failed.
- Local HTTP checks: all sampled English and Arabic routes returned 200; slashless routes redirected permanently with query strings preserved.
- WhatsApp and Facebook user-agent requests to the local preview returned 200 for the pages and their JPEG social cards with the expected title/description/locale tags.
- Headless Chrome checks at 390 and 1440 found no horizontal page overflow. Header checks at 320, 360, 375 and 390 found no overlap and no wrapped logo after the spacing fix.

## Open items at the audit snapshot (later handled below)

1. **Deploy.** Production was not changed. Publishing, pushing or deploying was not requested and needs explicit approval. After deploying, verify the 20 sitemap URLs and the Cloudflare 301/308 redirects.
2. **Search Console.** Confirm the DNS-verified property, submit `https://www.lashandlaid.com/sitemap.xml`, inspect `/`, `/ar/`, `/blog/` and one article per language, then Request indexing. Check the Page indexing and Core Web Vitals reports after a few days.
3. **Google Business Profile.** Claim/verify it, use the right category and services, set the real service area or address, and keep name, phone and site consistent. Add genuine reviews and photos. Local results depend on this; the website alone cannot make an Egypt local pack ranking.
4. **Owner facts only.** Decide whether to publish a street address or use a service-area profile, add the real opening hours and agree the preferred Arabic brand spelling. Do not add these to schema until confirmed.
5. **Analytics IDs.** GA4 and Meta IDs are still empty in the script tag in `public/index.html`; those platforms receive no data. Add real IDs, rebuild, consent-test in GA4 DebugView/Meta Test Events, and mark `generate_lead` as a GA4 key event.
6. **Native Arabic review.** The Egyptian Arabic copy is complete and consistent, but it was produced by the AI team. Have an Egyptian Arabic speaker read it before publishing. The six illustrated guide PNGs still contain English artwork; Arabic captions and alt text are translated, not the images themselves.
7. **Performance follow-up.** The six frontal/closure guide PNGs total about 5.1 MB and `libphonenumber.js` is loaded on every page. Converting the slides to responsive WebP/AVIF and loading the phone library only when the booking dialog opens are sensible next wins. No image conversion was done in this pass.
8. **Content depth and authority.** The lash page still has only one general priced service block, so expanding it with real service details and adding named practitioner credentials/photos are better next steps than adding more general articles. Monitor Search Console queries for overlap between commercial service pages and "what to expect" guides. Egyptian variants such as `نيو كايرو` only belong in copy if the team confirms that phrasing; no volume claims were tested.
9. **Cloudflare.** Live pages logged a CSP violation from Cloudflare's injected inline `__CF$cv$params` script. Review Bot Fight Mode / JavaScript detection rather than loosening the site CSP. The apex/www/pages.dev redirect rules live in the Cloudflare dashboard, not in this repo; document or codify them.
10. **Low-priority HTML/a11y cleanup.** Some validator-only items remain from the original markup: role on the combobox input, the hidden honeypot label, a placeholder `<a>` without an initial href on the hidden WhatsApp button, and `autocomplete="tel-national"` audit warnings. They are not indexation blockers.

## Follow-through later on 18 December 2026

- PR #1 (`b710c7c`) was merged and Cloudflare Pages deployed. After a short propagation wait the then-current 20 bilingual URLs returned 200; the sitemap and social cards were live. A later deployment (`4d049d0`) added the December send-in wig page in both languages, the homepage feature and lash-service depth, bringing the site and sitemap to 22 URLs. `PREVIEW_ORIGIN=https://www.lashandlaid.com npm run check:pages` passes against production.
- **Search Console:** the `sc-domain:lashandlaid.com` property is accessible. The refreshed sitemap was resubmitted and shows Success with 22 discovered pages. The Page indexing view was last refreshed 14 Dec and still showed 5 indexed / 3 not indexed (the 3 are intentional redirects); URL Inspection of `/wig-customization/` reported "Discovered - currently not indexed" and the Request indexing attempt returned "Quota Exceeded". Ten URL-indexing requests had been accepted earlier; the quota retry is scheduled for 19 Dec at 10:30 Cairo.
- **Bing/Yahoo/DuckDuckGo:** Bing Webmaster Tools already had `www.lashandlaid.com`; the resubmitted sitemap processed to Success with 22 URLs discovered (18 Dec crawl). The URL Submission tool accepted 22 URLs, and IndexNow returned HTTP 202 for 22 URLs. Yahoo and DuckDuckGo use the Bing index, so no separate submission exists.
- **Yandex:** created a Yandex ID and verified `https://www.lashandlaid.com` with the meta tag (`7e20759385a75760`); the sitemap was added to the processing queue. Yandex warned its index data was delayed.
- **Brave Search:** all 22 URLs were submitted at `search.brave.com/submit-url`, each with a Success confirmation; Brave says reflection can take up to 3 days. Baidu remains account-gated/unsubmitted. Full status is in [SEARCH-DISCOVERY.md](SEARCH-DISCOVERY.md).
- **GA4/Meta:** GA4 account and web stream created (`G-N0NTY71K88`); Meta Business Portfolio, Lash & Laid Facebook Page, Instagram link and Pixel dataset (`1797749635409329`) set up. IDs are in both homepages and all generated pages. Live production headless checks confirmed no analytics loads before consent; after opt-in, GA4 `page_view` reached google-analytics.com and the Meta Pixel SDK initialized with the correct ID and registered a PageView (`eventCount=1`). No console errors or CSP violations remained. Meta Events Manager had not yet displayed processed activity at the time of writing (it allows up to 30 minutes); ingestion confirmation is on the scheduled 19/21 Dec follow-ups.
- **CSP and redirects:** Bot Fight Mode and JavaScript Detections were disabled at Cloudflare (including `enable_js:false` via a temporary one-zone token, revoked after use). Fresh live HTML no longer contains `__CF$cv$params`; the strict CSP was not loosened. Apex/www/pages.dev redirects were verified and documented in [CLOUDFLARE.md](CLOUDFLARE.md).
- **Performance:** the six active guide images are WebP at about 387 KB total (about 5.1 MB PNG before). `libphonenumber.js` now loads only when the booking dialog is opened. The Nu HTML Checker reported zero messages on all 22 built pages; the previously flagged honeypot, combobox, phone autocomplete and placeholder-link errors are fixed. 15 booking/Worker tests pass.
- **Still owner-supplied/blocked:** Google Business Profile was rebuilt on 18 Dec after explicit confirmation: both old listings (old Lash & Laid and Beaniexchange) were removed, and a new Lash & Laid profile was created and filled out. It currently shows **Verification required / NOT PUBLICLY VISIBLE**; Google asks for the owner's private postal address (hidden from the public; P.O. boxes are not accepted). We did not enter or invent an address, and no verification recording was submitted. New listing: Beauty Salon; service areas Cairo and New Cairo City (Cairo Governorate, Egypt); daily 10:00-22:00; +20 109 244 5224; website; 617-character description; 13 services. No photos were uploaded. Native Arabic copy/artwork review is an editorial follow-up, not an indexation blocker.

## Reference guidance used

- [Managing multi-regional and multilingual sites](https://developers.google.com/search/docs/specialty/international/managing-multi-regional-sites)
- [Localized versions and hreflang](https://developers.google.com/search/docs/specialty/international/localized-versions)
- [Article structured data](https://developers.google.com/search/docs/appearance/structured-data/article)
- [Local business structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business)
- [Tips to improve local ranking](https://support.google.com/business/answer/7091?hl=en)
- [Build and submit a sitemap](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap)
- [Core Web Vitals](https://developers.google.com/search/docs/appearance/core-web-vitals)
