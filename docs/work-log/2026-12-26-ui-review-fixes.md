# 2026-12-26 — UI review & fixes (MUDQOW Solutions site)

## Goal
Review the MUDQOW Solutions single-page "deck" site (`site/index.html`, `site/styles.css`, `site/app.js`) in a real browser at desktop and phone widths, in dark and light themes, and fix every real UI/UX/a11y defect found. Keep the locked brand palette (`brand/tokens.css`), typography and the 100dvh view-switcher structure. No new dependencies.

## Status
- [x] Read brand guidelines, tokens, HTML, CSS, JS
- [x] Design lint and Playwright captures: 1440x900, 1366x768, 1280x720, 1024x768, 768x1024, 390x844, 360x740, 320x568, dark + light
- [x] Interaction + contrast + a11y audit (drawer, accordion, filters, forms, stars, touch targets, labels, header fit)
- [x] Fixes in `site/styles.css`, `site/index.html`, `site/app.js`
- [x] Re-run design lint + browser checks + screenshots (clean: no console errors, no failed requests)

## What changed

### site/index.html
- Early inline theme script reads `mudqow-theme` before paint (no dark flash for light users); meta description added.
- Theme toggle: `aria-label="Switch to light mode"`, `aria-pressed="true"`, `title` (synced by JS).
- Quote drawer: `role="dialog"`, `aria-modal="true"`; closed drawer made `inert` by JS; no hidden controls in tab order.
- Services radios: `tabindex="-1"`/`aria-checked` + `data-cta` labels so the hero CTA text no longer mutates.
- Workflow: tab ids, `aria-controls`, `role="tabpanel"` + `aria-labelledby` on cards; removed bogus `role="tablist"` on `.svc-index`.
- Gallery filter: role `tablist`/`tab` replaced with `role="group"` + `aria-pressed` buttons (matches a filtered gallery, not tabs).
- Review stars: `role="radio"`, `aria-checked`, roving `tabindex`, `aria-label` per star.
- Form fields: `aria-label` on review name/text and contact name/email/message; autocomplete hints.
- Ambient `<video>`: removed `autoplay`, `preload="none"`; JS plays it only while Gallery is the active view (and not under reduced motion).

### site/styles.css
- Theme-aware custom cursor (no lime/purple blend artifact on light pages); hidden while drawer is open; fixed a broken `.wc` cursor rule.
- Wordmark scaled to 114px wide (brand minimum 110px), sub-label 11.5px; header fits 360px and 320px phones via a ≤400px rule (verified 320px inside nav pill).
- Light-mode `.drawer-status` uses Studio Forest (was lime on near-white ~1.3:1); placeholder colour set to `--muted-foreground` (6.2:1 dark / 7.6:1 light).
- Star buttons: 36px targets, `--muted-foreground` inactive, brand colours active; `color-scheme` light/dark on `html` and `.dark` for native selects/scrollbars.
- Service accordion panels: `visibility: hidden` when collapsed so inner buttons are not focusable; grid row stays `0fr`.
- Hero H1 min size 38px (matches brand mobile type scale).
- Crop marks positioned (previously dead CSS; `.cm-*` corners).
- Focus rings: inset ring for `.wf-step` and `.prompt-pill` inside clipped containers; `.filter-pill` ring inset so the horizontal scroller does not clip it.
- Mobile (≤960px): view padding 92px top / 106px bottom (headings clear fixed header, content clears scene pill), reviews list no longer double-scrolls, bottom scrim behind the scene pill so text stays legible, 34px prev/next targets, filter pills 38px tall, channel links 44px tall.
- Reviews grid `align-items: start` so the form card no longer stretches to match the list height.
- Theme dot is a half-filled contrast circle; hero CTA unchanged aside from label sync.

