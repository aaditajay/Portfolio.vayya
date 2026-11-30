import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import ExperienceEditor from "@/components/admin/ExperienceEditor";
import type { OrganisationRow, OutcomeRow, RoleRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Experience" };
export const dynamic = "force-dynamic";

export default async function AdminExperiencePage() {
  const { sb } = await requireAdmin();
  const [{ data: orgs }, { data: roles }, { data: outcomes }] = await Promise.all([
    sb.from("organisations").select("*").order("sort_order", { ascending: true }),
    sb.from("roles").select("*").order("sort_order", { ascending: true }),
    sb.from("outcomes").select("*").order("sort_order", { ascending: true }),
  ]);

  const orgRows = (orgs ?? []) as OrganisationRow[];
  const roleRows = (roles ?? []) as RoleRow[];
  const outRows = (outcomes ?? []) as OutcomeRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Professional Profile"
        title="Experience & Outcomes"
        description="Edit organisations, nested chronological roles, bullet points, and highlighted outcome metrics."
        actions={
          <StatusPill tone="muted">
            {orgRows.length} orgs · {roleRows.length} roles · {outRows.length} outcomes
          </StatusPill>
        }
      />

      <ExperienceEditor initialOrgs={orgRows} initialRoles={roleRows} initialOutcomes={outRows} />
    </>
  );
}
