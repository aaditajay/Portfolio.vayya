import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import EventsEditor from "@/components/admin/EventsEditor";
import type { EventRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const { sb } = await requireAdmin();
  const { data } = await sb.from("events").select("*").order("sort_order", { ascending: true });
  const rows = (data ?? []) as EventRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Portfolio"
        title="Events & Initiatives"
        description="Edit event write-ups, group labels, cover photos, facts, and homepage featured highlights."
        actions={<StatusPill tone="muted">{rows.length} events</StatusPill>}
      />

      <EventsEditor initialEvents={rows} />
    </>
  );
}
