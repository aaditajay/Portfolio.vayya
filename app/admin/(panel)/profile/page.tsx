import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import ProfileListsEditor from "@/components/admin/ProfileListsEditor";
import type { CertificationRow, EducationRow, SkillGroupRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Education & Skills" };
export const dynamic = "force-dynamic";

export default async function AdminProfilePage() {
  const { sb } = await requireAdmin();
  const [{ data: edu }, { data: skills }, { data: certs }] = await Promise.all([
    sb.from("education").select("*").order("sort_order", { ascending: true }),
    sb.from("skill_groups").select("*").order("sort_order", { ascending: true }),
    sb.from("certifications").select("*").order("sort_order", { ascending: true }),
  ]);

  const eduRows = (edu ?? []) as EducationRow[];
  const skillRows = (skills ?? []) as SkillGroupRow[];
  const certRows = (certs ?? []) as CertificationRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Professional Profile"
        title="Education, Skills & Certifications"
        description="Maintain academic credentials, grouped skills, and certifications shown on your About page."
        actions={
          <StatusPill tone="muted">
            {eduRows.length} schools · {skillRows.length} skill groups · {certRows.length} certs
          </StatusPill>
        }
      />

      <ProfileListsEditor initialEducation={eduRows} initialSkills={skillRows} initialCerts={certRows} />
    </>
  );
}
