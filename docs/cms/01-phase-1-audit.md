# CMS Phase 1 — Codebase audit & proposed architecture

Status: **proposal, awaiting approval.** Nothing in the app has been changed for the CMS yet.
Audited: 30 Nov 2026, every file under `app/`, `components/`, `content/`, `lib/`, `styles/`, `public/`.

---

## 1. Architecture summary

| Area | Finding |
| --- | --- |
| Framework | Next.js 16.4 (App Router), React 19.3, TypeScript 7 |
| Rendering | Every route is **statically pre-rendered at build time** (`○ Static`). No API routes, no server actions, no proxy/middleware. |
| Styling | One hand-written stylesheet, `styles/globals.css` (≈3,000 lines, design tokens at the top). No Tailwind, no UI kit. Fonts via `next/font/google`: Outfit, IBM Plex Mono, Caveat. |
| Animation / 3D | `gsap` + `ScrollTrigger` (arc carousel), `three` (liquid-glass WebGL lens), CSS keyframes + a small `Reveal` IntersectionObserver component. |
| Data sources | **Only local TypeScript files** in `content/`, plus text written directly inside page/component JSX. No database, no external API, no CMS. |
| Images | Static files in `public/images` and `public/icons` (several filenames contain spaces), served through `next/image`. Resume PDF in `public/`. |
| Integrations | None at runtime. (Supabase appears only as *text* in a project description.) |
| Deployment | README says "deploys to Vercel"; site URL in config is `aaditajay.vercel.app`. **No `.vercel` link, no `vercel.json`, and the folder is not a git repository** — current deployment state is unverified. |
| Tooling | No test runner in the repo (my visual/interaction checks live outside it), no linter config, `figma-export/` is a stale HTML snapshot for Figma import. |

### Visual behaviour that must be preserved

| Element | Where | How it works |
| --- | --- | --- |
| Cinematic hero | `/` | Full-bleed photo, gradient shade, film grain, staggered role list, "AADIT." textured wordmark, Resume button, entrance keyframes |
| Transparent → solid nav | all pages | IntersectionObserver on `#hero`; mobile full-screen menu with staggered items, Esc to close, focus handling |
| Reference-2 statement | `/`, `/about` | Portrait cutout + oversized uppercase statement (muted first sentence) |
| Curved arc carousel | `/`, `/projects` | `ArcCardCarousel` — GSAP ScrollTrigger pins a stage, scroll rolls a wheel of 16:9 cards, snap-to-card, caption swap animation, click → quick-view modal |
| Liquid-glass carousel | `/` | `LiquidGlassCarousel` — three.js WebGL lens shader, drag/wheel/keys, click-to-focus, WebGL fallback gallery, click → quick-view modal |
| Item quick-view modal | `/` | `ItemModal` for projects and events, deep-links to `/projects#slug`, `/events#slug` |
| Testimonial rotator | `/` | Auto-advance 6s (only in view), progress bars, prev/next, pause on hover |
| Expandable dossier | `/experience` | Index jumps + one-open-at-a-time records, `#hash` deep links |
| Alternating image-led entries | `/projects`, `/events` | `Entries.tsx`, flip on odd index, outline group dividers on events |
| Scroll reveals | everywhere | `Reveal` + `.js` class with a 2.5 s fail-safe |
| Responsive | everywhere | Breakpoints at 1024 / 860 / 760 / 720 / 640 / 560 px; carousels have narrow-mode geometry |

**CMS rule:** these components keep their code; they will only change from *importing content* to *receiving content as props*.

---

## 2. Page & section map

| Route | Sections (in order) | Components |
| --- | --- | --- |
| `/` | 1 Hero · 2 Hello statement · 3 Experience list · 4 Projects arc · 5 Events glass carousel · 6 Testimonials rotator · Closing | `ExperienceList`, `ProjectsArc`, `EventsCarousel`, `TestimonialCarousel`, `Closing`, `ItemModal` |
| `/about` | Hero statement · 01 Opening · 02 Beliefs · 03 How I work · 04 Beyond work + Education · 05 Toolkit + Certifications · Closing | `Reveal`, `Closing` |
| `/experience` | Dossier cover · Index + records · Appendix A outcomes · End of file (resume) | `Dossier` |
| `/projects` | Page header · Arc carousel · "In detail" jump nav + entries · Concepts (hidden while empty) · Closing | `PageHeader`, `ProjectsArc`, `ProjectEntry` |
| `/events` | Page header · Grouped entries with outline dividers · "More campus programmes" · Closing | `PageHeader`, `EventEntry` |
| `/testimonials` | Page header · Testimonial cards · Closing | `TestimonialSlots` |
| `/contact` | Title · lede · email + copy button · socials · location line | `CopyEmail` |
| 404 | Missing-record message | — |
| Global | Nav (desktop + mobile menu), Footer, `<head>` metadata, OG image, sitemap, robots | `Nav`, `Footer` |

