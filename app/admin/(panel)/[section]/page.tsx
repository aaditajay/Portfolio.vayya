import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ADMIN_SECTION_BY_PATH } from "@/components/admin/nav-config";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ section: string }>;
}): Promise<Metadata> {
  const { section } = await params;
  const match = ADMIN_SECTION_BY_PATH[`/admin/${section}`];
  return { title: match?.item.label ?? "Section" };
}

export default async function AdminSectionPlaceholder({
  params,
}: {
  params: Promise<{ section: string }>;
}) {
  const { section } = await params;
  const match = ADMIN_SECTION_BY_PATH[`/admin/${section}`];
  if (!match) notFound();

  return (
    <>
      <AdminPageHeader
        eyebrow={match.group}
        title={match.item.label}
        description={match.item.meta}
        actions={<StatusPill tone="muted">Scheduled · Phase {match.item.phase}</StatusPill>}
      />

      <section className="adm-card">
        <h2>Section editor in progress</h2>
        <p className="adm-muted">
          The workspace shell and inverted editorial theme are active in Phase 1. Dedicated editing controls for{" "}
          <strong>{match.item.label}</strong> arrive in Phase {match.item.phase}.
        </p>
        <div className="adm-row">
          <Link href="/admin" className="adm-btn adm-btn--ghost">
            ← Back to Overview
          </Link>
        </div>
      </section>
    </>
  );
}