### site/app.js
- `syncThemeToggle()` keeps `aria-pressed`, `aria-label`, `title` in sync on load and after toggling.
- Ambient video play/pause tied to active view; honours `prefers-reduced-motion`.
- Hero quick-check: CTA label from `data-cta`; radiogroup arrow/Home/End keys with `stopPropagation` (doesn't trigger view switching).
- Workflow tabs: roving `tabindex`, arrow/Home/End keys, `aria-selected`.
- Gallery filters: `aria-pressed`, centres the clicked pill on mobile.
- Reviews: star picker `aria-checked` + roving tabindex + arrow keys; localStorage entries coerced/sanitized (`cleanReview`) before render, non-array storage guarded.
- Quote drawer: opening stores the trigger, focuses close button, sets background children `inert`, traps Tab/Shift+Tab inside the dialog, restores focus on close; Escape/backdrop close idempotent; background content unreachable while open.

## How to verify
- `node --check site/app.js` → OK.
- `python3 ~/.config/opencode/scripts/designlint.py site` → **0 errors, 20 warnings** (all warnings are gradients/shadows inherent to the cinematic brand layer; repo has no DESIGN.md).
- Playwright (Chromium, `/tmp/opencode/ui-review/`):
  - `shoot.js`: 8 views × desktop 1440x900 + mobile 390x844 × dark/light; final run reported **no console errors and no failed requests**.
  - `interact.js`: drawer closed controls hidden; tab sequence stays inside drawer and wraps; focus returns to trigger after Escape; hero CTA stays "Send spec for same day print" after selecting same-day row; light status colour is `brand-primary`; gallery filter works; review post persists.
  - `audit.js`: placeholders 6.2:1 (dark) / 7.6:1 (light); labels all present; collapsed service buttons not focusable; wordmark 114.3px; no small targets on reviews/gallery; contact channel links fixed.
  - `final-check.js`: no horizontal overflow; header CTA inside nav pill at 320/360/1440; gallery video `paused:false` and `readyState:4`; no page errors.
- Could not test real-phone touch gestures, screen readers (VoiceOver/NVDA), or the Vercel serverless endpoints locally (static `python -m http.server` returns 501 for POST; fallback mailto path verified in-browser).
- In-app browser check (OpenCode browser tab, 470x881 mobile layout): all 8 views switch with no console errors or horizontal overflow; gallery filter, services and FAQ accordions, review star picker + submit, drawer open/submit/Escape focus return, and theme toggle all passed. WhatsApp handoff from both the contact button and the quote drawer resolves to `https://wa.me/2348168214878` with the message pre-filled. Test review and form values were cleared and the tab reloaded.

## Decisions and trade-offs
- Home view stays a cinematic dark hero in both themes (existing brand decision); light-mode overrides only apply to scene chrome there.
- Added two bottom-scrim gradients on mobile and kept existing gradient system (informational lint warnings) rather than restructure the ambient visuals.
- Filter controls treated as toggle buttons (`aria-pressed`), not tabs, because they filter one gallery rather than swap tab panels.
- Drawer modality implemented with `inert` + Tab trap rather than adding a focus-trap dependency.
- Review cards keep their `--radius-lg` radius (existing visual language) rather than switching to chamfered panels.
- No dependency changes; no file outside `site/` changed except docs.
- Real WhatsApp number supplied: `+234 816 821 4878` (wa.me `2348168214878`), updated in `site/app.js` config and `site/index.html` channel link. Email `hello@mudqowsolutions.com` remains as supplied.

## Settings and manual steps
- Deployment (`vercel.json`) rewrites `/`, `/styles.css`, `/app.js`, `/assets/*` but not `/brand/tokens.css`, which `site/index.html` links via `../brand/tokens.css`. On Vercel the tokens stylesheet may 404; add a rewrite/route for `/brand/tokens.css` or inline tokens before launch. Not changed here (deploy config change needs approval).
- Confirm `vercel.json` serves `/site/assets/*` or the site is deployed with `site/` as root.
- Update `STUDIO_CONFIG.whatsappNumber` in `site/app.js` and the `wa.me` link in `site/index.html` with the real business number.

## Follow-up: hero review
- Reviewed hero at 1440/1600/1920/1366/1024/768/390/360/320 in both themes plus `prefers-reduced-motion`.
- Fixed: H1 third line ("tech under one roof.") wrapped to a fourth line with orphaned "roof." at ≥1440px (needed 681–693px in a 670px column at 74.88–76px). Capped `.display-h1` max at `4.5rem` (72px); now 3 lines at 1440/1600/1920 (73px each), unchanged at 1366/1024/768/390. Design lint still 0 errors / 20 warnings.
- Passed: heading order (single H1), arrow-key radiogroup + CTA label sync without switching views, reduced-motion disables line reveal/Ken Burns and hides cursor dot, contrast of H1/lead/panel on scrim, panel heights and button sizes at 1024–1920, no horizontal overflow at any width.
- Open (optional polish, not changed): on 360/320 the H1 breaks "final-year" after the hyphen into 6 lines and hero actions stack; at 320x568 the scene pill overlaps the primary CTA on first paint (content is scrollable, 106px bottom clearance). Hero CTA "Send spec for same day print" could read "Send spec for same-day order" to match the ID cards/flyers row. Light theme keeps the hero dark while the header switches to light glass (intentional cinematic hero, no contrast issue).

## Hosting (in progress)
- User asked: "host it".
- Goal: get the site live on a public URL; confirm production routes for `brand/tokens.css`, assets and `/api/*`; verify the deployed page in a browser.
- Status: checking available deploy credentials/hosts (gh authenticated as `zacjactech`; no Vercel token/CLI session found yet).

## Next steps
1. Confirm Vercel routing for `brand/tokens.css` and media assets; retest forms against deployed `/api/*`.
2. Add a `DESIGN.md` from `brand/brand-guidelines.md` so design lint can downgrade/allow the intentional gradient layer.
3. Optional: add tests for drawer focus trap and storage sanitization if the site moves into a bundled workspace (currently no test runner in the repo).
