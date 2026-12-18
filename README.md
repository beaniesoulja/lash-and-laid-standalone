# Lash & Laid website and journal

This is the independent, self-hosted Lash & Laid booking website, with an Egyptian Arabic version and a bilingual journal. It has no customer checkout or website administration area.

The production canonical URL is `https://www.lashandlaid.com`. The apex domain and Cloudflare Pages project hostname permanently redirect to this `www` address while preserving the request path and query string.

## Included

- Responsive branded landing page
- Egyptian Arabic homepage and service pages under `/ar/`, with RTL layout and a visible language switch
- Bilingual journal (`/blog/` and `/ar/blog/`) with four launch guides per language
- Mobile-first navigation and landing animation
- Hair and lash service presentation
- Appointment request form with international WhatsApp numbers and optional email
- Optional private inspiration-photo uploads
- Secure booking storage through Supabase
- Google Sheets and email booking notifications
- Session-level UTM campaign capture on saved requests and opt-in GA4/Meta funnel events (IDs must be configured)
- Branded, mobile-friendly HTML staff and optional customer emails with plain-text fallbacks and one-tap WhatsApp follow-up
- WhatsApp handoff containing the booking reference
- Instagram, TikTok, Snapchat, and WhatsApp links
- Reciprocal `hreflang` annotations, `x-default` to English, and a sitemap covering both languages

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm start` in this folder.
3. Open `http://127.0.0.1:3000`.

## Content and static builds

The site is still plain static HTML, but the repeated page shells are generated. English remains at the existing root URLs. Arabic uses the same page paths under `/ar/`:

| Source | Feeds |
| --- | --- |
| `public/index.html` | English homepage and shared English header, footer, booking dialog and consent panel |
| `public/ar/index.html` | Arabic homepage and shared Arabic header, footer, booking dialog and consent panel |
| `scripts/build-service-pages.mjs` + `content/service-pages.ar.mjs` | The four English and four Arabic service pages under `/` and `/ar/` |
| `content/blog-posts.mjs` + `content/blog-posts.ar.mjs` | The journal indexes and four articles per language under `/blog/` and `/ar/blog/` |
| `scripts/build-blog.mjs` | Journal pages and the three-card homepage teasers |
| `scripts/build-sitemap.mjs` | `/sitemap.xml` for all English and Arabic URLs |

After editing any content or shared homepage markup, run:

```sh
npm run build
npm run check
npm run check:pages
```

`npm run build` does not change either homepage outside the `BLOG_TEASERS_START` / `BLOG_TEASERS_END` markers. Generated pages copy the corresponding language's header, footer, dialog and consent panel, so keep their structural hooks intact. Each homepage header needs one `<a data-lang-switch ...>` pointing at the other language; generated pages retarget it to the equivalent page.

To add an article, add one object with the same slug and fields to both blog content modules, then run `npm run build`. The English and Arabic slug lists must match. The sitemap takes article dates from each language's `updatedAt`; bump `updated` in `scripts/build-sitemap.mjs` when the static page copy or shared header/footer changes.

Language variants use separate URLs, reciprocal `hreflang` annotations and `x-default` to English. There is no IP or browser redirect: Google's guidance is to let users and search engines reach both versions, and the header switch gives visitors the choice.

## Social link previews

Every page has Open Graph and `summary_large_image` X/Twitter metadata for WhatsApp, Instagram/Meta and other link-preview crawlers. The image is a 1200x630 JPEG (about 60-120 KB) in `public/assets/social/`, not the portrait WebP used in the page design. Preview titles and descriptions follow the page's language; the five cards are shared across both languages.

The cards are generated from the original studio photos and can be rebuilt with Pillow:

```sh
python3 -m pip install Pillow
python3 scripts/build-social-images.py
```

