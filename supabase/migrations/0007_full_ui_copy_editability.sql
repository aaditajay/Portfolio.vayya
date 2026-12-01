-- Add ui_copy JSONB column to site_settings so every remaining UI label and
-- micro-copy string across all routes/components is editable from /admin
-- and included atomically in build_snapshot().

alter table public.site_settings
  add column if not exists ui_copy jsonb not null default '{
    "navMenuLabel": "Menu",
    "navCloseLabel": "Close",
    "skipToContent": "Skip to content",
    "navFootNote": "",
    "heroResumeLabel": "Resume",
    "heroResumePendingTitle": "Resume link coming soon",
    "xpPresent": "Present",
    "xpCurrent": "Current",
    "xpPast": "Past",
    "xpTbd": "TBD",
    "dossierColNo": "No.",
    "dossierColOrg": "Organisation",
    "dossierColCategory": "Category",
    "dossierColRoles": "Roles",
    "dossierColSince": "Since",
    "dossierColStatus": "Status",
    "dossierRoleSingular": "role",
    "dossierRolePlural": "roles",
    "dossierFileSummary": "File summary",
    "dossierInvolvement": "Involvement",
    "dossierPositionsHeld": "Positions held",
    "dossierInitiatives": "Initiatives on file",
    "dossierStartDate": "Start date",
    "dossierEndDate": "End date",
    "statusCurrent": "current",
    "statusArchived": "archived",
    "statusOngoing": "ongoing",
    "projectProblemLabel": "The problem",
    "projectWhatLabel": "What it does",
    "projectPartLabel": "My part",
    "projectContributionPending": "Contribution to confirm",
    "projectStackPending": "Tech stack to confirm",
    "projectGithubLabel": "GitHub",
    "projectGithubPending": "GitHub link: placeholder (to be added)",
    "projectLiveLabel": "Live project",
    "projectLivePending": "Live demo: placeholder (to be added)",
    "projectPendingPrefix": "Pending",
    "projectConceptsLabel": "Concepts",
    "projectModalCta": "See more on projects",
    "eventDateLabel": "Date",
    "eventRoleLabel": "My role",
    "eventLocationLabel": "Location",
    "eventContributionLabel": "What I did",
    "eventRolePending": "Role to confirm",
    "eventContributionPending": "Contribution to confirm",
    "eventModalCta": "Know more about this event",
    "testimonialEmptySlot": "Space reserved for a testimonial.",
    "testimonialAwaitingPrefix": "Awaiting",
    "contactBasedInPrefix": "Based in",
    "contactCopyLabel": "Copy address",
    "contactCopiedLabel": "Copied ✓",
    "notFoundEyebrow": "404 · Missing record",
    "notFoundTitle": "This page isn’t in the archive.",
    "notFoundCta": "Back to the beginning"
  }'::jsonb;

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
            'uiCopy', ui_copy,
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
