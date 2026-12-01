import Image from "next/image";
import type { Event, Project, UiCopy } from "@/lib/cms/types";
import { defaultUiCopy } from "@/lib/cms/files-source";
import { ArrowLink, Fact, Pending, Placeholder, altFor } from "./bits";
import Reveal from "./Reveal";

const tones = ["forest", "olive", "charcoal", "brick"] as const;

export function ProjectEntry({
  project,
  index,
  compact = false,
  headingLevel = 2,
  ui = defaultUiCopy,
}: {
  project: Project;
  index: number;
  compact?: boolean;
  headingLevel?: 2 | 3;
  ui?: UiCopy;
}) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const flip = index % 2 === 1;
  return (
    <article id={project.slug} className={`entry ${flip ? "entry--flip" : ""} ${compact ? "entry--compact" : ""}`}>
      <Reveal className="entry__media">
        {project.image ? (
          <div className="entry__frame">
            <Image src={project.image} alt={altFor(project.image, `${project.name} screenshot`)} fill sizes="(max-width: 900px) 100vw, 58vw" />
          </div>
        ) : (
          <Placeholder title={project.name} mark={project.number} kind="Screenshot" tone={tones[index % tones.length]} ratio="16 / 9" />
        )}
      </Reveal>

      <Reveal className="entry__text" delay={120}>
        <p className="entry__num">
          {project.number} <span>· {project.category}</span>
        </p>
        <H className="entry__title">{project.name}</H>
        <p className="entry__kicker">{project.kicker}</p>
        <p className="entry__intro">{project.intro}</p>

        {!compact && (
          <dl className="entry__facts">
            <div>
              <dt>{ui.projectProblemLabel}</dt>
              <dd>{project.problem}</dd>
            </div>
            <div>
              <dt>{ui.projectWhatLabel}</dt>
              <dd>{project.what}</dd>
            </div>
            <div>
              <dt>{ui.projectPartLabel}</dt>
              <dd>
                <Fact value={project.contribution} missing={ui.projectContributionPending} />
              </dd>
            </div>
          </dl>
        )}

        {!compact && project.highlights && (
          <ul className="figures">
            {project.highlights.map((h) => (
              <li key={h.label}>
                <strong>{h.figure}</strong>
                <span>{h.label}</span>
              </li>
            ))}
          </ul>
        )}

        {project.stack.length > 0 ? (
          <ul className="stack" aria-label="Technology">
            {project.stack.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ul>
        ) : (
          <p>
            <Pending>{ui.projectStackPending}</Pending>
          </p>
        )}

        {!compact && (
          <div className="entry__links">
            {project.github ? (
              <ArrowLink href={project.github}>{ui.projectGithubLabel}</ArrowLink>
            ) : (
              <span className="entry__pending">{ui.projectGithubPending}</span>
            )}
            {project.live ? (
              <ArrowLink href={project.live}>{ui.projectLiveLabel}</ArrowLink>
            ) : (
              <span className="entry__pending">{ui.projectLivePending}</span>
            )}
            {project.pending && project.pending.length > 0 && (
              <p className="entry__pending">
                <Pending>{ui.projectPendingPrefix}</Pending> {project.pending.join(" · ")}
              </p>
            )}
          </div>
        )}
      </Reveal>
    </article>
  );
}

export function EventEntry({
  event,
  index,
  compact = false,
  headingLevel = 2,
  ui = defaultUiCopy,
}: {
  event: Event;
  index: number;
  compact?: boolean;
  headingLevel?: 2 | 3;
  ui?: UiCopy;
}) {
  const H = `h${headingLevel}` as "h2" | "h3";
  const flip = index % 2 === 1;
  const initials = event.title
    .replace(/[^A-Za-z0-9 ]/g, "")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .slice(0, 3);

  return (
    <article id={event.slug} className={`entry entry--event ${flip ? "entry--flip" : ""} ${compact ? "entry--compact" : ""}`}>
      <Reveal className="entry__media">
        {event.image ? (
          <div className="entry__frame">
            <Image src={event.image} alt={altFor(event.image, `${event.title} photograph`)} fill sizes="(max-width: 900px) 100vw, 58vw" />
          </div>
        ) : (
          <Placeholder title={event.title} mark={initials} kind="Photograph" tone={tones[(index + 1) % tones.length]} ratio="16 / 9" />
        )}
      </Reveal>

      <Reveal className="entry__text" delay={120}>
        <p className="entry__num">
          {event.organisation}
        </p>
        <H className="entry__title">
          {event.title}
          {event.subtitle && <span className="entry__subtitle"> {event.subtitle}</span>}
        </H>

        <dl className="entry__meta">
          <div>
            <dt>{ui.eventDateLabel}</dt>
            <dd>
              <Fact value={event.date} />
            </dd>
          </div>
          <div>
            <dt>{ui.eventRoleLabel}</dt>
            <dd>
              <Fact value={event.role} missing={ui.eventRolePending} />
            </dd>
          </div>
          {!compact && (
            <div className="entry__meta-wide">
              <dt>{ui.eventLocationLabel}</dt>
              <dd>
                <Fact value={event.location} />
              </dd>
            </div>
          )}
        </dl>

        <p className="entry__intro">{event.about}</p>

        {!compact && (
          <dl className="entry__facts">
            <div>
              <dt>{ui.eventContributionLabel}</dt>
              <dd>
                <Fact value={event.contribution} missing={ui.eventContributionPending} />
              </dd>
            </div>
          </dl>
        )}

        {event.facts && (
          <ul className="figures">
            {event.facts.map((f) => (
              <li key={f.label}>
                <strong>{f.figure}</strong>
                <span>{f.label}</span>
              </li>
            ))}
          </ul>
        )}
      </Reveal>
    </article>
  );
}
