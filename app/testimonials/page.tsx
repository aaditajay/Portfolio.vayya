import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import TestimonialSlots from "@/components/TestimonialSlots";
import Closing from "@/components/Closing";
import { testimonials } from "@/content/testimonials";

export const metadata: Metadata = {
  title: "Testimonials",
  description: "Words from people Aadit Ajay has worked with.",
};

export default function Testimonials() {
  return (
    <>
      <PageHeader
        eyebrow="In other words"
        title={
          <>
            From people I&rsquo;ve <em>worked with.</em>
          </>
        }
        lede={
          testimonials.length
            ? "What it was like to work together, in their words."
            : "This page is waiting on real words from real people. Nothing here is written by me on anyone's behalf."
        }
      />
      <section className="words words--page">
        <div className="wrap">
          <TestimonialSlots />
        </div>
      </section>
      <Closing line={<>Worked with me? I&rsquo;d love to <em>hear how it went.</em></>} />
    </>
  );
}