There are **no project or event detail pages** — "details" are anchored sections on `/projects` and `/events` plus the quick-view modal.

---

## 3. Inventory of visible content

Counts are of distinct editable strings/values (approximate where a list grows).

### 3.1 Already structured (in `content/*.ts`)

| File | Content | Volume |
| --- | --- | --- |
| `site.ts` | name, url, email, location, 3 hero roles, tagline, SEO description, resume URL, portrait URL, 3 socials (label/href/handle), nav (6 links), education (2), skill groups (6, 36 items), certifications (3), `PLACEHOLDER` | ≈ 80 |
| `experience.ts` | 5 organisations × 11 fields (ref, name, short, category, since, until, status, description, involvement, initiatives, annotation) · 9 roles × up to 8 fields incl. 19 bullet points · 6 outcomes × 3 | ≈ 170 |
| `projects.ts` | 5 projects × 15 fields (number, name, kicker, category, intro, problem, what, contribution, stack[], highlights[], image, github, live, featured) · concepts (empty) | ≈ 120 |
| `events.ts` | 7 events × 13 fields (group, title, subtitle, date, location, organisation, role, about, contribution, facts[], image, featured) · 4 campus initiatives × 4 | ≈ 110 |
| `testimonials.ts` | 3 testimonials × 6 fields · 3 empty-slot labels | ≈ 21 |

### 3.2 Hard-coded inside pages/components (not editable today)

| Location | Text |
| --- | --- |
| `app/layout.tsx` | Default `<title>` ("Aadit Ajay — Project manager by mindset, builder by nature"), title template, OG/Twitter titles, locale, theme colour |
| `app/page.tsx` | Hero image path + alt text · "Resume" button label · "AADIT." wordmark · portrait alt + pixel dimensions · Hello label + statement (2 sentences) + "More about me" · 4 section labels ("02 — Experience" …) · 4 headings with emphasised words ("Where I've *worked.*" …) · 4 "see all" link labels · **home events limit `slice(0, 6)`** |
| `app/about/page.tsx` | SEO description · statement (duplicate of home) · 5 section labels · Opening heading + 5 paragraphs · 5 beliefs · "Six steps" heading + 6 steps (title + text) · "What keeps me curious." + 6 interests · "Education" label · 2 headings for toolkit/certifications · Closing line |
| `app/experience/page.tsx` | SEO description · cover labels ("File AA/2026 — Updated Nov 2026") · title + subtitle · lede · handwritten note · "Appendix A" + heading · "Event records" link · "End of file" + heading · "Download resume ↓" / fallback text · "Get in touch" |
| `app/projects/page.tsx` | SEO description · header eyebrow/title/lede · "In detail" · Concepts label/heading/lede · Closing line |
| `app/events/page.tsx` | SEO description · header eyebrow/title/lede · "Also on the record" + heading · Closing line |
| `app/testimonials/page.tsx` | SEO description · header eyebrow/title · two alternative ledes · Closing line |
| `app/contact/page.tsx` | SEO description · "Contact" · title · lede · "Based in … I usually reply within a few days." |
| `app/not-found.tsx` | "REC-404 — Missing record" · title · "Back to the beginning" |
| `Nav.tsx` | "Skip to content" · "Menu"/"Close" · mobile footer line **"Kerala, India — aaditajay@gmail.com" (duplicates site data)** |
| `Footer.tsx` | "Aadit Ajay" · extra "Testimonials" link · "Email" · "© 2026 Aadit Ajay" |
| `Closing.tsx` | Default line "Good things happen when the right people *get together.*" · "Last page" · "Have an idea? Let's make something happen." |
| `Dossier.tsx` | Column heads (No., Organisation, Category, Roles, Since, Status) · "File summary" · "Involvement" · "Positions held" · "Initiatives on file" · "role/roles" · "Present" |
| `ExperienceList.tsx` | **Display order hard-coded as a list of job titles (`ROLE_ORDER`)** · "Current"/"Past" · "Present" |
| `Entries.tsx` | "The problem" · "What it does" · "My part" · "Date" · "My role" · "Location" · "What I did" · "GitHub" · "Live project" · placeholder link texts · "Pending" |
| `ProjectsArc.tsx` / `EventsCarousel.tsx` | Modal CTA labels ("See more on projects", "Know more about this event") |
| `ItemModal.tsx` | "Close ×" |
| `TestimonialCarousel.tsx` | Fallback quote (used only if list is empty) |
| `TestimonialSlots.tsx` | "Space reserved for a testimonial." · "Awaiting" |
| `CopyEmail.tsx` | "Copy address" / "Copied ✓" |
| `LiquidGlassCarousel.tsx` | "View" cursor · "Close" · WebGL fallback message |
| `bits.tsx` | "To confirm" · "Placeholder image — …" alt prefix · "… to come" |
| `sitemap.ts` | List of routes |

