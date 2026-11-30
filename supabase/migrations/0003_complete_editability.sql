-- Phase 5: Complete CMS editability for global identity, homepage sections/ordering,
-- About page narrative/beliefs/steps/interests, Experience/Projects/Events/Testimonials/Contact
-- page copy & SEO metadata, and role designation order.
-- Safe to re-run (uses IF NOT EXISTS and ON CONFLICT DO NOTHING).

alter table public.site_settings
  add column if not exists hero_image text not null default '/images/landing.webp',
  add column if not exists hero_image_alt text not null default 'Aadit seen from behind, hands on hips, looking out over green paddy fields under an overcast sky. His black shirt has an embroidered tiger among flowers.',
  add column if not exists hero_wordmark text not null default 'AADIT.',
  add column if not exists portrait_alt text not null default 'Aadit Ajay smiling at the camera, wearing a light blue linen shirt.',
  add column if not exists logo_url text not null default '/icons/Icon.svg',
  add column if not exists footer_copyright text not null default '© 2026 Aadit Ajay',
  add column if not exists seo_title text not null default 'Aadit Ajay — Project manager by mindset, builder by nature',
  add column if not exists seo_title_template text not null default '%s — Aadit Ajay',
  add column if not exists closing_eyebrow text not null default 'Last page',
  add column if not exists closing_line text not null default 'Good things happen when the right people *get together.*',
  add column if not exists closing_ask text not null default 'Have an idea? Let''s make something happen.',
  add column if not exists role_order text[] not null default array[
    'Project Management Intern',
    'District Lead',
    'Chairman',
    'Campus Lead',
    'Python Development Intern',
    'Strategic Lead',
    'Digital Marketing Intern',
    'Campus Co-Lead',
    'Membership Development Coordinator'
  ];

create table if not exists public.page_sections (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null default 'home',
  section_key text not null,
  eyebrow text not null default '',
  title text not null default '',
  subtitle text not null default '',
  cta_label text,
  cta_href text,
  item_limit int,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid,
  unique (page_slug, section_key)
);

create table if not exists public.page_copy (
  id uuid primary key default gen_random_uuid(),
  page_slug text not null unique,
  seo_title text not null,
  seo_description text not null,
  eyebrow text not null,
  title text not null,
  lede text not null default '',
  closing_line text,
  extra jsonb not null default '{}'::jsonb,
  sort_order int not null default 0,
  is_visible boolean not null default true,
  archived_at timestamptz,
  needs_review boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  updated_by uuid
);

do $$
declare t text;
begin
  foreach t in array array['page_sections', 'page_copy'] loop
    perform public.cms_prepare_table(t);
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

-- Seed homepage sections
insert into public.page_sections (page_slug, section_key, eyebrow, title, subtitle, cta_label, cta_href, item_limit, sort_order, is_visible)
values
  ('home', 'intro', '01 — Hello', 'Where ideas gain momentum.', 'Bringing together people, strategy, and execution to turn ambitious goals into real outcomes.', 'More about me', '/about', null, 0, true),
  ('home', 'experience', '02 — Experience', 'Where I''ve *worked.*', '', 'Full experience', '/experience', null, 1, true),
  ('home', 'projects', '03 — Selected work', 'Things I''ve *built.*', '', 'All projects, in detail', '/projects', null, 2, true),
  ('home', 'events', '04 — Events & initiatives', 'People, places, *things brought together.*', '', 'The full journal', '/events', 6, 3, true),
  ('home', 'testimonials', '05 — In other words', 'From people I''ve *worked with.*', '', 'Testimonials', '/testimonials', null, 4, true),
  ('home', 'closing', 'Last page', 'Good things happen when the right people *get together.*', 'Have an idea? Let''s make something happen.', null, null, null, 5, true)
on conflict (page_slug, section_key) do nothing;

