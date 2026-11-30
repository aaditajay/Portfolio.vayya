import { site } from "@/content/site";
import Reveal from "./Reveal";

export default function Closing({
  line = (
    <>
      Good things happen when the right people <em>get together.</em>
    </>
  ),
}: {
  line?: React.ReactNode;
}) {
  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <p className="label label--light">Last page</p>
        <h2 id="closing-title" className="closing__title">
          {line}
        </h2>
        <Reveal className="closing__row" delay={150}>
          <p className="closing__ask">Have an idea? Let&rsquo;s make something happen.</p>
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
    </section>
  );
}
