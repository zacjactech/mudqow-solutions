# STATUS — MUDQOW SOLUTIONS

## Current (2026-12-26)
- **Live:** https://mudqow-solutions.vercel.app/ (Vercel project `keyraldev-1660s-projects/mudqow-solutions`, production deploy of `main`; latest deployment `mudqow-solutions-4r7dpn6se-…`).
- **Section-switch sensitivity fixed:** wheel step 32px → 100px, swipe 48px → 80px, momentum tail can no longer flip a second view (quiet-gesture lock + 850ms cooldown), horizontal drags ignored, inner scroll takes priority. Verified locally and on production.
- **Source:** https://github.com/zacjactech/mudqow-solutions (public, `main`). New commits: push to `origin main`.
- **Deploy:** `pnpm dlx vercel deploy --prod --yes` from repo root (CLI logged in as `keyraldev-1660`; `.vercel/` linked). No GitHub auto-deploy yet (`vercel git connect` optional).
- UI/a11y fixes, hero H1 fix and hosting details: `docs/work-log/2026-12-26-ui-review-fixes.md`.
- Verified live: `/`, `/brand/tokens.css`, `/styles.css`, `/app.js`, `/assets/*` all 200; all 8 views switch on desktop + mobile in dark/light with no console errors, failed requests or overflow.

## Open / next
- **Email relay not configured:** no Vercel env vars yet, so `/api/quote`, `/api/contact`, `/api/newsletter` return 503 and the site falls back to `mailto:hello@mudqowsolutions.com` (WhatsApp flows work). Add `RESEND_API_KEY` (+ `RESEND_AUDIENCE_ID` for newsletter; optional `STUDIO_TO_EMAIL`, `STUDIO_FROM_EMAIL`) in Vercel, then redeploy to enable direct email.
- Optional: `pnpm dlx vercel git connect` for auto-deploy on push; footer pass, small-screen hero polish, `DESIGN.md`, favicon.
- Not tested: real device touch gestures, screen-reader passes (VoiceOver/NVDA).
- GitHub Pages copy exists but `*.github.io` is blocked on this network; ignore it.

## Notes
- Static HTML/CSS/JS (`site/`) + Vercel serverless functions (`api/`); tokens in `brand/tokens.css`; no build step, no package manager.
- Do not commit `.env.local` or `.vercel/` (ignored). Root `index.html` was removed; `/` is served by the `vercel.json` rewrite.
