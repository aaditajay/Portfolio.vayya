import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader } from "@/components/admin/ui";
import AboutEditor, { type PageCopyRow } from "@/components/admin/AboutEditor";

export const metadata: Metadata = { title: "About Page" };
export const dynamic = "force-dynamic";

export default async function AdminAboutPage() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("page_copy").select("*").eq("page_slug", "about").single();

  return (
    <>
      <AdminPageHeader
        eyebrow="Website Content"
        title="About Page"
        description="Edit your About hero statement, opening essay paragraphs, beliefs, six-step workflow, interests, and toolkit headings."
      />

      {data && <AboutEditor initial={data as PageCopyRow} />}
    </>
  );
}