-- Seed editable per-page headers, copy, and SEO metadata
insert into public.page_copy (page_slug, seo_title, seo_description, eyebrow, title, lede, closing_line, extra, sort_order)
values
  (
    'about',
    'About',
    'Who Aadit Ajay is beyond the roles: a final-year CSE student from Kerala drawn to the space between an idea and its execution.',
    'About — Aadit Ajay',
    'Where ideas gain momentum.',
    'Bringing together people, strategy, and execution to turn ambitious goals into real outcomes.',
    'Building something together is more interesting than building it *alone.*',
    '{
      "openingEyebrow": "01 — Opening",
      "openingTitle": "I''m interested in what happens when people, ideas and technology *come together.*",
      "openingParagraphs": [
        "I''m Aadit Ajay, a final-year Computer Science and Engineering student from Kollam, Kerala, with a strong interest in project management, strategy, technology and community building.",
        "Over time I''ve found myself drawn to roles where I can bring structure to ideas, coordinate people, understand problems and help move initiatives forward.",
        "I like being involved in the bigger picture: understanding why something needs to happen, working out how to make it happen, bringing the right people together, and staying close to execution.",
        "Technology is a big part of how I think and work. I build software projects, experiment with AI tools, explore product ideas, and use technology to solve practical problems."
      ],
      "openingPullQuote": "But what interests me most is the space between an idea and its execution.",
      "beliefsEyebrow": "02 — What I believe",
      "beliefs": [
        "People are the plan.",
        "Ideas need people who can execute.",
        "Understand the problem first. Technology comes after.",
        "Good management is invisible when it works.",
        "Building together beats building alone."
      ],
      "approachEyebrow": "03 — How I work",
      "approachTitle": "Six steps, *roughly in this order.*",
      "approach": [
        { "title": "Understand the objective", "detail": "Why does this need to happen, and what does done actually look like?" },
        { "title": "Find the people & resources", "detail": "Who needs to be involved, what do we have, and what is missing?" },
        { "title": "Create structure", "detail": "Turn a loose idea into roles, timelines and a plan everyone can see." },
        { "title": "Coordinate execution", "detail": "Stay close to the work, keep people connected, clear what is blocking them." },
        { "title": "Track & adapt", "detail": "Notice early when something drifts, and adjust without losing the goal." },
        { "title": "Reach the outcome", "detail": "Make sure the work lands somewhere meaningful, not just somewhere finished." }
      ],
      "beyondEyebrow": "04 — Beyond work",
      "beyondTitle": "What keeps me curious.",
      "interests": [
        "Technology & AI",
        "Communities & people",
        "Events & experiences",
        "Product ideas",
        "Leadership & communication",
        "How organisations really operate"
      ],
      "eduEyebrow": "Education",
      "eduLinkLabel": "See the experience dossier",
      "toolkitEyebrow": "05 — Toolkit",
      "toolkitTitle": "What I work *with.*",
      "certsLabel": "Training & certifications"
    }'::jsonb,
    0
  ),
  (
    'experience',
    'Experience Dossier',
    'A record of work, people and initiatives: Aadit Ajay''s roles across µLearn Foundation, µLearn SBC, IEEE SBCE, The Purple Movement and Assistrend AI.',
    'Experience dossier',
    'Experience',
    'Different organisations. Different responsibilities. One continuous journey of figuring things out and making things happen.',
    null,
    '{
      "fileRef": "File AA/2026 — Updated Nov 2026",
      "subtitle": "A record of work, people & initiatives",
      "handnote": "roles overlap — they''re grouped by organisation, each with its own dates",
      "outcomesEyebrow": "Appendix A",
      "outcomesTitle": "Selected work & outcomes",
      "outcomesLinkLabel": "Event records",
      "endEyebrow": "End of file",
      "endTitle": "Most of this is still being written.",
      "resumeBtnLabel": "Download resume ↓",
      "resumePendingNote": "Being finalised — ask me for it in the meantime.",
      "contactLinkLabel": "Get in touch"
    }'::jsonb,
    1
  ),
  (
    'projects',
    'Projects',
    'Selected work by Aadit Ajay: Dark Netra, The Pursuit of Hiring, Being Basheer, Njan Aara, Zindasic and other experiments.',
    'Selected work',
    'Ideas, experiments, and *things I''ve built.*',
    'Some started with a problem. Some started with curiosity. All of them taught me something about building.',
    'Got a problem worth *building for?*',
    '{
      "inDetailLabel": "In detail",
      "conceptsTitle": "Unfinished, *on purpose.*",
      "conceptsLede": "Concepts and prototypes. Listed here as what they are — not as finished products."
    }'::jsonb,
    2
  ),
  (
    'events',
    'Events & Initiatives',
    'Events, programmes and partnerships Aadit Ajay has coordinated or contributed to — including Elevate 2026, Amuse 2026, Beyond:80 and the Inside Series.',
    'Events & initiatives',
    'People, places, and *things brought together.*',
    'A journal of programmes, partnerships and gatherings — with my actual role in each, not just the organisation''s.',
    'Planning something that needs *people in a room?*',
    '{
      "moreEyebrow": "Also on the record",
      "moreTitle": "More campus *programmes.*"
    }'::jsonb,
    3
  ),
  (
    'testimonials',
    'Testimonials',
    'Words from people Aadit Ajay has worked with.',
    'In other words',
    'From people I''ve *worked with.*',
    'What it was like to work together, in their words.',
    'Worked with me? I''d love to *hear how it went.*',
    '{
      "emptyLede": "This page is waiting on real words from real people. Nothing here is written by me on anyone''s behalf."
    }'::jsonb,
    4
  ),
  (
    'contact',
    'Contact',
    'Get in touch with Aadit Ajay about a project, an opportunity, a collaboration or a conversation.',
    'Contact',
    'Have something *in mind?*',
    'Whether it''s a project, an opportunity, a collaboration, or just an interesting conversation, I''d be happy to connect.',
    null,
    '{
      "whereSuffix": "I usually reply within a few days."
    }'::jsonb,
    5
  )
