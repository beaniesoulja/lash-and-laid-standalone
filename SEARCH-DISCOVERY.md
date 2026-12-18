# Search engine discovery status

Updated 18 December 2026. Canonical host: `https://www.lashandlaid.com`.

The site now exposes 22 indexable URLs: 11 English and 11 Arabic, including `/wig-customization/` and `/ar/wig-customization/`. `public/sitemap.xml` is the source of truth; `public/robots.txt` allows crawling and points to it. Every page has a self-canonical URL, reciprocal `hreflang` + `x-default`, and indexable text/structured data.

## What was submitted

| Engine | Index / account | Action taken 18 Dec 2026 | Status to watch |
| --- | --- | --- | --- |
| Google | Search Console domain property `sc-domain:lashandlaid.com` | Resubmitted `https://www.lashandlaid.com/sitemap.xml`; Google accepted it and the sitemap row showed **Success, 22 discovered pages**. | Page indexing counts and new URL inspection. Earlier in the day 5 pages were indexed and the 3 excluded URLs were intentional HTTP/S + apex redirects. |
| Bing | Bing Webmaster Tools property `www.lashandlaid.com` (imported from Search Console) | Resubmitted `sitemap.xml` (Bing said "successfully submitted for processing"); manually submitted **22 URLs** with the URL Submission tool; IndexNow also returned HTTP 202 for 22 URLs. | Sitemap should move from the old 5 discovered URLs to 22 after processing. Bing URL Submission has a 100/day quota (22 used). |
| Yandex | Yandex Webmaster property `https://www.lashandlaid.com` | Created a Yandex ID via the signed-in Google account; ownership verified by meta tag (`yandex-verification: 7e20759385a75760`); added the sitemap to the processing queue. DNS TXT verification was also left in Cloudflare. | Yandex showed a service notice about delayed index data. Recheck sitemap processing and searchable pages. |
| Yahoo | Bing-powered index | Covered by Bing Webmaster Tools and the sitemap; Yahoo has no separate site-owner submission flow. | Same as Bing. |
| DuckDuckGo | Primarily Bing-fed index | Covered by Bing Webmaster Tools, sitemap and IndexNow; no separate webmaster account exists. | Same as Bing. |
| Brave Search | Independent index | Submitted all 22 URLs one at a time at `https://search.brave.com/submit-url`; each returned **Success / Thank you for your submission**. | Brave says changes can take up to 3 days. Check `site:lashandlaid.com`. |
| IndexNow participants | Bing, Yandex, Seznam, Naver, Yep, Internet Archive, Amazonbot (current published participant list) | `POST https://api.indexnow.org/indexnow` for all 22 sitemap URLs returned **HTTP 202**. | Participant indexing timing varies. Google is not an IndexNow participant. |
| Baidu | Baidu Search Resource Platform | Not submitted: a verified Baidu developer account is required. | Optional for this Egypt/Arabic-facing business; not a launch blocker. |
| Ecosia, Qwant, Startpage, etc. | Predominantly licensed upstream indexes | No separate submission endpoint used; they follow Bing/Google results. | No direct action available. |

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

## Follow-up schedule

Two scheduled tasks were created in this session on 18 December 2026 (Africa/Cairo):

1. **21 Dec 2026, 10:00** — three-day indexing + analytics check: Google indexing report/request quota, Bing sitemap processing, Yandex sitemap processing, Brave results, GA4/Meta events, and the GBP address blocker.
2. **28 Dec 2026, 10:00, then weekly for four weeks** — ongoing visibility review and the end-of-December check for the seasonal "December focus" copy.

## Still open

- **Google Business Profile verification** needs the owner's private mailing address (post office boxes are not accepted). The listing is service-area only, so this address is not published. Do not invent or publish one.
- Yandex index data and Bing sitemap processing were still pending when this note was updated.
- Google's URL Inspection "Request indexing" quota had been reached on the earlier batch; retry on the scheduled follow-up, not in a loop.
- Baidu and other account-gated engines are not verified or submitted.