### 3.3 Content-quality notes found during the audit

1. **Testimonials pair lorem-ipsum quotes with real people's names and titles** (Sachin Raj, Deepu S Nath, Deepa Nair). Published, this reads as fabricated quotes. Proposal: migrate them as **hidden** until real quotes are supplied.
2. Several event values carry the word "(Placeholder)" inside the text (dates, venues, roles). Migrated verbatim, but flagged with a `needs_review` marker so the dashboard can list them.
3. The Hello statement is duplicated on `/` and `/about`; email/location are duplicated in the mobile menu line.
4. Ordering is implicit (array order) everywhere, except the home experience list, which sorts by a hard-coded list of titles.
5. The `featured` flag exists on projects/events but **nothing uses it**; the home arc shows all projects, the home events list shows the first 6.
6. Project numbers ("01"…"05") and dossier refs ("REC-001") are typed by hand.
7. Dates are free text ("Feb 2026", "11–12 July 2026", "Dec 2026 (Placeholder date)") and sorting parses them.

---

## 4. Where content lives today

```
content/site.ts          ─┐
content/experience.ts     │  imported directly by pages AND components
content/projects.ts       │  (e.g. Nav, Footer, Closing, Dossier, ProjectsArc,
content/events.ts         │   ExperienceList, TestimonialCarousel all import data themselves)
content/testimonials.ts  ─┘
app/**/page.tsx           — headings, paragraphs, lists (beliefs, approach, interests), labels, SEO text
components/*.tsx          — labels, button text, microcopy, ordering rules, display limits
public/images, public/icons, public/*.pdf — media
```

Because components import data themselves, content and presentation are interleaved. The CMS work is mostly about **turning those imports into props**.

---

## 5. What becomes manageable

| Category | Becomes |
| --- | --- |
| Projects, concepts | Collection with add/edit/archive/delete, reorder, visibility, show-on-home, cover + gallery, tags, links, highlights |
| Events, campus initiatives | Collection with the same controls, plus date fields and group |
| Organisations + roles, outcomes | Collections (roles belong to an organisation) with reorder/visibility |
| Testimonials | Collection with visibility (seeded hidden) |
| Education, skill groups, certifications, beliefs, approach steps, interests | Small ordered lists |
| Site settings | Identity, contact, socials, resume file, portrait, hero image, SEO defaults, nav labels/order/visibility, footer |
| Page copy | Every heading, paragraph, label, button label, link label and microcopy listed in §3.2, per page |
| Homepage control | Section visibility + order, per-collection home limits, featured selection |
| Page control | Per-page limits (e.g. home 5 / projects page all), section visibility |
| Media | Upload, replace, alt text, category, reuse, delete-if-unused |

**Stays in code (deliberately):** layout, CSS, animation timing, shader settings, accessibility-only text that is derived from editable text (e.g. "3 of 5" announcements), and route structure.

---

## 6. Proposed CMS architecture

```
                         ┌───────────────────────────── Supabase ─────────────────────────────┐
 /admin (Next.js,        │  Postgres                                     Storage             │
 same app, own layout)   │   draft tables  ── publish_site() ──►  releases (JSON snapshots)   │
   └─ Server Actions ───►│   (admin-only RLS)    SECURITY DEFINER        (public: live only)  │
      (validate, auth)   │   content_revisions (audit)                  bucket "media"       │
                         │   admins                                     (public read,        │
 Public pages ──────────►│                                               admin write)        │
  getSiteContent()       └────────────────────────────────────────────────────────────────────┘
  reads LIVE release, cached with tag "cms"; Publish calls revalidateTag("cms")
 Preview = Next draftMode(): same pages, reading draft tables with the admin session
```

### 6.1 Why "draft tables + published snapshots"

- **Drafts can never leak**: public visitors have *no* read access to draft tables at the database level; they can read exactly one row — the live release.
- **Publishing is atomic**: the whole site moves to a consistent version (a project and the homepage settings that reference it change together).
- **Versioning and rollback come free**: every publish is a stored snapshot; "Restore v12" re-publishes an old snapshot.
- **No redeploys**: pages stay static and fast; publishing just invalidates the `cms` cache tag.

