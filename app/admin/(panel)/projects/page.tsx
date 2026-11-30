import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import ProjectsEditor from "@/components/admin/ProjectsEditor";
import type { ExperimentRow, ProjectRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Projects" };
export const dynamic = "force-dynamic";

export default async function AdminProjectsPage() {
  const { sb } = await requireAdmin();
  const [{ data: projects }, { data: concepts }] = await Promise.all([
    sb.from("projects").select("*").order("sort_order", { ascending: true }),
    sb.from("experiments").select("*").order("sort_order", { ascending: true }),
  ]);

  const projRows = (projects ?? []) as ProjectRow[];
  const concRows = (concepts ?? []) as ExperimentRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Portfolio"
        title="Projects & Concepts"
        description="Manage full case studies, order them for display, toggle homepage featured items, and edit experimental concepts."
        actions={
          <StatusPill tone="muted">
            {projRows.length} projects · {concRows.length} concepts
          </StatusPill>
        }
      />

      <ProjectsEditor initialProjects={projRows} initialConcepts={concRows} />
    </>
  );
}
