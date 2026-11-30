# Portfolio CMS — architecture & operations

## How content flows

```
content/*.ts ──(once: npm run cms:seed)──► Supabase draft tables ──Publish──► releases (v1, v2, …)
                                              ▲ admin only (RLS)            │ public: live row only
                                              │                             ▼
                                     /admin (login, Publish,      getSiteContent()  ← every page/component
                                      Restore, history)           (lib/cms/get-content.ts)
```

| `CMS_SOURCE` | Public site reads | Used where |
| --- | --- | --- |
| `files` | `content/*.ts` via `lib/cms/files-source.ts` | local `.env.local` (default) |
| `supabase` | the live release (`public.releases where is_live`) | Vercel production |

If Supabase can't be reached in `supabase` mode, the site serves `lib/cms/fallback-release.json`,
which `scripts/cms/pull-fallback.mjs` regenerates from the live release before every
`npm run build` / `npm run dev`. It is git-ignored and never edited by hand. Last resort: the files.

## Rules for anyone (human or AI agent) changing the site

1. **Never import values from `content/*.ts` in pages or components.** Get them from
   `await getSiteContent()` (server components/pages) and pass them to client components as props.
   Only `lib/cms/files-source.ts` imports `content/*`.
2. **The snapshot shape is `SiteContent` in `lib/cms/types.ts`.** `public.build_snapshot()` in the
   migrations must produce exactly that shape; `npm run cms:seed` verifies it field-by-field.
3. **Adding a content type**: new migration in `supabase/migrations/` (table + `cms_prepare_table('name')`
   for RLS/triggers + grants) → add it to `build_snapshot()` → add the type to `SiteContent` →
   add it to `files-source.ts` (until the files are retired) → read it via `getSiteContent()`.
4. **Never put new editable text directly in components.** Page copy (headings, labels, buttons)
   still lives in components today and is being moved into the CMS next (see "Not done yet").
5. Design, layout, animation and interaction code stays in components; content stays in the CMS.

## Database (`supabase/migrations/`)

- **Draft tables** (`site_settings`, `social_links`, `nav_items`, `education`, `skill_groups`,
  `certifications`, `organisations`, `roles`, `outcomes`, `projects`, `experiments`, `events`,
  `initiatives`, `testimonials`, `testimonial_slots`, `media`). Every row has `sort_order`,
  `is_visible`, `archived_at`, `needs_review`, `created_at`, `updated_at`, `updated_by`.
- **`releases`** — `version`, `snapshot jsonb`, `is_live` (exactly one), `note`, `published_at/by`.
- **`content_revisions`** — automatic before/after record of every insert/update/delete.
- **`admins`** — the only account(s) allowed to manage content (`CMS_ADMIN_EMAIL`).
- **Functions** — `is_admin()`, `build_snapshot()`, `publish_site(note)`, `restore_release(version)`.
- **Storage** — public bucket `media` (served by URL); upload/replace/delete/list admin-only.

## Security model

| Who | Draft tables | Releases | Publish / restore | Media upload |
| --- | --- | --- | --- | --- |
| Anonymous visitor | no access | read **live** release only | no | no |
| Signed-in non-admin | no rows (RLS) | live release only | refused | refused |
| Admin (`admins` table) | full read/write | all versions | yes | yes |

Layers: public sign-ups disabled in Supabase Auth → `proxy.ts` redirects signed-out `/admin` traffic →
`requireAdmin()` re-checks the session and `is_admin()` on every admin page and server action →
RLS + grants in Postgres. The secret key and DB URL are used only by local scripts, never by the app.

## Commands

| Command | Does |
| --- | --- |
| `npm run cms:check` | confirms `.env.local` values work (prints nothing secret) |
| `npm run cms:migrate` | applies new SQL migrations, grants admin to `CMS_ADMIN_EMAIL` |
| `npm run cms:seed` | one-off import of `content/*.ts` + publish v1 (`-- --force` to redo drafts) |
| `npm run test:security` | 82 checks: RLS, grants, auth, CRUD, storage, publish/restore (leaves no trace) |
| `npm run test:e2e` | admin UI publish → live site updates → restore (needs `CMS_SOURCE=supabase` server on :3456) |
| `npm run test:smoke` / `test:visual` | site regression checks (server on :3456) |

`SUPABASE_DB_URL` may be the direct URL; scripts switch to the IPv4 Session pooler automatically.

## Backup & restore

- Every publish is a full snapshot; **Restore** in `/admin` re-publishes any earlier version.
- Every draft change is in `content_revisions` (before/after JSON) for single-row recovery.
- Offline copy: `lib/cms/fallback-release.json` after any build, or Supabase's daily backups.

## Not done yet (next stage)

- Editing UI (forms, drag-to-reorder, uploads, preview) — `/admin` currently shows status,
  publish, history and restore.
- Page copy (headings, labels, button text, SEO text, footer lines) still in components → `page_copy` table.
- Homepage section order/visibility and per-section display limits.
- Retire `content/*.ts` once the editing UI exists.
