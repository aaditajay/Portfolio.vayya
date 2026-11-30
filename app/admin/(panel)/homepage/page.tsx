import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/ui";
import HomepageEditor, { type HomeHeroSettings, type HomeSectionRow } from "@/components/admin/HomepageEditor";

export const metadata: Metadata = { title: "Homepage" };
export const dynamic = "force-dynamic";

export default async function AdminHomepagePage() {
  const { sb } = await requireAdmin();
  const [{ data: site }, { data: sections }] = await Promise.all([
    sb
      .from("site_settings")
      .select("id, roles, tagline, hero_image, hero_image_alt, hero_wordmark, resume_url, role_order")
      .limit(1)
      .single(),
    sb.from("page_sections").select("*").eq("page_slug", "home").order("sort_order", { ascending: true }),
  ]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Website Content"
        title="Homepage"
        description="Reorder homepage bands, control visibility and card limits, edit section headings, and update the landing hero."
      />

      {site && (
        <HomepageEditor
          initialHero={site as HomeHeroSettings}
          initialSections={(sections ?? []) as HomeSectionRow[]}
        />
      )}
    </>
  );
}