`npm run check:pages` now also validates that every one of the 20 pages has matching OG/Twitter tags, a 1200x630 JPEG image, alt text, and a file under 300 KB. When page titles or descriptions change, `npm run build` refreshes the metadata. Social apps cache previews: after deploying, refresh through Meta's Sharing Debugger and share the live URL in a fresh chat to test WhatsApp/Instagram.

## Host with Docker

```sh
docker build -t lash-and-laid .
docker run -d --name lash-and-laid -p 3000:3000 lash-and-laid
```

The container is stateless. Booking information is stored in Cloudflare D1 and private photos in R2 through the same-origin Cloudflare Worker, not on the website host.

## Host on Cloudflare Pages

The production website can be deployed as a static Cloudflare Pages project:

1. Connect this GitHub repository to Cloudflare Pages.
2. Use `main` as the production branch.
3. Leave the framework preset and build command empty.
4. Set the build output directory to `public`.
5. Add the final custom domain when it is ready.

The `public/_headers` file applies the same security headers as the local Node.js server. Booking rate limiting and validation run at the Cloudflare Worker endpoint. No persistent website disk is required.

The Node server in this repo handles directory-index routes and the bilingual paths. Cloudflare Pages serves the static directory files natively. After a Cloudflare deploy, re-check the 20 sitemap URLs, slashless redirects and both language versions.

Once the final domain is known, restrict the booking endpoint's allowed browser origin to that domain.

## Booking flow

When a customer submits the form:

1. The booking and any optional photos are stored privately in Supabase.
2. The booking is copied to the Lash & Laid Google Sheet.
3. A notification email is sent to `Lashandlaid@gmail.com`.
   The version-controlled Apps Script source is in `google-apps-script/Code.gs`; its webhook secret stays in Apps Script properties and is never committed.
4. If the customer supplied an email address, they receive a branded acknowledgement with their reference and an explanation that staff confirmation will follow shortly.
5. A clear confirmation screen shows the booking reference and a WhatsApp button.
6. The customer opens WhatsApp, reviews the pre-filled message, and taps Send. Opening WhatsApp does not send the message automatically.

The requested date is not automatically confirmed. Lash & Laid contacts the customer to mutually agree on the final date and time.

Contact details are collected only to review the appointment request, contact the customer, and arrange the service. Booking records are stored privately in Supabase; they are not used for unrelated marketing.

## Measure bookings before advertising

Use tagged campaign links, for example `https://www.lashandlaid.com/?utm_source=instagram&utm_medium=paid_social&utm_campaign=october_lashes`. The five standard UTM fields are retained for the visitor's current browser session and saved with a successful request in private Supabase and Google Sheets. They do not include the customer's name, contact details, or booking reference. The sheet's new campaign headings are added in columns O:S when the updated receiver handles its first booking.

`public/analytics.js` prepares three distinct events: `booking_start` when the form opens, GA4 `generate_lead` / Meta `Lead` **only after the request is saved**, and `whatsapp_click` when a WhatsApp link is tapped. The WhatsApp event does not prove the customer sent the message. No Google or Meta tag loads until a visitor opts in; the footer lets them revisit that choice. Add the real `data-ga4-id="G-…"` and `data-meta-pixel-id="…"` values to the analytics script tag in `public/index.html` after those accounts are created. Until then, no third-party events are sent. Do not put client contact details or booking references into analytics events.

For the current Cloudflare backend, campaign columns are included in the D1 schema. Test one clearly identified request with a tagged link and verify its UTM columns in both D1 and Sheets. Separately verify GA4 DebugView and Meta Test Events after consenting, and confirm no tags load after rejecting tracking. Mark GA4 `generate_lead` as a key event for Google Ads import. The private status workflow and campaign report are in `supabase/README.md` and `supabase/reports/campaign_performance.sql`.

## Cloudflare migration

Current backend configuration, staff workflow, verification, and rollback instructions are in [cloudflare/README.md](cloudflare/README.md). The Supabase code is retained as the legacy implementation and recovery reference.
