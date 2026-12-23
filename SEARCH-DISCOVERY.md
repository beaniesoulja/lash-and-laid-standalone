# Search engine discovery status

Updated 21 December 2026. Canonical host: `https://www.lashandlaid.com`.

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

## 21 December 2026 verification — 11:10–11:35 Cairo

- **Google URL Inspection — four renamed Cairo article URLs:** `/blog/frontal-or-closure-cairo/`, `/blog/lash-extensions-cairo-what-to-expect/` and `/ar/blog/frontal-or-closure-cairo/` returned **URL is on Google / Page is indexed**. `/ar/blog/lash-extensions-cairo-what-to-expect/` initially returned **URL is not on Google / URL is unknown to Google**. After the sitemap resubmit it became **Discovered – currently not indexed** (listed sitemap and referring page `/blog/lash-extensions-cairo-what-to-expect/`). A first Request indexing attempt returned Google's generic error ("Oops! Something went wrong… try again later"); a single retry after it was discovered returned **Indexing requested — URL was added to a priority crawl queue**. No further submissions.
- **Google sitemap:** resubmitted `sitemap.xml` at about 11:20. The row shows **Submitted 21 Dec, Success, 22 discovered pages, Last read 18 Dec**. URL Inspection now lists the sitemap as a discovery source for the previously unknown Arabic article, so the resubmitted file has taken effect; the sitemap/Page indexing displays are still catching up.
- **Google Page indexing report:** refreshed to a **18 Dec** snapshot: **22 indexed**, 4 not indexed. The not-indexed reasons are **3 Page with redirect** — `http://www.lashandlaid.com/`, `http://lashandlaid.com/`, `https://lashandlaid.com/` (expected legacy redirects) — and **1 Crawled – currently not indexed**, whose example is `/blog/frontal-or-closure-cairo/`. URL Inspection on that exact URL says **Page is indexed**, so the report is stale/mixed; recheck after the next report refresh. Its earlier validation "failed" date (14 Nov) is unrelated to this rename.
- **Google live search:** `site:lashandlaid.com/ar` still shows cached **القاهرة الجديدة** titles/snippets for `/ar/`, `/ar/booking/`, `/ar/contact/`, `/ar/blog/`, `/ar/hair-services/`, `/ar/wig-customization/` and `/ar/lash-extensions/`, plus both old and new versions of the renamed article URLs. The new `/ar/blog/frontal-or-closure-cairo/` is present with its Cairo title. `"Lash & Laid" Cairo` shows updated Cairo titles for the main English pages and new English article; no local Business Profile panel appears.
- **Google Performance:** last 3 months to 19 Dec — **10 clicks, 306 impressions, 3.3% CTR, average position 11.9**. Last 7 days (13–19 Dec) — **2 clicks, 73 impressions, 2.7% CTR, average position 8.7**. Last update 3 hours ago. Visible top impressions include `lash artist`, `eyelash extensions near me`, `lashes cairo`, `lash tech near me`, `lash artist near me`, `lashes salon near me`.
- **Old URL redirects / live sitemap:** all four old New Cairo article paths return **301** to their Cairo counterparts. Live sitemap has **22 URLs**, four new Cairo slugs and zero `new-cairo` URLs.
- **Bing:** Sitemap **Success**, **22 discovered**, 0 errors/warnings; last crawl **19 Dec**. Site Explorer shows **No data available** for both Indexed URLs and All URLs. URL Submission had 22 entries from 18 Dec. URL Inspection of `/blog/frontal-or-closure-cairo/` showed it was discovered and crawled on **19 Dec 14:23**, Page Fetch **Successful**, but **Indexing allowed? No** ("URL cannot appear on Bing"). The live page is 200 with `index, follow`, self-canonical and correct content, and the rename deploy landed after that crawl; a recrawl was requested for this URL and the other three new Cairo slugs were batch-submitted (all accepted). Re-inspect after Bing recrawls.
- **Yandex:** the service banner says Summary data is temporarily not updating and submitting/deleting sitemap files is unavailable; do not resubmit. The sitemap remains in the processing queue with its 18 Dec date. **Pages in Search** lists only `/wig-customization/` with "Processing canonical URL data" and a cached old New Cairo title. Recheck at the next review; this is Yandex-side delay, not a live-page issue.
- **Brave Search:** `site:lashandlaid.com` returns only `/hair-services/`, with its old New Cairo title cached. `Lash & Laid Cairo` returns the same page first (and no other own-site page in the visible results). Index is still stale; recheck.
- **GA4:** property **Lash & Laid Website** (`a421558680p570976533`, stream `G-N0NTY71K88`). Before today's visit: last 7 days showed 2 active users, 10 views, 20 events and 0 key events. After accepting the site's tracking consent in a fresh tab at about 11:17, Realtime showed **1 active user**, **page_view 2** and **session_start 1**. No `generate_lead` event or key events were present. The code sends `generate_lead` only after a booking is saved; no fake lead was submitted.
- **Meta Events Manager:** dataset **1797749635409329** (Lash & Laid Website Data) is active. Its default range (ending 20 Dec) showed **PageView — Active via Meta pixel — 5 events — last received 1 day ago**. After switching the range to Today (21 Dec), it still said "No activity was received in the selected time frame" on reloads at about 11:30 and 11:34 (about 17 minutes after the visit); Meta allows up to 30 minutes for processing. Diagnostics says "No errors at this time". Chrome DevTools on the consent-accepted tab confirmed `fbq` and `gtag` are functions, `_fbp` cookie is set, fbevents.js loaded, Pixel eventCount is 3, and there were three `facebook.com/tr/` beacons for pixel 1797749635409329 — one with `ev=PageView`. So the Pixel request left the browser; only Events Manager's processed report is lagging. Recheck after 30 minutes.
- **Google Business Profile:** still **NOT PUBLICLY VISIBLE**; "Your business is not visible to customers" with **Get verified**. No local panel appears in Search for "Lash & Laid" Cairo. Verification remains blocked on the owner's private postal address. At the 21 Dec check, service areas still listed Cairo and **New Cairo City**; both the description and the service area were corrected to Cairo only on 23 Dec (see below). No photos uploaded.

