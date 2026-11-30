# HANDOVER — Aadit Ajay Portfolio + Supabase CMS

Prepared 30 Nov 2026 for the next coding agent. Written from inspection of the working tree; nothing was
modified, staged or committed while preparing it. Items that could not be verified are marked **[UNVERIFIED]**.
No secrets are included here — environment variables are listed by name only.

> ⚠️ **Read §8.3 first.** The live Supabase release references image files that were deleted (converted to
> `.webp`) after the content import. Deploying the current code with `CMS_SOURCE=supabase` would show broken images.

---

## 1. Project overview

### 1.1 Architecture
A personal portfolio (Next.js App Router) with editorial pages and heavy custom visuals. Content is being moved
from local TypeScript files into a Supabase-backed CMS:

```
content/*.ts ──(one-off seed)──► Supabase draft tables ──publish_site()──► public.releases (v1, v2, …)
                                       ▲ admin-only (RLS)                    │ public reads live row only
                                       │                                     ▼
                              /admin (login, publish,              getSiteContent()  ← all pages/components
                               history, restore)                   lib/cms/get-content.ts
```
`CMS_SOURCE` selects the source: `files` (content/*.ts) or `supabase` (live release).

### 1.2 Stack (from package.json)
| Package | Version | Use |
| --- | --- | --- |
| next | ^16.4.6 | App Router, `proxy.ts` (Next 16 name for middleware), `unstable_cache`, `updateTag` |
| react / react-dom | ^19.3.1 | `useActionState` in admin |
| typescript | 7.0.2 | strict, `@/*` path alias (tsconfig.json) |
| gsap | ^3.15.1 | ScrollTrigger-driven arc carousel, glass carousel animations |
| three | ^0.187.0 | WebGL liquid-glass lens (`components/ui/LiquidGlassCarousel.tsx`) |
| @supabase/supabase-js | ^2.119.2 | data access |
| @supabase/ssr | ^0.12.7 | cookie sessions (server, browser, proxy) |
| dev: pg, dotenv | ^8.23.1, ^18.0.10 | CMS scripts (migrations/seed/tests) |
| dev: puppeteer-core, pixelmatch, pngjs | ^25.19.0, ^8, ^7 | browser tests, visual regression |

No Tailwind, no UI kit. Styling is hand-written CSS: `styles/globals.css` (~3,000 lines, design tokens at top)
and `styles/admin.css` (admin only, scoped under `.adm`). Fonts via `next/font/google`: Outfit, IBM Plex Mono, Caveat.

### 1.3 Structure
```
app/
  layout.tsx            root layout: fonts, generateMetadata(), <SiteChrome> wraps SmoothScroll/Nav/Footer
  page.tsx              Home
  about/ experience/ projects/ events/ testimonials/ contact/   public pages (page.tsx each)
  not-found.tsx, sitemap.ts, robots.ts, icon.svg, opengraph-image.jpg
  admin/
    layout.tsx          admin shell, imports styles/admin.css, force-dynamic, noindex
    page.tsx            overview (status, counts, publish, history/restore)
    actions.ts          server actions: publishAction, restoreAction, signOutAction
    PublishControls.tsx client: PublishForm, RestoreButton
    login/page.tsx, login/LoginForm.tsx
components/             public UI (see §3.4 / §8.1)
  ui/LiquidGlassCarousel.tsx, ui/liquid-glass-carousel-utils/webgl-error-boundary.tsx
content/                site.ts, experience.ts, projects.ts, events.ts, testimonials.ts  (legacy source)
lib/
  cms/types.ts          SiteContent type (the contract)
  cms/files-source.ts   filesContent (ONLY module allowed to import content/*)
  cms/get-content.ts    getSiteContent(), getLiveRelease(), cmsSource(), CMS_TAG
  cms/fallback-release.json   generated, git-ignored
  supabase/server.ts    supabaseServer(), requireAdmin()
  supabase/browser.ts   supabaseBrowser()
  utils.ts              cn()
proxy.ts                guards /admin/**
supabase/migrations/    0001_cms_schema.sql, 0002_grants.sql
scripts/cms/            env.mjs, check-env.mjs, migrate.mjs, seed.mjs, pull-fallback.mjs,
                        register-ts.mjs, ts-hooks.mjs, pooler-url.mjs, test-security.mjs, test-publish-e2e.mjs
tests/                  lib.mjs, smoke.mjs, visual.mjs (screenshots in tests/visual/, git-ignored)
docs/cms/               01-phase-1-audit.md, 02-supabase-setup.md, 03-cms-architecture.md
AGENTS.md, CLAUDE.md    agent rules (CLAUDE.md just points to AGENTS.md)
public/                 images (now .webp), icons/Icon.svg, "Aadit Ajay Resume Pink.pdf"
figma-export/           stale HTML snapshots for Figma import (git-ignored)
```

### 1.4 Entry points
- Public: `app/layout.tsx` → page files. Every page/component that needs content calls `await getSiteContent()`.
- Admin: `proxy.ts` (matcher `/admin`, `/admin/:path*`) → `app/admin/layout.tsx` → `app/admin/page.tsx` / `login`.
- Tooling: npm scripts (§5).

---

## 2. Supabase CMS architecture

Supabase project: created by the owner in region **ap-south-1 (Mumbai)**. Project ref intentionally omitted.

### 2.1 Tables (all in `public`, defined in `supabase/migrations/0001_cms_schema.sql`)
Common columns on every content table: `id uuid pk`, `sort_order int`, `is_visible bool`, `archived_at timestamptz`,
`needs_review bool`, `created_at`, `updated_at`, `updated_by uuid`.

| Table | Specific columns | Maps to `SiteContent` key |
| --- | --- | --- |
| `site_settings` | `singleton bool unique check`, name, url, email, location, roles text[], tagline, description, resume_url, portrait_url, placeholder_url | `site` (+ `placeholder`) |
| `social_links` | label, href, handle | `site.socials` |
| `nav_items` | href, label | `nav` |
| `education` | institution, degree, detail, years | `education` |
| `skill_groups` | group_name, items text[] | `skills` (`group`) |
| `certifications` | name, issuer | `certifications` (`by`) |
| `organisations` | slug unique, ref, name, short, category, since, until, status ('current'/'archived'), description, involvement, initiatives text[], annotation | `organisations` (`id` = slug) |
| `roles` | **organisation_id → organisations.id (on delete cascade)**, title, unit, location, start_label, end_label, status, note, points text[] | `roles` (object keyed by org slug) |
| `outcomes` | figure, label, context | `outcomes` |
| `projects` | slug unique, number, name, kicker, category, intro, problem, what, contribution, stack text[], highlights jsonb, image, github, live, pending text[], featured bool | `projects` |
| `experiments` | slug unique, image, name, note, stack text[], status | `experiments` (currently 0 rows) |
| `events` | slug unique, group_label, title, subtitle, date_label, location, organisation, role, about, contribution, facts jsonb, image, featured | `events` |
| `initiatives` | name, role, date_label, summary | `moreInitiatives` |
| `testimonials` | quote, name, designation, organisation, context, photo | `testimonials` |
| `testimonial_slots` | label | `testimonialSlots` |
| `media` | storage_path unique, mime, width, height, bytes, alt, caption, category | (not used by the site yet) |
| `releases` | version int pk, snapshot jsonb, is_live bool, note, published_at, published_by | — |
| `content_revisions` | id identity, table_name, row_id, op, before jsonb, after jsonb, actor, at | audit log |
| `admins` | user_id → auth.users (cascade), created_at | authorisation |
| `cms_meta.migrations` | name pk, applied_at | migration tracking (created by `scripts/cms/migrate.mjs`) |

Index: `roles_org_idx (organisation_id, sort_order)`; partial unique `releases_one_live on releases(is_live) where is_live`.

### 2.2 Functions
| Function | Security | Purpose |
| --- | --- | --- |
| `is_admin()` | definer, `search_path=''` | `exists(admins where user_id = auth.uid())`; executable by anon/authenticated |
| `cms_touch()` | trigger | sets `updated_at`, `updated_by = auth.uid()` |
| `cms_audit()` | definer trigger | writes before/after JSON to `content_revisions` |
| `cms_prepare_table(t)` | migration helper | enables RLS, revokes anon, creates `<t>_admin_all` policy and `<t>_touch` / `<t>_audit` triggers |
| `build_snapshot()` | invoker | builds the full `SiteContent` JSON from visible, non-archived rows ordered by `sort_order`. Optional TS fields are omitted when null (`jsonb_strip_nulls`); nullable-required fields keep `null`; `featured` only emitted when true |
| `publish_site(note)` | definer | admin check → `build_snapshot()` → advisory lock → new version, flips `is_live` |
| `restore_release(target)` | definer | admin check → copies an old snapshot into a NEW live version (note "Restore of vN") |

Execute grants: `publish_site`, `restore_release`, `build_snapshot` → `authenticated` only (revoked from public/anon).

### 2.3 RLS and grants
- Every content table: RLS on, policy `<table>_admin_all` FOR ALL TO authenticated USING/WITH CHECK `is_admin()`.
  `0002_grants.sql`: `revoke all … from anon`; `grant select, insert, update, delete … to authenticated`.
- `releases`: `releases_public_live` (select to anon, authenticated using `is_live`), `releases_admin_read`
  (select to authenticated using `is_admin()`); **no write policies**; grants: select only.
- `admins`: `admins_self_read` (own row); `content_revisions`: `revisions_admin_read`.
- Admin membership is granted only by `scripts/cms/migrate.mjs` (inserts the auth user matching `CMS_ADMIN_EMAIL`).
  Currently **1** admin.
- Note: explicit grants (0002) were required because tables created through the pooler did not receive Supabase's
  default privileges.

### 2.4 Authentication & sessions
- Supabase Auth, email + password. **Public sign-ups disabled** (verified: "Signups not allowed for this instance").
- Sessions are cookies via `@supabase/ssr`.
- `proxy.ts`: refreshes the session cookie; signed-out requests to `/admin/**` (except `/admin/login`) → 307 to
  `/admin/login`; sets `X-Robots-Tag: noindex` and `Cache-Control: no-store`. If Supabase env is missing → `/admin/login?error=config`.
- `requireAdmin()` (`lib/supabase/server.ts`): `auth.getUser()` + `rpc('is_admin')`; redirects to login
  (`?error=forbidden` for non-admins). Called by `app/admin/page.tsx` and every server action.
- `LoginForm` also calls `is_admin` after sign-in and signs non-admins straight out.

### 2.5 Content fetching
`lib/cms/get-content.ts`:
- `getSiteContent()` (React `cache`): `files` → `filesContent`; `supabase` → live release via `fetchLiveRelease`
  (`unstable_cache`, key `cms-live-release`, tag `cms`, `revalidate: 60`, publishable key, `releases where is_live`).
- Fallback chain: live release → `lib/cms/fallback-release.json` → `filesContent`. Errors are logged, never thrown.
- `scripts/cms/pull-fallback.mjs` runs as `predev`/`prebuild`: in supabase mode it writes the live release into
  `fallback-release.json`; otherwise keeps/creates a `{version:null,snapshot:null}` stub. Never fails the build.
- Public pages stay statically pre-rendered (`○` in `next build`) and revalidate (ISR).

### 2.6 Publishing, history, restore
- Edits change draft rows only (public unaffected). `publishAction` → `rpc('publish_site', {note})` → `updateTag('cms')`
  → the live site updates on the next request (verified by e2e, no rebuild).
- Every publish stores a full snapshot (`releases`). `restoreAction` → `restore_release(v)` → `updateTag('cms')`.
- `content_revisions` keeps per-row before/after history (no UI yet).
- **Current releases:** v1 "Initial import from content files"; v2 "CMS e2e test" (temporary tagline change);
  v3 "Restore of v1" — **v3 is live and identical to v1.**

### 2.7 Media storage
Bucket `media` (created in 0001): public, 15 MB limit, MIME: png, jpeg, webp, gif, svg+xml, avif, pdf.
Policies on `storage.objects`: `media_admin_insert/update/delete/list` → `bucket_id='media' and is_admin()`.
Files are readable by public URL. **Nothing in the site uses the bucket yet**; all images are served from `public/`.

### 2.8 Environment variables
| Name | Where set | Used by |
| --- | --- | --- |
| `NEXT_PUBLIC_SUPABASE_URL` | `.env.local`, Vercel | get-content, supabase server/browser clients, proxy, scripts |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | `.env.local`, Vercel | same as above (only key the app uses) |
| `SUPABASE_SECRET_KEY` | `.env.local` only | scripts: check-env, test-security, test-publish-e2e (admin API). **Never in the app** |
| `SUPABASE_DB_URL` | `.env.local` only | scripts: migrate, seed, test-security. Currently the *direct* (IPv6-only) URL; `scripts/cms/env.mjs` rewrites it in memory to the IPv4 Session pooler `aws-0-ap-south-1.pooler.supabase.com:5432` |
| `CMS_ADMIN_EMAIL` | `.env.local` only | migrate (grants admin), seed, tests |
| `CMS_SOURCE` | `.env.local` = `files`; Vercel = `supabase` (per owner) | `cmsSource()`, pull-fallback |
| `BASE_URL`, `CHROME_PATH` (optional) | shell | tests (`http://localhost:3456`, local Chrome path) |

Verified: secret key and DB password appear in **no** browser bundle (`.next/static`) and **no** committable file;
`.env.local` and `fallback-release.json` are git-ignored.

---

## 3. Admin frontend

### 3.1 Routes
| Route | Rendering | Purpose |
| --- | --- | --- |
| `/admin/login` | dynamic | email/password form |
| `/admin` | dynamic (`force-dynamic`) | overview |
Both noindex. The public Nav/Footer/SmoothScroll are hidden on `/admin*` by `components/SiteChrome.tsx` (pathname check).

### 3.2 Login (`app/admin/login/LoginForm.tsx`)
`supabaseBrowser().auth.signInWithPassword` → `rpc('is_admin')` → non-admins signed out with message →
`router.replace('/admin')`. Error messages for `?error=forbidden|config`.

### 3.3 Dashboard (`app/admin/page.tsx`)
Shows: signed-in email, active `CMS_SOURCE`, live version + date + note, **"Unpublished changes / Up to date"**
(compares `build_snapshot()` with the live snapshot using `isDeepStrictEqual`), a counts table (total / hidden /
needs review) for projects, events, organisations, roles, testimonials, initiatives, outcomes, a Publish form with
optional note, the last 10 releases with **Restore** (confirm dialog), View site link, Sign out.

### 3.4 Components implemented
`PublishForm`, `RestoreButton` (`app/admin/PublishControls.tsx`, `useActionState`), `LoginForm`, `SiteChrome`.

### 3.5 Missing
No editing UI at all: no forms, create/delete buttons, drag-and-drop ordering, media upload/library, preview
(draft mode), per-row revision history view, page-copy editing, homepage section controls. Content can currently be
changed only via SQL/Supabase table editor or scripts, then published from `/admin`.

### 3.6 Run / access
`npm run dev` → http://localhost:3000/admin (local `.env.local` has `CMS_SOURCE=files`, but `/admin` always talks to
Supabase). Sign in with the Supabase Auth user whose email is `CMS_ADMIN_EMAIL`. **[UNVERIFIED]** whether `/admin`
has been accessed on the Vercel deployment.

---

## 4. Git and code changes

### 4.1 State
- Branch `main`, tracking `origin/main` (https://github.com/aaditajay/Portfolio.vayya.git). One commit:
  `da2d9d1 Initial portfolio commit`. Local tag `pre-cms` → `da2d9d1` (not pushed).
- **Everything below is uncommitted.** Nothing staged. Do not assume any of it is deployed.

### 4.2 CMS implementation (this work)
Added: `proxy.ts`, `lib/cms/{types.ts,files-source.ts,get-content.ts,fallback-release.json*}`,
`lib/supabase/{server.ts,browser.ts}`, `app/admin/**`, `components/SiteChrome.tsx`, `styles/admin.css`,
`supabase/migrations/{0001_cms_schema.sql,0002_grants.sql}`, `scripts/cms/*`, `tests/{lib,smoke,visual}.mjs`,
`docs/cms/02-supabase-setup.md`, `docs/cms/03-cms-architecture.md`, `AGENTS.md`, `CLAUDE.md`, `HANDOVER.md`.
(*generated, git-ignored.) `docs/cms/01-phase-1-audit.md` is already committed in `da2d9d1` (unchanged since).

Modified for the CMS (content now from `getSiteContent()` / props; markup unchanged):
`app/layout.tsx` (also: `generateMetadata`, `SiteChrome`), `app/page.tsx` (also: testimonials section rendered only
when `testimonials.length > 0`), `app/{about,contact,events,experience,projects,testimonials}/page.tsx`,
`app/{robots,sitemap}.ts`, `components/{Closing,Dossier,EventsCarousel,ExperienceList,Footer,Nav,ProjectsArc,
TestimonialCarousel,TestimonialSlots}.tsx` (TestimonialCarousel: invented fallback quote removed; returns null when empty),
`package.json`/`package-lock.json` (deps + scripts), `.gitignore` (`.env*.local`, `tests/visual/`, `fallback-release.json`).

### 4.3 Portfolio changes made earlier in this project (before CMS, still uncommitted)
`tests/` harness added; `.gitignore` `figma-export`.

### 4.4 Changes originating OUTSIDE the CMS work (another agent/person — review before committing)
| File(s) | Change | Approx. time |
| --- | --- | --- |
| `components/SmoothScroll.tsx` (new) + mounted in `app/layout.tsx` | inertial wheel smoothing | ~09:52 |
| `components/ArcCardCarousel.tsx` | +86/−38 lines | 30 Nov **[UNVERIFIED exact purpose]** |
| `components/ui/LiquidGlassCarousel.tsx` | +70/−39 lines (also has `onItemSelect`, WebGL fallback cards from earlier) | 30 Nov |
| `styles/globals.css` | `contain`/`translateZ(0)` perf hints, shadow tweaks, texture → `.webp` | ~12:57 |
| `public/images/**` | **all .png/.jpg deleted, replaced by .webp** (17 deletions, 15 additions); `public/2026-11-28_23-27-04.png` deleted | ~12:56 |
| `content/{site,projects,events}.ts` | image paths → `.webp`; `PLACEHOLDER` → `/images/placeholder.webp` | ~12:57 |
| `app/page.tsx` | hero image → `/images/landing.webp` | ~12:57 |
| `components/ItemModal.tsx`, `webgl-error-boundary.tsx` items fallback, `content/testimonials.ts` named lorem quotes, `components/Reveal.tsx` | earlier outside edits (before CMS) | 29–30 Nov |

---

## 5. Testing

| Command | Needs | What |
| --- | --- | --- |
| `npm run test:smoke` | server on :3456 | 42 checks (routes, 404, metadata, hero, experience list, arc rolls, glass carousel renders, testimonial buttons, dossier toggle/hash, projects/events counts, mobile menu, links, reduced motion, no-JS, overflow at 5 widths, page errors). Testimonial checks **SKIP** when none are published |
| `npm run test:visual` / `test:visual:update` | server on :3456 | 21 full-page screenshots (7 pages × 390/768/1440), pixelmatch vs `tests/visual/baseline`. Carousel canvases/cards masked |
| `npm run test:security` | `.env.local` | 82 checks against real Supabase; leaves no trace |
| `npm run test:e2e` | supabase-mode server on :3456 | 12 checks; **creates 2 releases each run** |
| `npm run cms:check` | `.env.local` | connectivity, admin user exists, sign-up blocked |

Start a test server: `npm run build && npx next start -p 3456`; supabase mode:
`CMS_SOURCE=supabase npm run build && CMS_SOURCE=supabase npx next start -p 3456`.

Last results (30 Nov, before the outside `.webp` change):
- Security **82/82**; e2e **12/12**.
- Smoke: files mode **42/42**; supabase mode **40/40** (+2 skipped by design).
- Visual: files mode — 16/21 identical, 5 differed by sub-pixel arc-caption rendering (accepted, re-baselined);
  supabase mode — 15/21 identical, 6 differ = Home + Testimonials × 3 widths, caused by hidden testimonials (expected).
- **Not re-run after the `.webp` conversion.** Baseline screenshots predate it.

Known test limitations: Chrome path is hard-coded for macOS; `networkidle0` hung on a Next RSC prefetch in supabase
mode, so smoke uses `networkidle2` and visual waits for `load` + `settle()`; `settle()` caps waits at 8 s.

---

## 6. Deployment

- **Vercel**: per owner, production env has `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`,
  `CMS_SOURCE=supabase`. **[UNVERIFIED]**: Vercel project linkage (no `.vercel/` dir, no `vercel.json`), whether
  deploys come from GitHub, and what code is currently deployed (only `da2d9d1` exists on GitHub).
- `prebuild` hits Supabase from the Vercel build to refresh the fallback (needs the two public env vars at build time).
- **Supabase**: Auth email+password, sign-ups off, 1 admin, migrations 0001–0002 applied, bucket `media`.
  **[UNVERIFIED]** Auth → URL Configuration (Site URL / redirect URLs) — only needed for password-reset emails.
- **Local**: `npm install` → create `.env.local` (docs/cms/02-supabase-setup.md) → `npm run dev` (http://localhost:3000).
- **Production deploy**: fix §8.3 first → run tests → commit/push (owner's decision) → Vercel builds.
  After that, content changes need only Publish in `/admin`; code changes still need a deploy.
- Manual steps still required: §8.3 image paths; review outside changes; decide on committing; check Auth URLs.

---

## 7. Pending work
1. **Fix image paths in the CMS** (§8.3) — blocker for supabase mode.
2. **Content editing forms** for every table (Server Actions + validation; optimistic-concurrency via `updated_at`
   was planned but not implemented).
3. **Reordering** (`sort_order`) with drag-and-drop (planned: `@dnd-kit`, not installed).
4. **Media**: upload to bucket `media`, `media` table rows, picker, replace, delete-if-unused, alt text; switch
   `image` columns to storage URLs or media ids (next/image needs `images.remotePatterns` for the Supabase host).
5. **Preview** of drafts (planned: Next `draftMode()` + reading drafts with the admin session).
6. **Page copy / SEO**: ~150 strings still hard-coded in pages/components (inventory: `docs/cms/01-phase-1-audit.md` §3.2),
   incl. `metadata` exports, section labels/headings, button labels, footer lines, `Nav` mobile line
   ("Kerala, India — <site email>", hard-coded), `Closing` defaults, `Entries` labels. Planned table `copy` / `page_copy`.
7. **Homepage control**: section order + visibility (with a visual warning for awkward adjacency, per owner),
   per-section limits (home events currently `events.slice(0, 6)` in `app/page.tsx`); `featured` flags exist but are unused;
   `components/ExperienceList.tsx` orders by a hard-coded `ROLE_ORDER` title list.
8. **Retire `content/*.ts`** after the editor exists (keep types; move them into `lib/cms/types.ts`).
9. Revision-history UI; testimonials (real quotes needed; seeded hidden with `needs_review`).
10. Resolve the 11 rows flagged `needs_review` containing "(Placeholder)".

---

## 8. Important decisions, rules and risks

### 8.1 Design decisions to preserve (do not redesign)
Cinematic hero (photo, grain, roles, "AADIT." textured wordmark, Resume button); reference-2 "Hello" statement;
simple designation-based experience list on Home; full expandable dossier on `/experience`; curved **arc carousel**
for projects (`ArcCardCarousel` + `ProjectsArc`, GSAP ScrollTrigger pinning, 16:9 cards); owner-supplied
**liquid-glass WebGL carousel** for events (`components/ui/LiquidGlassCarousel.tsx` — engine code is the owner's;
only Tailwind classes were replaced); light testimonial rotator; item quick-view modal (`ItemModal`); paper/forest
palette, Outfit/Plex Mono/Caveat; responsive behaviour (breakpoints 1024/860/760/720/640/560).

### 8.2 Owner decisions (approved)
Whole-site publishing with numbered releases + restore; email/password login, sign-ups off, single admin;
homepage sections reorderable with a warning (not restrictions); testimonials hidden until real quotes;
GitHub must not be part of content editing; every visible string should eventually be editable; fallback JSON
always generated from the latest published release, never maintained separately.

### 8.3 Known bugs / fragile areas
- **BROKEN IMAGES IN SUPABASE MODE (critical).** Live release v3 (and local `fallback-release.json`) reference
  13 paths that no longer exist, e.g. `/images/projects/dark netra.png`, `/images/Events/Amuse 26.png`,
  `/images/Pfp.png`, `/images/placeholder.jpg`. Files are now `.webp`. Fix: update `projects.image`, `events.image`,
  `site_settings.portrait_url`, `site_settings.placeholder_url` in Supabase (as admin) to the `.webp` paths, publish,
  verify with `npm run test:smoke` in supabase mode. (Alternatively `npm run cms:seed -- --force` re-imports drafts
  from `content/*.ts`; testimonials remain hidden.)
- Testimonials contain lorem-ipsum quotes attributed to real names (`content/testimonials.ts`) — must never be published as is.
- `.webp` files are served via `next/image`; filenames contain spaces/`+` (encoded with `encodeURI` in some places only).
- Visual baseline predates outside changes; re-baseline only after confirming the design is final.
- `scripts/cms/env.mjs` assumes pooler host `aws-0-ap-south-1`; if Supabase moves the pooler, set a Session-pooler
  URL in `SUPABASE_DB_URL` directly.
- Next 16 RSC prefetch stalls `networkidle0` in tests (not user-facing; measured real navigation 35–1,900 ms).
- `content/*.ts` and the CMS can drift: in supabase mode the site ignores the files.
- e2e test adds two releases per run.

### 8.4 Rules for future agents
See `AGENTS.md`. In short: content only via `getSiteContent()`; no new hard-coded editable text; never import
`content/*` outside `lib/cms/files-source.ts`; keep `SiteContent` ↔ `build_snapshot()` in sync (seed verifies);
new tables via a numbered migration using `cms_prepare_table()` + grants; never expose `SUPABASE_SECRET_KEY` /
`SUPABASE_DB_URL` to the app or commits; don't redesign; run build + smoke (+ security if DB touched) before finishing;
don't commit/push unless the owner asks.

---

## 9. Recommended next steps (safest order)
1. **Fix CMS image paths** (§8.3) → publish → smoke/visual in supabase mode. *Blocks any production deploy.*
2. **Owner reviews outside changes** (§4.4); re-run all tests; re-baseline visuals; owner decides to commit/deploy.
3. **Generic admin CRUD foundation**: shared form components + Server Actions (validation, `requireAdmin`,
   `updated_at` conflict check), list pages with visibility toggles. Start with `projects` (reference implementation),
   then `events`, `organisations`+`roles`, the small lists, `site_settings`. *Depends on 1.*
4. **Ordering** (drag-and-drop writing `sort_order`). *Depends on 3.*
5. **Media library** (bucket upload → `media` rows → picker; `remotePatterns`). *Depends on 3; image fields switch after it.*
6. **Preview** with `draftMode()`. *Depends on 3.*
7. **Page copy + SEO** table and extraction of hard-coded strings (component by component, visual test after each).
   *Independent of 4–6; depends on 3 for editing UI.*
8. **Homepage sections/limits** (`page_sections`), replacing `slice(0, 6)`, `ROLE_ORDER`, unused `featured`. *Depends on 3, 7.*
9. **Retire `content/*.ts`**, make fallback JSON the only offline copy. *Last — after everything above is editable.*
