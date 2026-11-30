import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { isDraftPreviewActive } from "@/lib/cms/get-content";
import type { SiteContent } from "@/lib/cms/types";
import { AdminPageHeader } from "@/components/admin/ui";
import PublishingWorkspace, { type DiffSection, type ReleaseSummary } from "@/components/admin/PublishingWorkspace";

export const metadata: Metadata = { title: "Preview & Releases" };
export const dynamic = "force-dynamic";

function summarizeSection(
  key: keyof SiteContent,
  label: string,
  liveSnap: SiteContent | null,
  draftSnap: SiteContent | null,
): DiffSection {
  const lv = liveSnap?.[key];
  const dv = draftSnap?.[key];
  const changed = JSON.stringify(lv ?? null) !== JSON.stringify(dv ?? null);
  const describe = (val: unknown) => {
    if (Array.isArray(val)) return `${val.length} item(s)`;
    if (val && typeof val === "object") return `${Object.keys(val).length} group(s)`;
    return val ? "set" : "empty";
  };
  return {
    key: String(key),
    label,
    changed,
    liveCount: describe(lv),
    draftCount: describe(dv),
  };
}

export default async function AdminPublishingPage() {
  const { sb } = await requireAdmin();
  const [{ data: releases }, { data: draftSnap }, draftActive] = await Promise.all([
    sb
      .from("releases")
      .select("version, is_live, note, published_at, snapshot")
      .order("version", { ascending: false })
      .limit(20),
    sb.rpc("build_snapshot"),
    isDraftPreviewActive(),
  ]);

  const rows = releases ?? [];
  const liveRow = rows.find((r) => r.is_live);
  const liveSnap = (liveRow?.snapshot as SiteContent | undefined) ?? null;
  const draft = (draftSnap as SiteContent | undefined) ?? null;
  const unpublished = !liveSnap || JSON.stringify(draft) !== JSON.stringify(liveSnap);

  const sections: [keyof SiteContent, string][] = [
    ["site", "Site Settings & Socials"],
    ["nav", "Navigation"],
    ["homeSections", "Homepage Sections & Order"],
    ["pages", "Page Copy & SEO"],
    ["projects", "Projects"],
    ["experiments", "Concepts & Experiments"],
    ["events", "Events"],
    ["moreInitiatives", "Campus Programmes"],
    ["organisations", "Organisations"],
    ["roles", "Roles"],
    ["outcomes", "Outcomes"],
    ["education", "Education"],
    ["skills", "Skill Groups"],
    ["certifications", "Certifications"],
    ["testimonials", "Testimonials"],
    ["testimonialSlots", "Upcoming Slots"],
  ];

  const diffSections = sections.map(([k, label]) => summarizeSection(k, label, liveSnap, draft));
  const releaseSummaries: ReleaseSummary[] = rows.map((r) => {
    const snap = (r.snapshot as SiteContent | undefined) ?? null;
    return {
      version: r.version,
      is_live: r.is_live,
      note: r.note,
      published_at: r.published_at,
      counts: {
        projects: snap?.projects?.length ?? 0,
        events: snap?.events?.length ?? 0,
        orgs: snap?.organisations?.length ?? 0,
        testimonials: snap?.testimonials?.length ?? 0,
      },
    };
  });

  return (
    <>
      <AdminPageHeader
        eyebrow="Media & Publishing"
        title="Preview & Releases"
        description="Inspect unpublished drafts side-by-side against the live release, publish atomic snapshots, or restore an earlier release."
      />

      <PublishingWorkspace
        liveVersion={liveRow?.version ?? null}
        unpublished={unpublished}
        initialDraftActive={draftActive}
        diffSections={diffSections}
        releases={releaseSummaries}
      />
    </>
  );
}
