# Vanitas personal portfolio / Cloudflare Workers preview

This branch preserves the original static portfolio, English `/` and Arabic `/ar`, profile data, project filter, GitHub and live community endpoints, IndexNow verification, sitemap, and legacy migration rules. No database or new secrets are required. Source remains under the original license.

## Local and CI
- Install: `npm ci`
- Build + source tests: `npm run build && npm test`
- Native Cloudflare Workers Build command: `npm run build:cloudflare`
- Deployment command (authorized account only): `npm run deploy:cloudflare`
- Safe validation: `npx cf deploy --prebuilt --no-provision --dry-run`

The native build uses Cloudflare CLI and its official Vite plugin. It replaces the intermediate Vite static assets with the exact generated bilingual `dist`, retaining the bundled Worker. The build creates `worker-artifact/asset-manifest.json` with the SHA256 and sizes of the 16 actual files, `worker-static-assets.mjs` for the ASSETS binding, and a reproducible self-contained fallback module for API deployment if static asset upload is unavailable. Generated artifacts are not tracked.

The configured Worker name is `vanitas-profile-v2`. No route or custom domain is configured by source. The Root deployment owner must verify preview, DNS and dependent subdomains separately before production cutover. Preview host responses emit `X-Robots-Tag: noindex, nofollow`; only the canonical apex receives HSTS (no includeSubDomains). The Worker serves exact assets with `htmlHandling: "none"` and canonicalizes Arabic trailing slash; unknown paths remain 404. The original Vercel files remain for rollback and are not modified.

Legacy redirect handling is based on the unchanged `legacyRoutes.mjs`. The Worker accepts GET/HEAD, uses existing 301 target semantics, preserves query parameters, validates wiki redirects with upstream HEAD, returns 404 for missing links and 503 with Retry-After for temporary upstream failure.

Native local tests: check both language variants, sitemap, profile metadata, legacy destination fixtures and Worker response/security fixtures. No GitHub Actions workflow is configured; use the connected Cloudflare Workers Builds repository integration to avoid consuming Actions minutes.

The former portrait URL returned HTML rather than a valid image at inspection; the redesigned hero uses the project's own existing VANITAS emblem (SVG) rather than an unverified or fabricated portrait. Client-side external stats are optional and errors display an unavailable status.
