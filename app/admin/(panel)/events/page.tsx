import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import type { PageCopyRow } from "@/components/admin/AboutEditor";
import EventsEditor from "@/components/admin/EventsEditor";
import type { EventRow, InitiativeRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Events" };
export const dynamic = "force-dynamic";

export default async function AdminEventsPage() {
  const { sb } = await requireAdmin();
  const [{ data: events }, { data: initiatives }, { data: pageCopy }] = await Promise.all([
    sb.from("events").select("*").order("sort_order", { ascending: true }),
    sb.from("initiatives").select("*").order("sort_order", { ascending: true }),
    sb.from("page_copy").select("*").eq("page_slug", "events").maybeSingle(),
  ]);
  const rows = (events ?? []) as EventRow[];
  const initRows = (initiatives ?? []) as InitiativeRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Portfolio"
        title="Events & Initiatives"
        description="Edit event write-ups, rename group section headings, manage campus programmes, and edit /events page headings."
        actions={<StatusPill tone="muted">{rows.length} events</StatusPill>}
      />

      <EventsEditor
        initialEvents={rows}
        initialInitiatives={initRows}
        initialPageCopy={(pageCopy as PageCopyRow | null) ?? null}
      />
    </>
  );
}
