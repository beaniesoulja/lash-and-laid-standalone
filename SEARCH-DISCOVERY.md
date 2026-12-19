# Search engine discovery status

Updated 19 December 2026. Canonical host: `https://www.lashandlaid.com`.

The site now exposes 22 indexable URLs: 11 English and 11 Arabic, including `/wig-customization/` and `/ar/wig-customization/`. `public/sitemap.xml` is the source of truth; `public/robots.txt` allows crawling and points to it. Every page has a self-canonical URL, reciprocal `hreflang` + `x-default`, and indexable text/structured data.

## What was submitted

| Engine | Index / account | Action taken 18 Dec 2026 | Status to watch |
| --- | --- | --- | --- |
| Google | Search Console domain property `sc-domain:lashandlaid.com` | Resubmitted `https://www.lashandlaid.com/sitemap.xml`; Google accepted it and the sitemap row showed **Success, 22 discovered pages**. On 19 Dec, URL Inspection returned **URL is on Google** / **Page is indexed** for all 22 sitemap URLs. | Page indexing report was last refreshed 14 Dec and still showed 5 indexed / 3 not indexed. The report lags URL Inspection; watch it refresh at the 21 Dec check. Sitemap shows Success, 22 discovered pages; no resubmit needed. |
| Bing | Bing Webmaster Tools property `www.lashandlaid.com` (imported from Search Console) | Resubmitted `sitemap.xml`; Bing processed it to **Success, 22 URLs discovered** (crawl 18 Dec). Manually submitted **22 URLs** with the URL Submission tool; IndexNow also returned HTTP 202 for 22 URLs. | Bing URL Submission has a 100/day quota (22 used). Site Explorer can confirm the first indexed new URLs. |
| Yandex | Yandex Webmaster property `https://www.lashandlaid.com` | Created a Yandex ID via the signed-in Google account; ownership verified by meta tag (`yandex-verification: 7e20759385a75760`); added the sitemap to the processing queue. DNS TXT verification was also left in Cloudflare. | Yandex showed a service notice about delayed index data. Recheck sitemap processing and searchable pages. |
| Yahoo | Bing-powered index | Covered by Bing Webmaster Tools and the sitemap; Yahoo has no separate site-owner submission flow. | Same as Bing. |
| DuckDuckGo | Primarily Bing-fed index | Covered by Bing Webmaster Tools, sitemap and IndexNow; no separate webmaster account exists. | Same as Bing. |
| Brave Search | Independent index | Submitted all 22 URLs one at a time at `https://search.brave.com/submit-url`; each returned **Success / Thank you for your submission**. | Brave says changes can take up to 3 days. Check `site:lashandlaid.com`. |
| IndexNow participants | Bing, Yandex, Seznam, Naver, Yep, Internet Archive, Amazonbot (current published participant list) | `POST https://api.indexnow.org/indexnow` for all 22 sitemap URLs returned **HTTP 202**. | Participant indexing timing varies. Google is not an IndexNow participant. |
| Baidu | Baidu Search Resource Platform | Not submitted: a verified Baidu developer account is required. | Optional for this Egypt/Arabic-facing business; not a launch blocker. |
| Ecosia, Qwant, Startpage, etc. | Predominantly licensed upstream indexes | No separate submission endpoint used; they follow Bing/Google results. | No direct action available. |

## Google index verification — 19 December 2026

Ran URL Inspection for all 22 sitemap URLs from the top field in the `sc-domain:lashandlaid.com` property at 11:20–11:30 Cairo, after the daily quota reset.

