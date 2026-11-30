import Link from "next/link";
import { nav, site } from "@/content/site";

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid wrap">
        <div>
          <p className="footer__name">Aadit Ajay</p>
          <p className="footer__line">{site.tagline}</p>
        </div>
        <nav aria-label="Footer">
          <ul className="footer__list">
            {nav.map((n) => (
              <li key={n.href}>
                <Link href={n.href}>{n.label}</Link>
              </li>
            ))}
            <li>
              <Link href="/testimonials">Testimonials</Link>
            </li>
          </ul>
        </nav>
        <ul className="footer__list">
          <li>
            <a href={`mailto:${site.email}`}>Email</a>
          </li>
          {site.socials.slice(0, 2).map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer">
                {s.label} ↗
              </a>
            </li>
          ))}
        </ul>
      </div>
      <div className="footer__base wrap">
        <span>© 2026 Aadit Ajay</span>
        <span>{site.location}</span>
      </div>
    </footer>
  );
}
