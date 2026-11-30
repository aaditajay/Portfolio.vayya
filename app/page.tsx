import Image from "next/image";
import Closing from "@/components/Closing";
import ProjectsArc from "@/components/ProjectsArc";
import ExperienceList from "@/components/ExperienceList";
import EventsCarousel from "@/components/EventsCarousel";
import { ArrowLink } from "@/components/bits";
import TestimonialCarousel from "@/components/TestimonialCarousel";
import { site } from "@/content/site";
import { events } from "@/content/events";

export default function Home() {
  return (
    <>
      {/* 1 — Cinematic landing */}
      <section id="hero" className="hero" aria-labelledby="hero-title">
        <Image
          src="/images/landing.jpg"
          alt="Aadit seen from behind, hands on hips, looking out over green paddy fields under an overcast sky. His black shirt has an embroidered tiger among flowers."
          fill
          priority
          sizes="100vw"
          className="hero__img"
        />
        <div className="hero__shade" aria-hidden="true" />
        <div className="grain" aria-hidden="true" />

        <h1 id="hero-title" className="sr-only">
          Aadit Ajay — {site.roles.join(", ")}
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
            {/* Set site.resumeUrl in content/site.ts once the resume link is ready. */}
            <a
              href={site.resumeUrl ? encodeURI(site.resumeUrl) : "#"}
              className="hero__btn"
              {...(site.resumeUrl ? { target: "_blank", rel: "noopener noreferrer" } : { "aria-disabled": true, title: "Resume link coming soon" })}
            >
              Resume<span aria-hidden="true">↗</span>
            </a>
            <span className="hero__wordmark" aria-hidden="true">
              AADIT<span>.</span>
            </span>
          </div>
        </div>
      </section>

      {/* 2 — Hello / about (Reference 2) */}
      <section id="intro" className="about-hero about-hero--home" aria-labelledby="intro-title">
        <div className="about-hero__portrait">
          <Image
            src={site.portraitUrl}
            alt="Aadit Ajay smiling at the camera, wearing a light blue linen shirt."
            width={3212}
            height={3184}
            sizes="(max-width: 900px) 100vw, 45vw"
          />
        </div>
        <div className="about-hero__text">
          <p className="label">01 — Hello</p>
          <h2 id="intro-title" className="statement">
            <span className="statement__muted">Where ideas gain momentum.</span> Bringing together people, strategy,
            and execution to turn ambitious goals into real outcomes.<sup aria-hidden="true">®</sup>
          </h2>
          <ArrowLink href="/about" className="about-hero__link">
            More about me
          </ArrowLink>
        </div>
      </section>

      {/* 3 — Experience */}
      <section id="experience" className="paper xp-section" aria-labelledby="xp-title">
        <div className="wrap">
          <div className="section-head section-head--split">
            <div>
              <p className="label">02 — Experience</p>
              <h2 id="xp-title" className="display-l">
                Where I&rsquo;ve <em>worked.</em>
              </h2>
            </div>
            <ArrowLink href="/experience">Full experience</ArrowLink>
          </div>
          <ExperienceList />
        </div>
      </section>

      {/* 4 — Selected projects */}
      <section className="showcase showcase--arc" aria-labelledby="projects-title">
        <div className="wrap">
          <div className="section-head section-head--split">
            <div>
              <p className="label">03 — Selected work</p>
              <h2 id="projects-title" className="display-l">
                Things I&rsquo;ve <em>built.</em>
              </h2>
            </div>
            <ArrowLink href="/projects">All projects, in detail</ArrowLink>
          </div>
        </div>
        <ProjectsArc />
      </section>

      {/* 5 — Events & initiatives */}
      <section className="glass-section" aria-labelledby="events-title">
        <div className="wrap">
          <div className="section-head section-head--split">
            <div>
              <p className="label">04 — Events &amp; initiatives</p>
              <h2 id="events-title" className="display-l">
                People, places, <em>things brought together.</em>
              </h2>
            </div>
            <ArrowLink href="/events">The full journal</ArrowLink>
          </div>
        </div>
        <EventsCarousel events={events.slice(0, 6)} />
      </section>

      {/* 6 — Testimonials preview */}
      <section className="words" aria-labelledby="words-title">
        <div className="wrap">
          <div className="section-head section-head--split">
            <div>
              <p className="label">05 — In other words</p>
              <h2 id="words-title" className="display-l">
                From people I&rsquo;ve <em>worked with.</em>
              </h2>
            </div>
            <ArrowLink href="/testimonials">Testimonials</ArrowLink>
          </div>
          <TestimonialCarousel />
        </div>
      </section>

      <Closing />
    </>
  );
}