- **Result:** all 22 returned **URL is on Google** with **Page indexing → Page is indexed**.
- **Request indexing submissions:** none. Every URL was already indexed, so no request was submitted and no quota was used.
- **Arabic priority URLs confirmed indexed:** `/ar/lash-extensions/`, `/ar/hair-services/`, `/ar/wig-customization/`, `/ar/booking/`, `/ar/contact/`, `/ar/blog/`, `/ar/blog/frontal-or-closure-new-cairo/`, `/ar/blog/frontal-installation-what-to-expect/`, `/ar/blog/lash-extensions-new-cairo-what-to-expect/`, `/ar/blog/wig-care-customization-or-styling/` (plus `/ar/`).
- **English URLs confirmed indexed:** `/`, `/hair-services/`, `/lash-extensions/`, `/wig-customization/`, `/booking/`, `/contact/`, `/blog/`, `/blog/frontal-or-closure-new-cairo/`, `/blog/frontal-installation-what-to-expect/`, `/blog/lash-extensions-new-cairo-what-to-expect/`, `/blog/wig-care-customization-or-styling/`.
- **Sitemap:** `https://www.lashandlaid.com/sitemap.xml` shows **Success**, 22 discovered pages; last read 18 Dec 2026. It was not resubmitted.
- **Page indexing report:** still shows **last update 14 Dec 2026**, 5 indexed / 3 not indexed. The report lags URL Inspection; recheck after Google refreshes it.

Later on 19 December 2026 the site copy, metadata and schema were changed from New Cairo to Cairo (Arabic: القاهرة الجديدة → القاهرة). Two article slugs were renamed in both languages:

- `/blog/frontal-or-closure-new-cairo/` → `/blog/frontal-or-closure-cairo/`
- `/blog/lash-extensions-new-cairo-what-to-expect/` → `/blog/lash-extensions-cairo-what-to-expect/`

The old English and Arabic paths return 301 redirects via `public/_redirects`; the current sitemap carries the new Cairo URLs. The URL Inspection run above predates this rename, so check the four renamed canonical article URLs at the 21 Dec check.

## IndexNow setup

The public verification key is `342ab750c638668f55f7beadc46859d8` and is served at:

`https://www.lashandlaid.com/342ab750c638668f55f7beadc46859d8.txt`

After any content change is deployed, submit the current sitemap URLs with:

```sh
npm run indexnow
```

`scripts/submit-indexnow.mjs` reads the production sitemap, refuses non-production URLs, and posts the key + URL list to `api.indexnow.org`. Override the endpoint with `INDEXNOW_ENDPOINT` only if needed. The key is public by design; it is not a secret.

## Other discovery signals

