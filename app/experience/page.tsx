import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import Dossier from "@/components/Dossier";
import RichLine from "@/components/RichLine";
import { ArrowLink, Pending } from "@/components/bits";
import { defaultPages } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.experience ?? defaultPages.experience;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function Experience() {
  const { outcomes, site, organisations, roles, pages } = await getSiteContent();
  const p = pages?.experience ?? defaultPages.experience;
  const ex = (p.extra ?? {}) as Record<string, unknown>;
  const str = (k: string, fb = "") => (typeof ex[k] === "string" ? (ex[k] as string) : fb);

  return (
    <div className="paper paper--page">
      <div className="grain grain--paper" aria-hidden="true" />

      {/* 1 — Cover */}
      <header className="dossier-cover dossier-cover--page wrap">
        <div className="dossier-cover__top">
          <span>{p.eyebrow}</span>
          <span>{str("fileRef", "File AA/2026 — Updated Nov 2026")}</span>
        </div>
        <Reveal>
          <h1 className="dossier-cover__title dossier-cover__title--xl">
            <RichLine text={p.title} />
            <span>{str("subtitle", "A record of work, people & initiatives")}</span>
          </h1>
        </Reveal>
        <div className="dossier-cover__grid">
          <p className="dossier-cover__lede">{p.lede}</p>
          <p className="handnote">{str("handnote", "roles overlap — they're grouped by organisation, each with its own dates")}</p>
        </div>
      </header>

      {/* 2 + 3 — Index and records */}
      <section className="wrap" aria-label="Organisation records">
        <Dossier headingLevel={2} organisations={organisations} roles={roles} />
      </section>

      {/* 4 — Selected outcomes */}
      <section className="wrap outcomes" aria-labelledby="outcomes-title">
        <p className="label">{str("outcomesEyebrow", "Appendix A")}</p>
        <h2 id="outcomes-title" className="display-m">
          {str("outcomesTitle", "Selected work & outcomes")}
        </h2>
        <ul className="outcomes__list">
          {outcomes.map((o, i) => (
            <Reveal as="li" key={o.label + o.context} delay={i * 80}>
              <strong>{o.figure}</strong>
              <span className="outcomes__label">{o.label}</span>
              <span className="outcomes__ctx">{o.context}</span>
            </Reveal>
          ))}
        </ul>
        <ArrowLink href="/events">{str("outcomesLinkLabel", "Event records")}</ArrowLink>
      </section>

      {/* 5 + 6 — Closing note & resume */}
      <section className="wrap dossier-end" aria-labelledby="end-title">
        <p className="label">{str("endEyebrow", "End of file")}</p>
        <h2 id="end-title" className="dossier-end__title">
          {str("endTitle", "Most of this is still being written.")}
        </h2>
        <div className="dossier-end__row">
          {site.resumeUrl ? (
            <a href={encodeURI(site.resumeUrl)} className="btn" download>
              {str("resumeBtnLabel", "Download resume ↓")}
            </a>
          ) : (
            <p>
              <Pending>Resume PDF</Pending> &nbsp;{str("resumePendingNote", "Being finalised — ask me for it in the meantime.")}
            </p>
          )}
          <ArrowLink href="/contact">{str("contactLinkLabel", "Get in touch")}</ArrowLink>
        </div>
      </section>
    </div>
  );
}
