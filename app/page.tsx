import Image from "next/image";
import Closing from "@/components/Closing";
import ProjectsArc from "@/components/ProjectsArc";
import ExperienceList from "@/components/ExperienceList";
import EventsCarousel from "@/components/EventsCarousel";
import RichLine from "@/components/RichLine";
import { ArrowLink } from "@/components/bits";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import { defaultHomeSections } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export default async function Home() {
  const { site, events, projects, placeholder, testimonials, homeSections } = await getSiteContent();
  const sections = (homeSections?.length ? homeSections : defaultHomeSections).filter((s) => s.isVisible);
  const wordmark = site.heroWordmark || "AADIT.";
  const wordBase = wordmark.endsWith(".") ? wordmark.slice(0, -1) : wordmark;
  const wordDot = wordmark.endsWith(".");

  return (
    <>
      {/* 1 — Cinematic landing */}
      <section id="hero" className="hero" aria-labelledby="hero-title">
        <Image
          src={site.heroImage || "/images/landing.webp"}
          alt={site.heroImageAlt || ""}
          fill
          priority
          sizes="100vw"
          className="hero__img"
        />
        <div className="hero__shade" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <h1 id="hero-title" className="sr-only">
          {site.name} — {site.roles.join(", ")}
        </h1>

        <ul className="hero__roles" aria-hidden="true">
          {site.roles.map((r, i) => (
            <li key={r} style={{ ["--i" as string]: i }}>
              {r}
            </li>
          ))}
        </ul>

        <div className="hero__foot">
          <div className="hero__intro">
            <p className="hero__tagline">{site.tagline}</p>
          </div>

          <div className="hero__name">
            <a
              href={site.resumeUrl ? encodeURI(site.resumeUrl) : "#"}
              className="hero__btn"
              {...(site.resumeUrl
                ? { target: "_blank", rel: "noopener noreferrer" }
                : { "aria-disabled": true, title: "Resume link coming soon" })}
            >
              Resume<span aria-hidden="true">↗</span>
            </a>
            <span className="hero__wordmark" aria-hidden="true">
              {wordBase}
              {wordDot && <span>.</span>}
            </span>
          </div>
        </div>
      </section>

      {sections.map((sec) => {
        switch (sec.key) {
          case "intro":
            return (
              <section key="intro" id="intro" className="about-hero about-hero--home" aria-labelledby="intro-title">
                <div className="about-hero__portrait">
                  <Image
                    src={site.portraitUrl}
                    alt={site.portraitAlt || `${site.name} portrait`}
                    width={1400}
                    height={1388}
                    sizes="(max-width: 900px) 100vw, 45vw"
                  />
                </div>
                <div className="about-hero__text">
                  <p className="label">{sec.eyebrow}</p>
                  <h2 id="intro-title" className="statement">
                    <span className="statement__muted">{sec.title}</span> {sec.subtitle}
                    <sup aria-hidden="true">®</sup>
                  </h2>
                  {sec.ctaLabel && sec.ctaHref && (
                    <ArrowLink href={sec.ctaHref} className="about-hero__link">
                      {sec.ctaLabel}
                    </ArrowLink>
                  )}
                </div>
              </section>
            );

          case "experience":
            return (
              <section key="experience" id="experience" className="paper xp-section" aria-labelledby="xp-title">
                <div className="wrap">
                  <div className="section-head section-head--split">
                    <div>
                      <p className="label">{sec.eyebrow}</p>
                      <h2 id="xp-title" className="display-l">
                        <RichLine text={sec.title} />
                      </h2>
                    </div>
                    {sec.ctaLabel && sec.ctaHref && <ArrowLink href={sec.ctaHref}>{sec.ctaLabel}</ArrowLink>}
                  </div>
                  <ExperienceList limit={sec.itemLimit} />
                </div>
              </section>
            );

          case "projects": {
            const list = typeof sec.itemLimit === "number" && sec.itemLimit > 0 ? projects.slice(0, sec.itemLimit) : projects;
            return (
              <section key="projects" className="showcase showcase--arc" aria-labelledby="projects-title">
                <div className="wrap">
                  <div className="section-head section-head--split">
                    <div>
                      <p className="label">{sec.eyebrow}</p>
                      <h2 id="projects-title" className="display-l">
                        <RichLine text={sec.title} />
                      </h2>
                    </div>
                    {sec.ctaLabel && sec.ctaHref && <ArrowLink href={sec.ctaHref}>{sec.ctaLabel}</ArrowLink>}
                  </div>
                </div>
                <ProjectsArc projects={list} placeholder={placeholder} />
              </section>
            );
          }

          case "events": {
            const list = events.slice(0, sec.itemLimit && sec.itemLimit > 0 ? sec.itemLimit : 6);
            return (
              <section key="events" className="glass-section" aria-labelledby="events-title">
                <div className="wrap">
                  <div className="section-head section-head--split">
                    <div>
                      <p className="label">{sec.eyebrow}</p>
                      <h2 id="events-title" className="display-l">
                        <RichLine text={sec.title} />
                      </h2>
                    </div>
                    {sec.ctaLabel && sec.ctaHref && <ArrowLink href={sec.ctaHref}>{sec.ctaLabel}</ArrowLink>}
                  </div>
                </div>
                <EventsCarousel events={list} placeholder={placeholder} />
              </section>
            );
          }

          case "testimonials": {
            if (testimonials.length === 0) return null;
            const list =
              typeof sec.itemLimit === "number" && sec.itemLimit > 0 ? testimonials.slice(0, sec.itemLimit) : testimonials;
            return (
              <section key="testimonials" className="words" aria-labelledby="words-title">
                <div className="wrap">
                  <div className="section-head section-head--split">
                    <div>
                      <p className="label">{sec.eyebrow}</p>
                      <h2 id="words-title" className="display-l">
                        <RichLine text={sec.title} />
                      </h2>
                    </div>
                    {sec.ctaLabel && sec.ctaHref && <ArrowLink href={sec.ctaHref}>{sec.ctaLabel}</ArrowLink>}
                  </div>
                  <TestimonialCarousel testimonials={list} placeholder={placeholder} />
                </div>
              </section>
            );
          }

          case "closing":
            return (
              <Closing
                key="closing"
                eyebrow={sec.eyebrow || undefined}
                line={sec.title ? <RichLine text={sec.title} /> : undefined}
                ask={sec.subtitle || undefined}
              />
            );

          default:
            return null;
        }
      })}
    </>
  );
}
