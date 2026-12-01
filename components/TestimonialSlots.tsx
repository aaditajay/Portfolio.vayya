import Image from "next/image";
import { defaultUiCopy } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";
import Reveal from "./Reveal";

/** Real testimonials when they exist; otherwise clearly marked empty slots. */
export default async function TestimonialSlots({ limit }: { limit?: number }) {
  const { testimonials, testimonialSlots, placeholder: PLACEHOLDER, site } = await getSiteContent();
  const ui = { ...defaultUiCopy, ...(site.uiCopy ?? {}) };
  if (testimonials.length > 0) {
    return (
      <div className="quotes">
        {testimonials.slice(0, limit).map((t, i) => (
          <Reveal as="figure" key={t.name} className="quote" delay={i * 100}>
            <blockquote>
              <p>&ldquo;{t.quote}&rdquo;</p>
            </blockquote>
            <figcaption>
              {t.photo && <Image className="quote__avatar" src={t.photo} alt={t.name} width={56} height={56} />}
              <strong>{t.name}</strong>
              <span>
                {t.designation}, {t.organisation}
              </span>
              <span className="quote__context">{t.context}</span>
            </figcaption>
          </Reveal>
        ))}
      </div>
    );
  }

  return (
    <div className="quotes">
      {testimonialSlots.slice(0, limit).map((slot, i) => (
        <Reveal key={slot} className="quote quote--empty" delay={i * 100}>
          <span className="quote__mark" aria-hidden="true">
            &ldquo;
          </span>
          <p className="quote__placeholder">{ui.testimonialEmptySlot}</p>
          <div className="quote__person">
            <Image
              className="quote__avatar"
              src={PLACEHOLDER}
              alt="Placeholder portrait"
              width={56}
              height={56}
            />
            <p className="quote__who">
              <span className="pending">{ui.testimonialAwaitingPrefix}</span> {slot}
            </p>
          </div>
        </Reveal>
      ))}
    </div>
  );
}
