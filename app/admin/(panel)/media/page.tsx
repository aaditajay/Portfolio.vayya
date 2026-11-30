import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import { listAllMediaAssets } from "@/lib/cms/media";
import MediaLibraryView from "@/components/admin/MediaLibraryView";

export const metadata: Metadata = { title: "Media Library" };
export const dynamic = "force-dynamic";

export default async function AdminMediaPage() {
  const { sb } = await requireAdmin();
  const assets = await listAllMediaAssets(sb);
  const uploadedCount = assets.filter((a) => a.source === "storage").length;
  const localCount = assets.filter((a) => a.source === "local").length;

  return (
    <>
      <AdminPageHeader
        eyebrow="Media & Publishing"
        title="Media Library"
        description="Upload images or PDF documents to Supabase Storage, organize alt text, and browse bundled portfolio assets."
        actions={
          <StatusPill tone="muted">
            {uploadedCount} uploaded · {localCount} bundled
          </StatusPill>
        }
      />

      <MediaLibraryView initialAssets={assets} />
    </>
  );
}
