-- =============================================================================
-- Portfolio CMS — schema, security and publishing (migration 0001)
--
-- Model: editable DRAFT tables (admin-only) → publish_site() → immutable JSON
-- RELEASES. Public visitors can read exactly one row: the live release.
-- The snapshot JSON has the same shape as lib/cms/types.ts (SiteContent).
-- Apply with: node scripts/cms/migrate.mjs   (idempotent, tracked)
-- =============================================================================

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- admins ----
create table if not exists public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.admins enable row level security;

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = ''
as $$ select exists (select 1 from public.admins a where a.user_id = auth.uid()) $$;

revoke all on function public.is_admin() from public;
grant execute on function public.is_admin() to anon, authenticated;

drop policy if exists admins_self_read on public.admins;
create policy admins_self_read on public.admins for select to authenticated using (user_id = auth.uid());
-- No insert/update/delete policies: admin membership is managed only by migrations / the secret key.

-- --------------------------------------------------- shared trigger helpers ----
create or replace function public.cms_touch()
returns trigger language plpgsql set search_path = '' as $$
begin
  new.updated_at := now();
  new.updated_by := auth.uid();
  return new;
end $$;

create table if not exists public.content_revisions (
  id bigint generated always as identity primary key,
  table_name text not null,
  row_id uuid,
  op text not null,
  before jsonb,
  after jsonb,
  actor uuid default auth.uid(),
  at timestamptz not null default now()
);
alter table public.content_revisions enable row level security;
drop policy if exists revisions_admin_read on public.content_revisions;
create policy revisions_admin_read on public.content_revisions for select to authenticated using (public.is_admin());

create or replace function public.cms_audit()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.content_revisions (table_name, row_id, op, before, after, actor)
  values (tg_table_name,
          coalesce((case when tg_op = 'DELETE' then old.id else new.id end), null),
          tg_op,
          case when tg_op in ('UPDATE','DELETE') then to_jsonb(old) end,
          case when tg_op in ('INSERT','UPDATE') then to_jsonb(new) end,
          auth.uid());
  return coalesce(new, old);
end $$;

-- Creates the standard columns, RLS (admin-only, nothing for the public),
-- touch + audit triggers for one content table.
create or replace function public.cms_prepare_table(t text)
returns void language plpgsql set search_path = '' as $$
begin
  execute format('alter table public.%I enable row level security', t);
  execute format('revoke all on public.%I from anon', t);
  execute format('drop policy if exists %I on public.%I', t || '_admin_all', t);
  execute format('create policy %I on public.%I for all to authenticated using (public.is_admin()) with check (public.is_admin())', t || '_admin_all', t);
  execute format('drop trigger if exists %I on public.%I', t || '_touch', t);
  execute format('create trigger %I before insert or update on public.%I for each row execute function public.cms_touch()', t || '_touch', t);
  execute format('drop trigger if exists %I on public.%I', t || '_audit', t);
  execute format('create trigger %I after insert or update or delete on public.%I for each row execute function public.cms_audit()', t || '_audit', t);
end $$;

-- ------------------------------------------------------------ content tables ----
-- Common columns on every table:
--   id, sort_order, is_visible, archived_at, needs_review, created_at, updated_at, updated_by

