# Lash & Laid booking receiver

`Code.gs` is the source for the Google Apps Script web app that receives the server-side Supabase notification, appends the booking to the private Google Sheet, and emails the Lash & Laid team.

The staff notification uses email-client-safe table markup, inline CSS, a plain-text fallback, a WhatsApp follow-up button, a booking-tracker button, and a clear notice that the requested date is not yet confirmed.

When the customer supplies a valid required email address, the receiver also sends a branded thank-you email. It confirms that the request was saved, shows the customer's name, service, preferred date, WhatsApp number, email and booking reference, explains that the date is still pending, and tells the customer to expect confirmation shortly. No customer email is sent when the email is missing or invalid.

Customer email language follows the booking page. The Worker sends `language: "ar"` for `/ar/` submissions and `language: "en"` otherwise (missing or unknown values default to English). Arabic submissions get an RTL HTML and plain-text customer email with Egyptian Arabic copy, Arabic service labels, Arabic weekday/month names, formatted Egyptian WhatsApp numbers, and LTR-isolated phone/email/reference values in an RTL layout. The staff email remains English and adds a `Language` row; for Arabic customers its WhatsApp follow-up button starts an Arabic message. The four service values stay canonical in D1/Sheets.

The receiver also writes optional UTM source, medium, campaign, content, and term into columns O:S of the private Bookings sheet. These are campaign labels for attribution, not customer contact details or proof an ad was displayed. The updated code adds those column headings if they are blank.

## Deployment

1. Paste `Code.gs` into the existing **Lash & Laid Booking Receiver** Apps Script project.
2. Keep `BOOKING_WEBHOOK_SECRET`, `RESEND_API_KEY`, and `RESEND_FROM_EMAIL` in Apps Script properties. Never place secret values in this repository. The existing live receiver sends through Resend from `noreply@lashandlaid.com`; preserve that provider and the WhatsApp-only contact guidance.
3. Save the project.
4. Edit the existing web-app deployment, select **New version**, and deploy it without changing the web-app URL.
5. Submit a clearly labelled test request in each language and confirm the Cloudflare D1 record, Google Sheets row, staff notification and localised HTML customer email.

The spreadsheet ID and notification inbox are operational configuration for this business. All credentials and webhook secrets remain outside the repository.

On 2026-10-11, deployment version 8 added campaign columns and formula-safe spreadsheet cells to the existing live Resend receiver without changing its web-app URL or access settings. No real booking or email was sent as part of that deployment verification.

## Ownership and live deployment

On 2026-12-18 the **Lash & Laid Booking Receiver** project was transferred from `lashandlaid@gmail.com` to `beanie.m4a@gmail.com` and re-authorised for the new owner. Deployment version 9 uses the same web-app URL and deployment ID, executes as `beanie.m4a@gmail.com`, and remains accessible to anyone with the URL.

Because the web app executes as its owner, `beanie.m4a@gmail.com` must also be able to edit the private **Lash & Laid Booking Tracker** spreadsheet. The sheet is still owned by `lashandlaid@gmail.com` and is shared with `beanie.m4a@gmail.com` as Editor. Keep that access when changing either account. The staff inbox remains `lashandlaid@gmail.com`.

The 2026-12-18 live verification used a labelled Arabic request, `LL-261218-1016`: both D1 notification statuses were `sent`, the tracker row was appended, the Arabic customer email arrived at the test address, and the English staff email showed `Language: Arabic`. The test rows were removed from D1 and the tracker after verification; an earlier failed test row is covered by the same local-only backup.

## Delivery retries

Before publishing this revision, verify that tracker columns T and U are available for staff and customer email status. The receiver sets their row 5 headings and refuses to replace unrelated headings. New rows start with pending status. Each successful provider response changes the corresponding status to accepted. This records provider acceptance only. A retry uses the same booking reference and skips accepted messages. Historical rows with no status require manual review. WhatsApp remains the recommended support channel. Customer email replies route to CONFIG.notifyEmail.

Run `npm test` with Node 24+ to exercise the Worker and receiver locally. Run `npm run test:browser` after `npm ci` with Chrome installed for the English and Arabic booking flows. Both suites simulate external delivery.