Per-row status shown in the dashboard is computed: **Published**, **Edited** (changed since last publish), **New** (never published), **Hidden**, **Archived**.

### 6.2 Tables

Common columns on every content table: `id uuid pk`, `slug text unique` (where addressable), `sort_order int`, `is_visible bool`, `archived_at timestamptz null`, `needs_review bool`, `created_at`, `updated_at`, `updated_by uuid`.

| Table | Key columns |
| --- | --- |
| `site_settings` (1 row) | `name, short_name, wordmark, url, email, location, roles text[], tagline, seo_title_default, seo_title_template, seo_description, og_image_id, theme_color, resume_media_id, portrait_media_id, hero_media_id, hero_alt` |
| `nav_items` | `label, href, position ('primary'|'footer'|'both'), sort_order, is_visible` |
| `social_links` | `label, href, handle, show_in_footer, sort_order` |
| `copy` | `key text pk` (e.g. `home.experience.heading`), `page`, `value text`, `kind ('text'|'inline'|'url'|'long')`, `help text`. **Inline** values support `*emphasis*` → `<em>` and line breaks, which is all the design uses. |
| `page_sections` | `page, section_key, is_visible, sort_order, settings jsonb` — e.g. `home/projects {limit: 5}`, `events/initiatives {}` |
| `organisations` | `ref, name, short, category, since_month date, until_month date, status, description, involvement, initiatives text[], annotation, logo_media_id, url` |
| `roles` | `organisation_id fk, title, unit, location, start_month date, end_month date, is_current, note, points text[], show_on_home, home_sort_order` |
| `outcomes` | `figure, label, context` |
| `projects` | `number_label, name, kicker, category, intro, problem, what, contribution, stack text[], highlights jsonb[{figure,label}], cover_media_id, github_url, live_url, is_concept, status_label, show_on_home` |
| `events` | `group_label, title, subtitle, date_label text, start_date date, end_date date, location, organisation, role, about, contribution, facts jsonb, cover_media_id, show_on_home` |
| `initiatives` | `name, role, date_label, summary` (the "More campus programmes" list) |
| `testimonials` | `quote, name, designation, organisation, context, photo_media_id` |
| `education`, `skill_groups (group, items text[])`, `certifications`, `beliefs`, `approach_steps`, `interests` | small ordered lists |
| `media` | `storage_path, mime, width, height, alt, category ('project'|'event'|'experience'|'site'|'testimonial'|'document'), caption, created_at` |
| `item_media` | gallery join: `owner_type, owner_id, media_id, sort_order` |
| `releases` | `version int unique, snapshot jsonb, is_live bool (one live via partial unique index), note, published_at, published_by` |
| `content_revisions` | trigger-written audit: `table_name, row_id, op, before jsonb, after jsonb, actor, at` |
| `admins` | `user_id fk auth.users pk` |

Dates: free-text labels are kept **exactly as today** (`date_label`) so nothing is reworded; structured `date`/`month` columns are added alongside for sorting and the dashboard's date pickers. The site keeps showing the label; if the label is empty it is generated from the structured date.

Display limits: `page_sections.settings.limit` per page + `show_on_home` per item + `sort_order`. Example: 10 projects, 5 marked for home, home limit 5 → home shows the first 5 flagged; `/projects` shows all visible.

### 6.3 Authentication & authorisation