create table if not exists public.site_settings (
  id uuid primary key default gen_random_uuid(),
  singleton boolean not null default true unique check (singleton),
  name text not null, url text not null, email text not null, location text not null,
  roles text[] not null default '{}', tagline text not null, description text not null,
  resume_url text, portrait_url text not null, placeholder_url text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.social_links (
  id uuid primary key default gen_random_uuid(),
  label text not null, href text not null, handle text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.nav_items (
  id uuid primary key default gen_random_uuid(),
  href text not null, label text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.education (
  id uuid primary key default gen_random_uuid(),
  institution text not null, degree text not null, detail text not null, years text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.skill_groups (
  id uuid primary key default gen_random_uuid(),
  group_name text not null, items text[] not null default '{}',
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.certifications (
  id uuid primary key default gen_random_uuid(),
  name text not null, issuer text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.organisations (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, ref text not null, name text not null, short text not null, category text not null,
  since text, until text, status text not null check (status in ('current','archived')),
  description text not null, involvement text not null, initiatives text[], annotation text,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  organisation_id uuid not null references public.organisations (id) on delete cascade,
  title text not null, unit text, location text, start_label text, end_label text,
  status text not null check (status in ('current','archived')), note text, points text[],
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);
create index if not exists roles_org_idx on public.roles (organisation_id, sort_order);

create table if not exists public.outcomes (
  id uuid primary key default gen_random_uuid(),
  figure text not null, label text not null, context text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, number text not null, name text not null, kicker text not null, category text not null,
  intro text not null, problem text not null, what text not null, contribution text,
  stack text[] not null default '{}', highlights jsonb, image text, github text, live text,
  pending text[], featured boolean not null default false,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.experiments (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, image text not null, name text not null, note text not null,
  stack text[] not null default '{}', status text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique, group_label text, title text not null, subtitle text,
  date_label text, location text, organisation text not null, role text,
  about text not null, contribution text, facts jsonb, image text, featured boolean not null default false,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.initiatives (
  id uuid primary key default gen_random_uuid(),
  name text not null, role text not null, date_label text not null, summary text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.testimonials (
  id uuid primary key default gen_random_uuid(),
  quote text not null, name text not null, designation text not null, organisation text not null,
  context text not null, photo text,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.testimonial_slots (
  id uuid primary key default gen_random_uuid(),
  label text not null,
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  storage_path text not null unique, mime text, width int, height int, bytes int,
  alt text not null default '', caption text,
  category text not null default 'site' check (category in ('site','project','event','experience','testimonial','document')),
  sort_order int not null default 0, is_visible boolean not null default true, archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(), updated_by uuid
);

do $$
declare t text;
begin
  foreach t in array array['site_settings','social_links','nav_items','education','skill_groups','certifications',
                           'organisations','roles','outcomes','projects','experiments','events','initiatives',
                           'testimonials','testimonial_slots','media'] loop
    perform public.cms_prepare_table(t);
  end loop;
end $$;

-- ---------------------------------------------------------- snapshot builder ----
-- Shape mirrors lib/cms/types.ts. Optional TS fields are omitted when null;
-- nullable-required fields keep explicit nulls.
create or replace function public.build_snapshot()
returns jsonb
language sql stable security invoker set search_path = ''
as $$
with
s as (select * from public.site_settings limit 1),
socials as (
  select coalesce(jsonb_agg(jsonb_build_object('label', label, 'href', href, 'handle', handle) order by sort_order), '[]')
  from public.social_links where is_visible and archived_at is null),
orgs as (
  select coalesce(jsonb_agg(
    jsonb_build_object('id', o.slug, 'ref', o.ref, 'name', o.name, 'short', o.short, 'category', o.category,
                       'since', o.since, 'status', o.status, 'description', o.description, 'involvement', o.involvement)
    || jsonb_strip_nulls(jsonb_build_object('until', o.until, 'initiatives', to_jsonb(o.initiatives), 'annotation', o.annotation))
    order by o.sort_order), '[]')
  from public.organisations o where o.is_visible and o.archived_at is null),
role_map as (
  select coalesce(jsonb_object_agg(slug, rs), '{}') from (
    select o.slug, coalesce(jsonb_agg(
      jsonb_build_object('title', r.title, 'start', r.start_label, 'end', r.end_label, 'status', r.status)
      || jsonb_strip_nulls(jsonb_build_object('unit', r.unit, 'location', r.location, 'note', r.note, 'points', to_jsonb(r.points)))
      order by r.sort_order) filter (where r.id is not null), '[]') rs
    from public.organisations o
    left join public.roles r on r.organisation_id = o.id and r.is_visible and r.archived_at is null
    where o.is_visible and o.archived_at is null
    group by o.slug) x)
select jsonb_build_object(
  'site', (select jsonb_build_object('name', name, 'url', url, 'email', email, 'location', location,
            'roles', to_jsonb(roles), 'tagline', tagline, 'description', description, 'resumeUrl', resume_url,
            'portraitUrl', portrait_url, 'socials', (select * from socials)) from s),
  'placeholder', (select placeholder_url from s),
  'nav', (select coalesce(jsonb_agg(jsonb_build_object('href', href, 'label', label) order by sort_order), '[]')
          from public.nav_items where is_visible and archived_at is null),
  'education', (select coalesce(jsonb_agg(jsonb_build_object('institution', institution, 'degree', degree, 'detail', detail, 'years', years) order by sort_order), '[]')
          from public.education where is_visible and archived_at is null),
  'skills', (select coalesce(jsonb_agg(jsonb_build_object('group', group_name, 'items', to_jsonb(items)) order by sort_order), '[]')
          from public.skill_groups where is_visible and archived_at is null),
  'certifications', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'by', issuer) order by sort_order), '[]')
          from public.certifications where is_visible and archived_at is null),
  'organisations', (select * from orgs),
  'roles', (select * from role_map),
  'outcomes', (select coalesce(jsonb_agg(jsonb_build_object('figure', figure, 'label', label, 'context', context) order by sort_order), '[]')
          from public.outcomes where is_visible and archived_at is null),
  'projects', (select coalesce(jsonb_agg(
            jsonb_build_object('slug', slug, 'number', number, 'name', name, 'kicker', kicker, 'category', category,
              'intro', intro, 'problem', problem, 'what', what, 'contribution', contribution, 'stack', to_jsonb(stack),
              'image', image, 'github', github, 'live', live)
            || jsonb_strip_nulls(jsonb_build_object('highlights', highlights, 'pending', to_jsonb(pending)))
            || case when featured then jsonb_build_object('featured', true) else '{}'::jsonb end
            order by sort_order), '[]')
          from public.projects where is_visible and archived_at is null),
  'experiments', (select coalesce(jsonb_agg(jsonb_build_object('slug', slug, 'image', image, 'name', name, 'note', note,
            'stack', to_jsonb(stack), 'status', status) order by sort_order), '[]')
          from public.experiments where is_visible and archived_at is null),
  'events', (select coalesce(jsonb_agg(
            jsonb_build_object('slug', slug, 'title', title, 'date', date_label, 'location', location,
              'organisation', organisation, 'role', role, 'about', about, 'contribution', contribution, 'image', image)
            || jsonb_strip_nulls(jsonb_build_object('group', group_label, 'subtitle', subtitle, 'facts', facts))
            || case when featured then jsonb_build_object('featured', true) else '{}'::jsonb end
            order by sort_order), '[]')
          from public.events where is_visible and archived_at is null),
  'moreInitiatives', (select coalesce(jsonb_agg(jsonb_build_object('name', name, 'role', role, 'date', date_label, 'summary', summary) order by sort_order), '[]')
          from public.initiatives where is_visible and archived_at is null),
  'testimonials', (select coalesce(jsonb_agg(
            jsonb_build_object('quote', quote, 'name', name, 'designation', designation, 'organisation', organisation, 'context', context)
            || jsonb_strip_nulls(jsonb_build_object('photo', photo)) order by sort_order), '[]')
          from public.testimonials where is_visible and archived_at is null),
  'testimonialSlots', (select coalesce(jsonb_agg(label order by sort_order), '[]')
          from public.testimonial_slots where is_visible and archived_at is null)
)
$$;
revoke all on function public.build_snapshot() from public, anon;
grant execute on function public.build_snapshot() to authenticated;  -- RLS still limits it to admins' view of drafts

-- ----------------------------------------------------------------- releases ----
create table if not exists public.releases (
  version int primary key,
  snapshot jsonb not null,
  is_live boolean not null default false,
  note text,
  published_at timestamptz not null default now(),
  published_by uuid
);
create unique index if not exists releases_one_live on public.releases (is_live) where is_live;
alter table public.releases enable row level security;
revoke insert, update, delete, truncate on public.releases from anon, authenticated;

drop policy if exists releases_public_live on public.releases;
create policy releases_public_live on public.releases for select to anon, authenticated using (is_live);
drop policy if exists releases_admin_read on public.releases;
create policy releases_admin_read on public.releases for select to authenticated using (public.is_admin());
-- No write policies: releases change only through the functions below.

create or replace function public.publish_site(note text default null)
returns int
language plpgsql security definer set search_path = ''
as $$
declare v int; snap jsonb;
begin
  if not public.is_admin() then raise exception 'not authorised' using errcode = '42501'; end if;
  snap := public.build_snapshot();
  if snap -> 'site' is null or jsonb_typeof(snap -> 'site') <> 'object' then
    raise exception 'site settings are missing; refusing to publish';
  end if;
  perform pg_advisory_xact_lock(hashtext('cms_publish'));
  select coalesce(max(version), 0) + 1 into v from public.releases;
  update public.releases set is_live = false where is_live;
  insert into public.releases (version, snapshot, is_live, note, published_at, published_by)
  values (v, snap, true, note, now(), auth.uid());
  return v;
end $$;

create or replace function public.restore_release(target int)
returns int
language plpgsql security definer set search_path = ''
as $$
declare v int; snap jsonb;
begin
  if not public.is_admin() then raise exception 'not authorised' using errcode = '42501'; end if;
  select snapshot into snap from public.releases where version = target;
  if snap is null then raise exception 'release % not found', target; end if;
  perform pg_advisory_xact_lock(hashtext('cms_publish'));
  select coalesce(max(version), 0) + 1 into v from public.releases;
  update public.releases set is_live = false where is_live;
  insert into public.releases (version, snapshot, is_live, note, published_at, published_by)
  values (v, snap, true, 'Restore of v' || target, now(), auth.uid());
  return v;
end $$;

revoke all on function public.publish_site(text) from public, anon;
revoke all on function public.restore_release(int) from public, anon;
grant execute on function public.publish_site(text) to authenticated;
grant execute on function public.restore_release(int) to authenticated;
revoke all on function public.cms_prepare_table(text) from public, anon, authenticated;
revoke all on function public.cms_audit() from public, anon, authenticated;

-- ------------------------------------------------------------------ storage ----
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', true, 15728640,
        array['image/png','image/jpeg','image/webp','image/gif','image/svg+xml','image/avif','application/pdf'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists media_admin_insert on storage.objects;
create policy media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_update on storage.objects;
create policy media_admin_update on storage.objects for update to authenticated
  using (bucket_id = 'media' and public.is_admin()) with check (bucket_id = 'media' and public.is_admin());
drop policy if exists media_admin_delete on storage.objects;
create policy media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id = 'media' and public.is_admin());
-- Public bucket: files are served by URL without a select policy; listing stays admin-only.
drop policy if exists media_admin_list on storage.objects;
create policy media_admin_list on storage.objects for select to authenticated
  using (bucket_id = 'media' and public.is_admin());
