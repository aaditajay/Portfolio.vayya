import { getSiteContent } from "@/lib/cms/get-content";
import Reveal from "./Reveal";
import FooterHeadline from "./FooterHeadline";

export default async function Footer() {
  const { site, pages } = await getSiteContent();
  const pageClosingLines: Record<string, string | null> = {};
  if (pages) {
    for (const [slug, entry] of Object.entries(pages)) {
      pageClosingLines[slug] = entry.closingLine ?? null;
    }
  }

  const eyebrow = site.closingEyebrow || "Contact";
  const defaultLine = site.closingLine || "Got something that needs *doing?*";
  const ask = site.closingAsk || "Projects, programmes, or teams that need clear direction. Let's talk.";

  return (
    <footer className="footer closing">
      <div className="wrap">
        <p className="label label--light">{eyebrow}</p>
        <h2 className="closing__title">
          <FooterHeadline pageClosingLines={pageClosingLines} defaultLine={defaultLine} />
        </h2>
        <Reveal className="closing__row" delay={120}>
          <p className="closing__ask">{ask}</p>
          <a className="closing__email" href={`mailto:${site.email}`}>
            {site.email}
            <span aria-hidden="true"> ↗</span>
          </a>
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
      </div>
      <div className="footer__base wrap">
        <span>{site.footerCopyright || `© 2026 ${site.name}`}</span>
        <span>{site.location}</span>
      </div>
    </footer>
  );
}
