import type { Metadata } from "next";
import { requireAdmin } from "@/lib/supabase/server";
import { AdminPageHeader, StatusPill } from "@/components/admin/ui";
import TestimonialsEditor from "@/components/admin/TestimonialsEditor";
import type { InitiativeRow, TestimonialRow, TestimonialSlotRow } from "@/components/admin/db-types";

export const metadata: Metadata = { title: "Testimonials & Programmes" };
export const dynamic = "force-dynamic";

export default async function AdminTestimonialsPage() {
  const { sb } = await requireAdmin();
  const [{ data: testimonials }, { data: slots }, { data: initiatives }] = await Promise.all([
    sb.from("testimonials").select("*").order("sort_order", { ascending: true }),
    sb.from("testimonial_slots").select("*").order("sort_order", { ascending: true }),
    sb.from("initiatives").select("*").order("sort_order", { ascending: true }),
  ]);

  const tRows = (testimonials ?? []) as TestimonialRow[];
  const sRows = (slots ?? []) as TestimonialSlotRow[];
  const iRows = (initiatives ?? []) as InitiativeRow[];

  return (
    <>
      <AdminPageHeader
        eyebrow="Professional Profile"
        title="Testimonials & Campus Programmes"
        description="Manage endorsements, placeholder endorsement slots, and smaller campus programmes."
        actions={
          <StatusPill tone="muted">
            {tRows.length} quotes · {sRows.length} slots · {iRows.length} programmes
          </StatusPill>
        }
      />

      <TestimonialsEditor initialTestimonials={tRows} initialSlots={sRows} initialInitiatives={iRows} />
    </>
  );
}
