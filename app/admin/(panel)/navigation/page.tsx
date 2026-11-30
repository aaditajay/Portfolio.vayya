import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import NavigationEditor, { type NavItemRow, type SocialLinkRow } from "@/components/admin/NavigationEditor";

export const metadata: Metadata = { title: "Navigation & Footer" };
export const dynamic = "force-dynamic";

export default async function AdminNavigationPage() {
  const { sb } = await requireAdmin();
  const [{ data: nav }, { data: socials }] = await Promise.all([
    sb.from("nav_items").select("*").order("sort_order", { ascending: true }),
    sb.from("social_links").select("*").order("sort_order", { ascending: true }),
  ]);

  const navRows = (nav ?? []) as NavItemRow[];
  const socRows = (socials ?? []) as SocialLinkRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Website Content"
        title="Navigation & Social Links"
        description="Manage top bar links, mobile drawer order, footer links, and external social profiles."
        actions={
          <StatusPill tone="muted">
            {navRows.length} menu · {socRows.length} socials
          </StatusPill>
        }
      />

      <NavigationEditor initialNav={navRows} initialSocials={socRows} />
    </>
  );
}
