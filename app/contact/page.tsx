import type { Metadata } from "next";
import Reveal from "@/components/Reveal";
import CopyEmail from "@/components/CopyEmail";
import { site } from "@/content/site";

export const metadata: Metadata = {
  title: "Contact",
  description: "Get in touch with Aadit Ajay about a project, an opportunity, a collaboration or a conversation.",
};

export default function Contact() {
  return (
    <section className="contact" aria-labelledby="contact-title">
      <div className="grain" aria-hidden="true" />
      <div className="wrap">
        <p className="label label--light">Contact</p>
        <Reveal>
          <h1 id="contact-title" className="contact__title">
            Have something <em>in mind?</em>
          </h1>
        </Reveal>
        <Reveal className="contact__grid" delay={120}>
          <p className="contact__lede">
            Whether it&rsquo;s a project, an opportunity, a collaboration, or just an interesting conversation,
            I&rsquo;d be happy to connect.
          </p>
          <div className="contact__mail">
            <a href={`mailto:${site.email}`} className="contact__email">
              {site.email}
            </a>
            <CopyEmail email={site.email} />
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
        <p className="contact__where">Based in {site.location}. I usually reply within a few days.</p>
      </div>
    </section>
  );
}
