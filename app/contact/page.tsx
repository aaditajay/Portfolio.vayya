import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import CopyEmail from "@/components/CopyEmail";
import RichLine from "@/components/RichLine";
import { defaultPages, defaultUiCopy } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.contact ?? defaultPages.contact;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function Contact() {
  const { site, pages } = await getSiteContent();
  const ui = { ...defaultUiCopy, ...(site.uiCopy ?? {}) };
  const p = pages?.contact ?? defaultPages.contact;
  const ex = (p.extra ?? {}) as Record<string, unknown>;
  const whereSuffix =
    typeof ex.whereSuffix === "string" ? ex.whereSuffix : "I usually reply within a few days.";

  return (
    <section className="contact" aria-labelledby="contact-title">
      <div className="grain" aria-hidden="true" />
      <div className="wrap">
        <p className="label label--light">{p.eyebrow}</p>
        <Reveal>
          <h1 id="contact-title" className="contact__title">
            <RichLine text={p.title} />
          </h1>
        </Reveal>
        <Reveal className="contact__grid" delay={120}>
          <p className="contact__lede">{p.lede}</p>
          <div className="contact__mail">
            <a href={`mailto:${site.email}`} className="contact__email">
              {site.email}
            </a>
            <CopyEmail email={site.email} label={ui.contactCopyLabel} copiedLabel={ui.contactCopiedLabel} />
          </div>
        </Reveal>
        <ul className="closing__links">
          {site.socials.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                <span>{s.label}</span>
                <span className="closing__handle">{s.handle} ↗</span>
              </a>
            </li>
          ))}
        </ul>
        <p className="contact__where">
          {ui.contactBasedInPrefix} {site.location}. {whereSuffix}
        </p>
      </div>
    </section>
  );
}