## New Cairo cleanup — 23 December 2026

- **Live website:** all 22 sitemap pages were scanned again; zero `New Cairo`, `new-cairo` or `القاهرة الجديدة` wording remains in live pages. Page titles and meta descriptions are Cairo-only. The user-quoted "Explore frontal installation from EGP 1,500 … at Lash & Laid in New Cairo" is the exact **pre-rename meta description** of `/hair-services/` (replaced in commit `eb05d82` on 19 Dec), not current live copy.
- **Google cache/AI Overview:** a Google search for `site:lashandlaid.com "New Cairo"` still surfaced pre-rename cached titles/snippets for `/wig-customization/`, `/blog/wig-care-customization-or-styling/`, `/blog/frontal-installation-what-to-expect/` and `/blog/`, plus old legacy article URLs. The AI Overview said "Frontal installation in New Cairo…" and "What to Expect at Lash & Laid (New Cairo)". The normal `/hair-services/` result title and snippet were already updated to Cairo.
- **GBP root cause fixed:** the Business Profile description still said "studio in New Cairo" twice and "Based in New Cairo", and its service areas listed **New Cairo City, Cairo Governorate, Egypt**. Both were edited and saved on 23 Dec: the description is now Cairo-only (609 characters; no New Cairo) and the sole service area is **Cairo, Cairo Governorate, Egypt**. Reload confirmed both persisted. The profile remains **NOT PUBLICLY VISIBLE** pending the owner's private postal address.
- **Google recrawl:** URL Inspection for `/wig-customization/` confirmed URL is on Google / Page is indexed, and Request indexing returned "Indexing requested". The other stale titles above wait on Google's recrawl; refresh the `site:` query and AI Overview over the next few days.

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

- **Google Business Profile — blocked on owner input.** With explicit user confirmation on 18 Dec, both old listings were removed (Google: "2 locations removed"): the old Lash & Laid and Beaniexchange. A new Lash & Laid profile exists at `https://business.google.com/n/10028581853651727999/searchprofile` (verification/store code `15640912684248041768`), setup 100%, but it is still **NOT PUBLICLY VISIBLE**. "Get verified" asks for the owner's private postal address (hidden from the public; post office boxes are not accepted). We did not enter or invent one, and no verification recording has been submitted. Saved details: Beauty Salon; service area **Cairo, Cairo Governorate, Egypt** only (New Cairo City removed 23 Dec); daily 10:00-22:00; +20 109 244 5224; `https://www.lashandlaid.com/`; 13 services; a 609-character description updated to Cairo-only on 23 Dec. No photos were uploaded.
- **Google — one renamed Arabic article is discovered but not yet indexed.** `/ar/blog/lash-extensions-cairo-what-to-expect/` moved from unknown to **Discovered – currently not indexed** after the 21 Dec sitemap resubmit; a retried Request indexing was accepted (priority crawl queue). Re-inspect at the next review. The Page indexing report is a stale/mixed 18 Dec snapshot: 3 legacy redirects plus 1 apparently stale Crawled-not-indexed entry for a URL that URL Inspection says is indexed. Google search results still show cached New Cairo titles/snippets and old Cairo-article URLs; this is waiting on recrawl.
- **Bing — stale crawl of the renamed English article.** The 19 Dec 14:23 crawl reported Indexing allowed? No; live page is 200/index,follow and the four new Cairo slugs were submitted for recrawl on 21 Dec (accepted). Site Explorer has no data yet. Re-inspect after recrawl.
- **Yandex — service degraded.** Sitemap is still queued from 18 Dec; Summary data is not updating; Searchable pages currently lists only `/wig-customization/` with Processing canonical URL data and an old cached title. Yandex says not to resubmit. Recheck at the next review.
- **Brave Search — index stale.** `site:lashandlaid.com` shows only `/hair-services/` with an old New Cairo title; brand search returns the same page first. Recheck/resubmit at the next review.
- **GA4 / Meta — PageView confirmed, Lead not yet observed.** GA4 Realtime accepted the consent-gated PageView and session_start from a fresh visit on 21 Dec; no `generate_lead`/key event. Meta's PageView is active (5 received through 20 Dec). DevTools confirmed the live consent-gated Meta PageView beacon was sent (see above); Events Manager still had not shown the 21 Dec event at about 11:34 Cairo — recheck after its up-to-30-minute processing delay. `generate_lead` → Meta `Lead` fires only after a real booking is saved; no fake lead was sent.
- **28 Dec review:** recheck Google indexing of the new Cairo URLs and Page indexing snapshot; Google/Bing recrawl and stale cached titles; Yandex and Brave; GA4/Meta Lead once a real booking occurs; Google Business Profile/address; December-focus copy.
- Baidu and other account-gated engines are not verified or submitted.