1. **Supabase Auth**, email + password (magic link optional); public sign-ups disabled in the Supabase project.
2. `admins` table holds your user id; `is_admin()` SQL function = `exists(select 1 from admins where user_id = auth.uid())`.
3. **Next.js `proxy.ts`** (Next 16's replacement for middleware) redirects unauthenticated requests for `/admin/**` to `/admin/login`, using `@supabase/ssr` cookie sessions.
4. **Every Server Action** re-verifies `getUser()` + `is_admin()` before doing anything — the proxy is a convenience, not the guard.
5. **RLS on every table** (final guard):
   - draft/content tables: `select/insert/update/delete` → `is_admin()` only; **no anon policies at all**.
   - `releases`: anon `select` where `is_live`; no write policies — writes only through `publish_site()` / `restore_release()` (`SECURITY DEFINER`, check `is_admin()` first, fixed `search_path`).
   - storage bucket `media`: public read; insert/update/delete → `is_admin()`.
6. The **service-role key is never used by the app**. It is only used locally, once, by the seed script (read from an untracked `.env.local`). The deployed site needs only the URL + anon key.

### 6.4 Publishing workflow

| Action | Effect |
| --- | --- |
| **Save draft** | Server Action validates (zod) → writes draft row → audit row. Public site unchanged. |
| **Preview** | Enables Next `draftMode()` for your session and opens the real page; pages read draft tables with your session (RLS lets only admins see them). A banner shows "Preview — unpublished". |
| **Publish** | `publish_site(note)` builds one JSON snapshot from all visible, non-archived rows, validates references, inserts release N+1, flips `is_live`; then `revalidateTag("cms")`. |
| **Save & Publish** | Both, in one click. |
| **History** | List of releases; "Restore" re-publishes an old snapshot; "Download JSON" for offline backup. Per-row audit lets you revert a single bad edit. |

Concurrency: each form carries the row's `updated_at`; saving over a newer change is refused with a "this changed elsewhere — reload" message. Unsaved-changes warnings on navigation.

### 6.5 How pages get content after the change

- `lib/cms/schema.ts` — zod schemas + TypeScript types (single definition used by dashboard, actions, publish validation and pages).
- `lib/cms/get-content.ts` — `getSiteContent()`; in draft mode reads draft tables, otherwise the live release (`unstable_cache`, tag `cms`). If Supabase is unreachable it serves `lib/cms/fallback-release.json`, **generated automatically from the latest release at build time** (not hand-edited, so not a second source).
- Pages call `getSiteContent()` and pass slices to components as props; components no longer import `content/*`.
- `copy("home.experience.heading")` helper renders inline-markup copy.

### 6.6 Dashboard (Phase 3 preview)

Same Next app, `app/admin/**` with its own minimal layout; public pages move into a route group `app/(site)/**` so URLs don't change but the admin doesn't inherit the public nav/footer. Sidebar: Overview · Homepage · About · Experience · Projects · Events · Testimonials · Other pages (Contact, Projects/Events/Testimonials headers, 404) · Navigation & footer · Site settings · Media · History. New dependencies: `@supabase/supabase-js`, `@supabase/ssr`, `zod`, `@dnd-kit/*` (drag-and-drop). No rich-text editor — plain fields with `*emphasis*`.

### 6.7 Future-agent compatibility

A root `AGENTS.md` (and `CLAUDE.md` pointer) + `docs/cms/*` will state: visible text must come from `getSiteContent()`/`copy()`; adding a content type = migration SQL + zod schema + snapshot builder + admin form (step-by-step checklist); never add text or data to components directly.

---

## 7. Migration plan (site stays identical at every step)

| Step | What | Proof it didn't break |
| --- | --- | --- |
| M0 Safety | `git init`, commit everything, tag `pre-cms`; capture baseline screenshots of all 7 pages at 390 / 768 / 1440 px | baseline set |
| M1 Extract (no database yet) | Move all hard-coded text from §3.2 into a typed content object built from the existing files; components receive props instead of importing. No visual changes. | screenshot diff = 0; 39 existing checks pass |
| M2 Supabase | Versioned SQL migrations in `supabase/migrations/` (tables, RLS, functions, bucket, policies) | policy tests: anon cannot read drafts or write anything |
| M3 Seed | Script copies the M1 content object into tables verbatim, uploads every file from `public/images` + the resume PDF to Storage, creates **release v1** | automated deep-compare: release v1 ≡ M1 object (every string, order, link, visibility) |
| M4 Cut-over | `CMS_SOURCE=supabase` flag switches `getSiteContent()` to the live release (instantly reversible) | screenshot diff = 0 again |
| M5 Dashboard | Phases 3–4 | full test plan (Phase 8) |
| M6 Deploy & clean-up | Vercel env vars, deployed-site tests, then delete `content/*.ts` (kept in git history) | deployed tests |

Testimonials are seeded **hidden**; everything else keeps its current visibility and order.

---

## 8. Decisions needed before building

1. **Supabase project** — please create it in your account (closest region: Mumbai). You'll put the URL, anon key and service-role key into `.env.local` yourself; I never need the service-role key pasted into chat.
2. **Deployment** — is `aaditajay.vercel.app` this project, and is it connected to a GitHub repo? (Needed for env vars and deployed-site testing; the folder currently isn't a git repo.)
3. **Publish model** — whole-site publish with snapshots (recommended) vs per-item publish.
4. **Login** — email + password (recommended) or magic link.
5. **Homepage section reordering** — allow reordering sections, or only show/hide? (Reordering can put two dark sections next to each other.)
6. **Testimonials** — confirm they stay hidden until real quotes exist.