on conflict (page_slug) do nothing;

-- Extend build_snapshot() so every global setting, homepage section rule, and page copy is included atomically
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
    group by o.slug) x),
home_sec as (
  select coalesce(jsonb_agg(
    jsonb_build_object(
      'key', section_key,
      'eyebrow', eyebrow,
      'title', title,
      'subtitle', subtitle,
      'ctaLabel', cta_label,
      'ctaHref', cta_href,
      'itemLimit', item_limit,
      'isVisible', is_visible
    ) order by sort_order), '[]')
  from public.page_sections where page_slug = 'home' and archived_at is null),
page_map as (
  select coalesce(jsonb_object_agg(
    page_slug,
    jsonb_build_object(
      'seoTitle', seo_title,
      'seoDescription', seo_description,
      'eyebrow', eyebrow,
      'title', title,
      'lede', lede,
      'closingLine', closing_line,
      'extra', extra
    )
  ), '{}')
  from public.page_copy where archived_at is null)
select jsonb_build_object(
  'site', (select jsonb_build_object(
            'name', name, 'url', url, 'email', email, 'location', location,
            'roles', to_jsonb(roles), 'tagline', tagline, 'description', description, 'resumeUrl', resume_url,
            'portraitUrl', portrait_url, 'portraitAlt', portrait_alt,
            'heroImage', hero_image, 'heroImageAlt', hero_image_alt, 'heroWordmark', hero_wordmark,
            'logoUrl', logo_url, 'footerCopyright', footer_copyright,
            'seoTitle', seo_title, 'seoTitleTemplate', seo_title_template,
            'closingEyebrow', closing_eyebrow, 'closingLine', closing_line, 'closingAsk', closing_ask,
            'roleOrder', to_jsonb(role_order),
            'socials', (select * from socials)) from s),
  'placeholder', (select placeholder_url from s),
  'nav', (select coalesce(jsonb_agg(jsonb_build_object('href', href, 'label', label) order by sort_order), '[]')
          from public.nav_items where is_visible and archived_at is null),
  'homeSections', (select * from home_sec),
  'pages', (select * from page_map),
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
