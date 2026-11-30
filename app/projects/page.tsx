import type { Metadata } from "next";
import Image from "next/image";
import { altFor } from "@/components/bits";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import Closing from "@/components/Closing";
import { ProjectEntry } from "@/components/Entries";
import ProjectsArc from "@/components/ProjectsArc";
import { experiments, projects } from "@/content/projects";

export const metadata: Metadata = {
  title: "Projects",
  description:
    "Selected work by Aadit Ajay: Dark Netra, The Pursuit of Hiring, Being Basheer, Njan Aara, Zindasic and other experiments.",
};

export default function Projects() {
  return (
    <>
      <PageHeader
        eyebrow="Selected work"
        title={
          <>
            Ideas, experiments, and <em>things I&rsquo;ve built.</em>
          </>
        }
        lede="Some started with a problem. Some started with curiosity. All of them taught me something about building."
      />

      <section className="showcase--arc" aria-label="Projects at a glance">
        <ProjectsArc />
      </section>

      <section className="showcase showcase--page" aria-label="Projects in detail">
        <div className="wrap">
          <p className="label">In detail</p>
          <nav className="jump" aria-label="Jump to project">
            {projects.map((p) => (
              <a key={p.slug} href={`#${p.slug}`}>
                <span>{p.number}</span> {p.name}
              </a>
            ))}
            {experiments.length > 0 && (
              <a href="#experiments">
                <span>{String(projects.length + 1).padStart(2, "0")}</span> Concepts
              </a>
            )}
          </nav>
          {projects.map((p, i) => (
            <ProjectEntry key={p.slug} project={p} index={i} />
          ))}
        </div>
      </section>

      {experiments.length > 0 && (
        <section id="experiments" className="experiments" aria-labelledby="exp-title">
          <div className="wrap">
            <p className="label">{String(projects.length + 1).padStart(2, "0")} — Concepts</p>
            <h2 id="exp-title" className="display-l">
              Unfinished, <em>on purpose.</em>
            </h2>
            <p className="experiments__lede">Concepts and prototypes. Listed here as what they are — not as finished products.</p>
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

      <Closing line={<>Got a problem worth <em>building for?</em></>} />
    </>
  );
}
