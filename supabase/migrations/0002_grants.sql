-- Explicit table privileges. RLS policies (0001) decide WHICH rows; these grants
-- decide which roles may attempt the operation at all. Anonymous visitors get
-- nothing on draft tables and SELECT only on releases (RLS: live row only).
do $$
declare t text;
begin
  foreach t in array array['site_settings','social_links','nav_items','education','skill_groups','certifications',
                           'organisations','roles','outcomes','projects','experiments','events','initiatives',
                           'testimonials','testimonial_slots','media','page_sections','page_copy'] loop
    execute format('revoke all on public.%I from anon', t);
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
  end loop;
end $$;

revoke all on public.releases from anon, authenticated;
grant select on public.releases to anon, authenticated;

revoke all on public.admins from anon, authenticated;
grant select on public.admins to authenticated;

revoke all on public.content_revisions from anon, authenticated;
grant select on public.content_revisions to authenticated;

grant usage on schema public to anon, authenticated;
