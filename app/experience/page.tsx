import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import Dossier from "@/components/Dossier";
import { ArrowLink, Pending } from "@/components/bits";
import { outcomes } from "@/content/experience";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Experience Dossier",
  description:
    "A record of work, people and initiatives: Aadit Ajay's roles across µLearn Foundation, µLearn SBC, IEEE SBCE, The Purple Movement and Assistrend AI.",
};

export default function Experience() {
  return (
    <div className="paper paper--page">
      <div className="grain grain--paper" aria-hidden="true" />

      {/* 1 — Cover */}
      <header className="dossier-cover dossier-cover--page wrap">
        <div className="dossier-cover__top">
          <span>Experience dossier</span>
          <span>File AA/2026 — Updated Nov 2026</span>
        </div>
        <Reveal>
          <h1 className="dossier-cover__title dossier-cover__title--xl">
            Experience
            <span>A record of work, people &amp; initiatives</span>
          </h1>
        </Reveal>
        <div className="dossier-cover__grid">
          <p className="dossier-cover__lede">
            Different organisations. Different responsibilities. One continuous journey of figuring things out and
            making things happen.
          </p>
          <p className="handnote">roles overlap — they&rsquo;re grouped by organisation, each with its own dates</p>
        </div>
      </header>

      {/* 2 + 3 — Index and records */}
      <section className="wrap" aria-label="Organisation records">
        <Dossier headingLevel={2} />
      </section>

      {/* 4 — Selected outcomes */}
      <section className="wrap outcomes" aria-labelledby="outcomes-title">
        <p className="label">Appendix A</p>
        <h2 id="outcomes-title" className="display-m">
          Selected work &amp; outcomes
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
        <ArrowLink href="/events">Event records</ArrowLink>
      </section>

      {/* 5 + 6 — Closing note & resume */}
      <section className="wrap dossier-end" aria-labelledby="end-title">
        <p className="label">End of file</p>
        <h2 id="end-title" className="dossier-end__title">
          Most of this is still being written.
        </h2>
        <div className="dossier-end__row">
          {site.resumeUrl ? (
            <a href={encodeURI(site.resumeUrl)} className="btn" download>
              Download resume ↓
            </a>
          ) : (
            <p>
              <Pending>Resume PDF</Pending> &nbsp;Being finalised — ask me for it in the meantime.
            </p>
          )}
          <ArrowLink href="/contact">Get in touch</ArrowLink>
        </div>
      </section>
    </div>
  );
}
