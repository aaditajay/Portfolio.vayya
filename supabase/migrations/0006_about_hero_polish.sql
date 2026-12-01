-- Remove asterisks from About hero title (rendered plain inside .statement__muted)
-- and tighten About hero lede to match display line wrapping cleanly.
update public.page_copy
set
  title = 'Between the idea and the outcome.',
  lede = 'Working across people, communities and technology to turn ideas into finished work.'
where page_slug = 'about';
