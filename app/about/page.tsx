import type { Metadata } from "next";
import Image from "next/image";
import Reveal from "@/components/Reveal";
import Closing from "@/components/Closing";
import { ArrowLink } from "@/components/bits";
import { certifications, education, site, skills } from "@/content/site";

export const metadata: Metadata = {
  title: "About",
  description:
    "Who Aadit Ajay is beyond the roles: a final-year CSE student from Kerala drawn to the space between an idea and its execution.",
};

const beliefs = [
  "People are the plan.",
  "Ideas need people who can execute.",
  "Understand the problem first. Technology comes after.",
  "Good management is invisible when it works.",
  "Building together beats building alone.",
];

const approach = [
  ["Understand the objective", "Why does this need to happen, and what does done actually look like?"],
  ["Find the people & resources", "Who needs to be involved, what do we have, and what is missing?"],
  ["Create structure", "Turn a loose idea into roles, timelines and a plan everyone can see."],
  ["Coordinate execution", "Stay close to the work, keep people connected, clear what is blocking them."],
  ["Track & adapt", "Notice early when something drifts, and adjust without losing the goal."],
  ["Reach the outcome", "Make sure the work lands somewhere meaningful, not just somewhere finished."],
];

const interests = [
  "Technology & AI",
  "Communities & people",
  "Events & experiences",
  "Product ideas",
  "Leadership & communication",
  "How organisations really operate",
];

export default function About() {
  return (
    <>
      {/* Reference 2 — editorial portrait + oversized statement */}
      <section className="about-hero" aria-labelledby="about-title">
        <div className="about-hero__portrait">
          <Image
            src={site.portraitUrl}
            alt="Aadit Ajay smiling at the camera, wearing a light blue linen shirt."
            width={3212}
            height={3184}
            priority
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
        <div className="about-hero__text">
          <p className="label">About — Aadit Ajay</p>
          <h1 id="about-title" className="statement">
            <span className="statement__muted">Where ideas gain momentum.</span> Bringing together people, strategy,
            and execution to turn ambitious goals into real outcomes.<sup aria-hidden="true">®</sup>
          </h1>
        </div>
      </section>

      <section className="about-block" aria-labelledby="opening-title">
        <div className="wrap about-grid">
          <p className="label">01 — Opening</p>
          <div>
            <Reveal>
              <h2 id="opening-title" className="display-l">
                I&rsquo;m interested in what happens when people, ideas and technology <em>come together.</em>
              </h2>
            </Reveal>
            <Reveal className="columns" delay={120}>
              <p className="lede">
                I&rsquo;m Aadit Ajay, a final-year Computer Science and Engineering student from Kollam, Kerala, with a strong interest in
                project management, strategy, technology and community building.
              </p>
              <p>
                Over time I&rsquo;ve found myself drawn to roles where I can bring structure to ideas, coordinate
                people, understand problems and help move initiatives forward.
              </p>
              <p>
                I like being involved in the bigger picture: understanding why something needs to happen, working out
                how to make it happen, bringing the right people together, and staying close to execution.
              </p>
              <p>
                Technology is a big part of how I think and work. I build software projects, experiment with AI tools,
                explore product ideas, and use technology to solve practical problems.
              </p>
              <p className="pull">But what interests me most is the space between an idea and its execution.</p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="beliefs" aria-labelledby="beliefs-title">
        <div className="wrap">
          <p className="label label--light" id="beliefs-title">
            02 — What I believe
          </p>
          <ol className="beliefs__list">
            {beliefs.map((b, i) => (
              <Reveal as="li" key={b} delay={i * 50}>
                <span className="beliefs__num">0{i + 1}</span>
                {b}
              </Reveal>
            ))}
          </ol>
        </div>
      </section>

      <section className="about-block" aria-labelledby="approach-title">
        <div className="wrap about-grid">
          <p className="label">03 — How I work</p>
          <div>
            <h2 id="approach-title" className="display-l">
              Six steps, <em>roughly in this order.</em>
            </h2>
            <ol className="steps">
              {approach.map(([t, d], i) => (
                <Reveal as="li" key={t} className="step" delay={(i % 3) * 80}>
                  <span className="step__num">{String(i + 1).padStart(2, "0")}</span>
                  <h3 className="step__title">{t}</h3>
                  <p>{d}</p>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="about-block about-block--rule" aria-labelledby="beyond-title">
        <div className="wrap about-grid">
          <p className="label">04 — Beyond work</p>
          <div className="split">
            <div>
              <h2 id="beyond-title" className="display-m">What keeps me curious.</h2>
              <ul className="interests">
                {interests.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
            </div>
            <div className="edu">
              <p className="label">Education</p>
              {education.map((e) => (
                <div key={e.institution} className="edu__item">
                  <p className="edu__school">{e.institution}</p>
                  <p>{e.degree}</p>
                  <p className="edu__detail">{e.detail}</p>
                  <p className="edu__year">{e.years}</p>
                </div>
              ))}
              <ArrowLink href="/experience">See the experience dossier</ArrowLink>
            </div>
          </div>
        </div>
      </section>

      <section className="about-block about-block--rule" aria-labelledby="toolkit-title">
        <div className="wrap about-grid">
          <p className="label">05 — Toolkit</p>
          <div>
            <h2 id="toolkit-title" className="display-m">
              What I work <em>with.</em>
            </h2>
            <dl className="toolkit">
              {skills.map((g) => (
                <div key={g.group} className="toolkit__row">
                  <dt>{g.group}</dt>
                  <dd>{g.items.join(" · ")}</dd>
                </div>
              ))}
            </dl>
            <p className="label toolkit__certs-label">Training &amp; certifications</p>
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

      <Closing line={<>Building something together is more interesting than building it <em>alone.</em></>} />
    </>
  );
}
