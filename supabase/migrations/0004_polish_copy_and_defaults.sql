-- Polish content defaults: remove em dashes across draft rows, clear red note defaults on
-- Experience page copy, and update About interests list.

update public.site_settings
set
  description = replace(description, ' — ', ', '),
  seo_title = replace(seo_title, ' — ', ' · '),
  seo_title_template = replace(seo_title_template, ' — ', ' · ');

update public.education
set degree = replace(degree, ' — ', ' · ')
where degree like '%—%';

update public.projects
set
  kicker = replace(kicker, ' — ', ': '),
  intro = replace(intro, ' — ', ', '),
  highlights = (replace(highlights::text, ' — ', ', '))::jsonb
where kicker like '%—%' or intro like '%—%' or coalesce(highlights::text, '') like '%—%';

update public.events
set
  about = replace(about, ' — ', ': '),
  contribution = replace(contribution, ' — ', ', ')
where about like '%—%' or coalesce(contribution, '') like '%—%';

update public.page_sections
set eyebrow = replace(eyebrow, ' — ', ' · ')
where eyebrow like '%—%';

update public.page_copy
set
  eyebrow = replace(eyebrow, ' — ', ' · '),
  seo_description = replace(seo_description, ' — ', ', '),
  lede = replace(lede, ' — ', ', ')
where eyebrow like '%—%' or seo_description like '%—%' or lede like '%—%';

-- About page: replace " — " in section eyebrows and update "What keeps me curious" interests
update public.page_copy
set extra = jsonb_set(
  (replace(extra::text, ' — ', ' · '))::jsonb,
  '{interests}',
  '["Technology","Communities & people","Events & experiences","Product building","Leadership & communication","How organisations really operate"]'::jsonb
)
where page_slug = 'about';

-- Experience page: clear fileRef & handnote notes and clean em dash
update public.page_copy
set extra = (
  extra
  || '{"fileRef":"","handnote":"","resumePendingNote":"Being finalised, ask me for it in the meantime."}'::jsonb
)
where page_slug = 'experience';

-- Projects page: remove em dash in conceptsLede
update public.page_copy
set extra = jsonb_set(
  extra,
  '{conceptsLede}',
  '"Concepts and prototypes, listed here as what they are rather than finished products."'::jsonb
)
where page_slug = 'projects';
