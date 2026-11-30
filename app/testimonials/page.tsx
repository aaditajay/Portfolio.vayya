import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import TestimonialSlots from "@/components/TestimonialSlots";
import Closing from "@/components/Closing";
import RichLine from "@/components/RichLine";
import { defaultPages } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.testimonials ?? defaultPages.testimonials;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function Testimonials() {
  const { testimonials, pages } = await getSiteContent();
  const p = pages?.testimonials ?? defaultPages.testimonials;
  const ex = (p.extra ?? {}) as Record<string, unknown>;
  const emptyLede =
    typeof ex.emptyLede === "string"
      ? ex.emptyLede
      : "This page is waiting on real words from real people. Nothing here is written by me on anyone's behalf.";

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={<RichLine text={p.title} />}
        lede={testimonials.length ? p.lede : emptyLede}
      />
      <section className="words words--page">
        <div className="wrap">
          <TestimonialSlots />
        </div>
      </section>
      <Closing line={p.closingLine ? <RichLine text={p.closingLine} /> : undefined} />
    </>
  );
}
