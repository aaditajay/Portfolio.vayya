import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/ui";
import type { PageCopyRow } from "@/components/admin/AboutEditor";
import SettingsEditor, { type GlobalSiteRow } from "@/components/admin/SettingsEditor";

export const metadata: Metadata = { title: "Settings & SEO" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const { sb } = await requireAdmin();
  const [{ data: site }, { data: pages }] = await Promise.all([
    sb
      .from("site_settings")
      .select(
        "id, name, url, email, location, tagline, description, portrait_url, portrait_alt, placeholder_url, logo_url, resume_url, footer_copyright, seo_title, seo_title_template, closing_eyebrow, closing_line, closing_ask, ui_copy",
      )
      .limit(1)
      .single(),
    sb.from("page_copy").select("*").neq("page_slug", "about").order("sort_order", { ascending: true }),
  ]);

  return (
    <>
      <AdminPageHeader
        eyebrow="Website Content"
        title="Settings, Assets & Page Copy"
        description="Edit site-wide identity, SEO metadata, portrait/logo/resume assets, closing CTA defaults, and per-page headings."
      />

      {site && (
        <SettingsEditor initialSite={site as GlobalSiteRow} initialPages={(pages ?? []) as PageCopyRow[]} />
      )}
    </>
  );
}
