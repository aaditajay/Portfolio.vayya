import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import Closing from "@/components/Closing";
import RichLine from "@/components/RichLine";
import { ArrowLink } from "@/components/bits";
import { defaultPages } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

type ApproachStep = { title: string; detail: string };

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.about ?? defaultPages.about;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function About() {
  const { certifications, education, site, skills, pages } = await getSiteContent();
  const p = pages?.about ?? defaultPages.about;
  const ex = (p.extra ?? {}) as Record<string, unknown>;

  const str = (k: string, fb = "") => (typeof ex[k] === "string" ? (ex[k] as string) : fb);
  const openingParagraphs = Array.isArray(ex.openingParagraphs) ? (ex.openingParagraphs as string[]) : [];
  const beliefs = Array.isArray(ex.beliefs) ? (ex.beliefs as string[]) : [];
  const approach = Array.isArray(ex.approach) ? (ex.approach as ApproachStep[]) : [];
  const interests = Array.isArray(ex.interests) ? (ex.interests as string[]) : [];

  return (
    <>
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__portrait">
          <Image
            src={site.portraitUrl}
            alt={site.portraitAlt || `${site.name} portrait`}
            width={1400}
            height={1388}
            priority
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
        <div className="about-hero__text">
          <p className="label">{p.eyebrow}</p>
          <h1 id="about-title" className="statement">
            <span className="statement__muted">{p.title}</span> {p.lede}
            <sup aria-hidden="true">®</sup>
          </h1>
        </div>
      </section>

      <section className="about-block" aria-labelledby="opening-title">
        <div className="wrap about-grid">
          <p className="label">{str("openingEyebrow", "01 — Opening")}</p>
          <div>
            <Reveal>
              <h2 id="opening-title" className="display-l">
                <RichLine text={str("openingTitle")} />
              </h2>
            </Reveal>
            <Reveal className="columns" delay={120}>
              {openingParagraphs.map((para, i) => (
                <p key={i} className={i === 0 ? "lede" : undefined}>
                  {para}
                </p>
              ))}
              {str("openingPullQuote") && <p className="pull">{str("openingPullQuote")}</p>}
            </Reveal>
          </div>
        </div>
      </section>

      <section className="beliefs" aria-labelledby="beliefs-title">
        <div className="wrap">
          <p className="label label--light" id="beliefs-title">
            {str("beliefsEyebrow", "02 — What I believe")}
          </p>
          <ol className="beliefs__list">
            {beliefs.map((b, i) => (
              <Reveal as="li" key={b} delay={i * 50}>
                <span className="beliefs__num">{String(i + 1).padStart(2, "0")}</span>
                {b}
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-block" aria-labelledby="approach-title">
        <div className="wrap about-grid">
          <p className="label">{str("approachEyebrow", "03 — How I work")}</p>
          <div>
            <h2 id="approach-title" className="display-l">
              <RichLine text={str("approachTitle")} />
            </h2>
            <ol className="steps">
              {approach.map((step, i) => (
                <Reveal as="li" key={step.title} className="step" delay={(i % 3) * 80}>
                  <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="step__title">{step.title}</h3>
                  <p>{step.detail}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="about-block about-block--rule" aria-labelledby="beyond-title">
        <div className="wrap about-grid">
          <p className="label">{str("beyondEyebrow", "04 — Beyond work")}</p>
          <div className="split">
            <div>
              <h2 id="beyond-title" className="display-m">
                {str("beyondTitle", "What keeps me curious.")}
              </h2>
              <ul className="interests">
                {interests.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="edu">
              <p className="label">{str("eduEyebrow", "Education")}</p>
              {education.map((e) => (
                <div key={e.institution} className="edu__item">
                  <p className="edu__school">{e.institution}</p>
                  <p>{e.degree}</p>
                  <p className="edu__detail">{e.detail}</p>
                  <p className="edu__year">{e.years}</p>
                </div>
              ))}
              <ArrowLink href="/experience">{str("eduLinkLabel", "See the experience dossier")}</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <section className="about-block about-block--rule" aria-labelledby="toolkit-title">
        <div className="wrap about-grid">
          <p className="label">{str("toolkitEyebrow", "05 — Toolkit")}</p>
          <div>
            <h2 id="toolkit-title" className="display-m">
              <RichLine text={str("toolkitTitle")} />
            </h2>
            <dl className="toolkit">
              {skills.map((g) => (
                <div key={g.group} className="toolkit__row">
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
            <p className="label toolkit__certs-label">{str("certsLabel", "Training & certifications")}</p>
            <ul className="toolkit__certs">
              {certifications.map((c) => (
                <li key={c.name}>
                  <strong>{c.name}</strong> <span>{c.by}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <Closing line={p.closingLine ? <RichLine text={p.closingLine} /> : undefined} />
    </>
  );
}
