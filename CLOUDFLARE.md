# Cloudflare zone notes

Updated 18 December 2026 for `lashandlaid.com` (zone ID `f88a6222ca0b9cb4a3552c628be01d6e`).

## Canonical host and redirects

`https://www.lashandlaid.com` is the only indexable host. The host-level redirects are configured in the Cloudflare dashboard and are not stored in this repository. Path-level legacy article redirects (old New Cairo slugs to the current Cairo slugs) are in `public/_redirects`. The live host rules were verified on 18 December 2026:

| Request | Result |
| --- | --- |
| `http://lashandlaid.com/hair-services/?utm_source=test` | Cloudflare Always Use HTTPS: `301` to the same URL over `https://` |
| `https://lashandlaid.com/hair-services/?utm_source=test` | Redirect Rule: `301` to `https://www.lashandlaid.com/hair-services/?utm_source=test` |
| `https://lash-and-laid-standalone.pages.dev/hair-services/?utm_source=test` | Redirect Rule: `301` to `https://www.lashandlaid.com/hair-services/?utm_source=test` |
| `http://www.lashandlaid.com/hair-services/?utm_source=test` | Cloudflare Always Use HTTPS: `301` to the same URL over `https://` |
| `https://www.lashandlaid.com/hair-services?utm_source=test` | Cloudflare Pages: `308` to `/hair-services/?utm_source=test` |
| `https://www.lashandlaid.com/ar/hair-services?utm_source=test` | Cloudflare Pages: `308` to `/ar/hair-services/?utm_source=test` |

The path and query string are preserved. Cloudflare Pages serves the static files from `public/`; the custom www domain is the production origin used by the generators and sitemap.

When rebuilding the zone in another account, recreate:

1. The proxied DNS records for `lashandlaid.com` and `www.lashandlaid.com`.
2. **SSL/TLS → Edge Certificates → Always Use HTTPS** (or the equivalent HTTP-to-HTTPS redirect rule).
3. **Rules → Redirect Rules** for the apex host and the `lash-and-laid-standalone.pages.dev` project host, both targeting `https://www.lashandlaid.com` with a `301` and the original path/query preserved.
4. The Cloudflare Pages custom domain and deployment connection described in [README.md](README.md).

## CSP and Bot Fight Mode

`public/_headers` sends the strict site CSP. Do not add `'unsafe-inline'` to `script-src` just to silence a console warning.

On the Free plan, **Bot Fight Mode** automatically enables **JavaScript Detections**. That feature injects a per-request inline bootstrap containing `window.__CF$cv$params` and loads `/cdn-cgi/challenge-platform/scripts/jsd/main.js`. The inline bootstrap cannot be hash-allowed because the ray ID and timestamp change on every response, so it violates the strict CSP.

The fix applied on 18 December 2026 was to turn **Bot Fight Mode off** under **Security → Settings → Bot traffic**, and also set `enable_js: false` and `fight_mode: false` through the zone Bot Management API. Turning the dashboard switch off alone left `enable_js: true`, and the injected script was still present. The Bot Management values were then verified as:

```text
enable_js: false
fight_mode: false
```

After that change, fresh live HTML no longer contained `__CF$cv$params` or `challenge-platform`. A temporary, 7-day token with only `Zone → Bot Management → Edit` for `lashandlaid.com` was used for the API change and then revoked. It is not part of the repository or the site.

If Bot Fight Mode is ever re-enabled, JavaScript Detections can return and the CSP violation will come back. Before enabling it, confirm the CSP approach for that plan (Cloudflare documents nonce support for JavaScript Detections) or accept that the injected bootstrap is blocked. Re-check live HTML after any bot-setting change:

```sh
curl -sS https://www.lashandlaid.com/ | grep -c '__CF\$cv\$params'
# expected: 0
```

The other security settings were left alone; Bot Fight Mode was not replaced with a broader CSP exception.
