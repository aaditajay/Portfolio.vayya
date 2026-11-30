import type { Metadata } from "next";
import Image from "next/image";
import { altFor } from "@/components/bits";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import Closing from "@/components/Closing";
import RichLine from "@/components/RichLine";
import { ProjectEntry } from "@/components/Entries";
import ProjectsArc from "@/components/ProjectsArc";
import { defaultPages } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.projects ?? defaultPages.projects;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function Projects() {
  const { experiments, projects, placeholder, pages } = await getSiteContent();
  const p = pages?.projects ?? defaultPages.projects;
  const ex = (p.extra ?? {}) as Record<string, unknown>;
  const str = (k: string, fb = "") => (typeof ex[k] === "string" ? (ex[k] as string) : fb);

  return (
    <>
      <PageHeader
        eyebrow={p.eyebrow}
        title={<RichLine text={p.title} />}
        lede={p.lede}
      />

      <section className="showcase--arc" aria-label="Projects at a glance">
        <ProjectsArc projects={projects} placeholder={placeholder} />
      </section>

      <section className="showcase showcase--page" aria-label="Projects in detail">
        <div className="wrap">
          <p className="label">{str("inDetailLabel", "In detail")}</p>
          <nav className="jump" aria-label="Jump to project">
            {projects.map((proj) => (
              <a key={proj.slug} href={`#${proj.slug}`}>
                <span>{proj.number}</span> {proj.name}
              </a>
            ))}
            {experiments.length > 0 && (
              <a href="#experiments">
                <span>{String(projects.length + 1).padStart(2, "0")}</span> Concepts
              </a>
            )}
          </nav>
          {projects.map((proj, i) => (
            <ProjectEntry key={proj.slug} project={proj} index={i} />
          ))}
        </div>
      </section>

      {experiments.length > 0 && (
        <section id="experiments" className="experiments" aria-labelledby="exp-title">
          <div className="wrap">
            <p className="label">{String(projects.length + 1).padStart(2, "0")} — Concepts</p>
            <h2 id="exp-title" className="display-l">
              <RichLine text={str("conceptsTitle", "Unfinished, *on purpose.*")} />
            </h2>
            <p className="experiments__lede">{str("conceptsLede", "Concepts and prototypes. Listed here as what they are — not as finished products.")}</p>
            <ul className="experiments__list">
              {experiments.map((x, i) => (
                <Reveal as="li" key={x.name} delay={i * 80}>
                  <div className="experiments__thumb">
                    <Image src={x.image} alt={altFor(x.image, `${x.name} — concept`)} fill sizes="(max-width: 700px) 100vw, 45vw" />
                  </div>
                  <span className="stamp stamp--ongoing">{x.status}</span>
                  <h3>{x.name}</h3>
                  <p>{x.note}</p>
                  <p className="experiments__stack">{x.stack.join(" · ")}</p>
                </Reveal>
              ))}
            </ul>
          </div>
        </section>
      )}

      <Closing line={p.closingLine ? <RichLine text={p.closingLine} /> : undefined} />
    </>
  );
}