- The 22-page sitemap, robots.txt and reciprocal language links are live. `PREVIEW_ORIGIN=https://www.lashandlaid.com npm run check:pages` passes against production.
- `BeautySalon.sameAs` now includes the new [Lash & Laid Facebook Page](https://www.facebook.com/profile.php?id=61597364507455), alongside Instagram, TikTok, Snapchat, WhatsApp and Telegram. The Facebook icon is also linked in the homepage social row.
- The `Wig care & customization` offer now points to `/wig-customization/` (or the Arabic counterpart) and carries the December send-in detail.
- Cloudflare's injected inline script is gone, so the strict CSP no longer blocks a runtime script. Details and redirect rules are in [CLOUDFLARE.md](CLOUDFLARE.md).

## Arabic search and AI-assistant visibility

Checked on 18 December 2026 at 22:50 Cairo via `google.com.eg` with `hl=ar&gl=eg&pws=0`:

- Searching `لاش اند ليد` returned `/ar/` as the first organic result with its Arabic title and snippet; Google's AI Overview answered in Arabic.
- Searching `lash and laid` returned the English homepage first and `/ar/` second.
- Searching `تركيب رموش القاهرة الجديدة` showed `/ar/` on the first page, but the Arabic AI Overview featured other providers.
- Searching `تركيب فرونتال القاهرة الجديدة` and `عناية وتخصيص الباروكة القاهرة الجديدة` both surfaced `/ar/` on the first page. `تصفيف شعر القاهرة الجديدة` did not show Lash & Laid in the top 10.
- `site:lashandlaid.com/ar` surfaced only `/ar/`; `/ar/lash-extensions/` returned no result. The dedicated Arabic pages for all four service lines and the blog were not in Google's index at that time. URL Inspection on 19 Dec later confirmed all of them as "URL is on Google"; live search visibility still needs rechecking.

The Arabic site covers all four service lines: frontal installation and styling & finishing on `/ar/hair-services/`, wig care & customization on `/ar/wig-customization/`, and lash artistry on `/ar/lash-extensions/`. The homepage's Arabic `BeautySalon.hasOfferCatalog` already lists all four with Arabic names, descriptions and prices.

After the styling query did not surface the site, the `/ar/hair-services/` title, description, intro and styling card were updated to name `تصفيف شعر` explicitly; the Arabic `OfferCatalog` service label now uses the same wording. This needs a recrawl to show in Google.

Both homepages now give the `BeautySalon` and `WebSite` entities the Arabic `alternateName` values `لاش أند ليد` and `لاش اند ليد`, alongside `Lash and Laid`. AI crawlers are allowed: `robots.txt` allows all, `OAI-SearchBot`, `GPTBot`, `Googlebot` and `ClaudeBot` all receive HTTP 200 on an Arabic service page, and Cloudflare Bot Fight Mode is off. ChatGPT/Gemini answer language follows the user's prompt and their citations are not directly controllable; getting the remaining Arabic pages indexed is the main lever.

## Follow-up schedule

Three scheduled tasks were created in this session on 18 December 2026 (Africa/Cairo):

1. **19 Dec 2026, 10:30** — completed at about 11:20 Cairo: all 22 sitemap URLs were already "URL is on Google"; no Request indexing submission was needed. Continue with the 21 Dec check below.
2. **21 Dec 2026, 10:00** — three-day indexing + analytics check: Google indexing report/request results, Bing Site Explorer, Yandex sitemap processing, Brave results, GA4/Meta events, and the GBP address blocker.
3. **28 Dec 2026, 10:00, then weekly for four weeks** — ongoing visibility review and the end-of-December check for the seasonal "December focus" copy.

## Still open

- **Google Business Profile was rebuilt on 18 Dec and is not yet public.** With explicit user confirmation, both old listings were removed (Google: "2 locations removed"): the old Lash & Laid and Beaniexchange. A new Lash & Laid profile was created at `https://business.google.com/n/10028581853651727999/searchprofile` (verification/store code `15640912684248041768`). It shows **Verification required / NOT PUBLICLY VISIBLE**, and the setup flow reached 100%. Saved details: Beauty Salon; service areas Cairo and New Cairo City, Cairo Governorate, Egypt; daily 10:00-22:00; +20 109 244 5224; `https://www.lashandlaid.com/`; a 617-character description; 13 services (Eyelash extensions, Hairstyling plus custom Lash Extension, Lash Refill, Lash Removal, Strip Lash Application, Frontal Installation, Glueless Frontal Installation, Wig Revamping, Wig Styling, Wig Customization, Wig Maintenance and Send-In Wig Customization). No photos were uploaded; the storefront and photo steps were skipped. "Get verified" asks for the owner's private postal address (hidden from the public; post office boxes are not accepted). We did not enter or invent one, and no verification recording was submitted for the new profile.
- Yandex index data was still pending when this note was updated; Bing sitemap processing completed with 22 discovered URLs.
- Google's URL Inspection "Request indexing" quota was exhausted on 18 Dec; on 19 Dec all 22 sitemap URLs already showed "URL is on Google", so no Request indexing was submitted and the quota is still unused. Recheck the Page indexing report after it refreshes (last update 14 Dec).
- **21 Dec check:** confirm the Google Page indexing report has caught up; check the four renamed Cairo-slug article URLs and that the old New Cairo slugs still 301; run live `site:lashandlaid.com/ar` / Arabic query checks; recheck Bing Site Explorer, Yandex sitemap processing, Brave results, GA4/Meta events and the GBP address blocker.
- Live headless verification at about 20:20 Cairo confirmed the consent gate, live GA4 collection with `G-N0NTY71K88`, Meta Pixel `1797749635409329` initialized with a PageView event in its `fbq` state, and no console errors or CSP violations. Meta Events Manager had not yet displayed processed activity at the time of writing; its UI allows up to 30 minutes for activity to appear, so the 19/21 Dec check should confirm ingestion.
- Baidu and other account-gated engines are not verified or submitted.
