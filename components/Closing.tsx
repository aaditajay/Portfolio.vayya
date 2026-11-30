import type { ReactNode } from "react";
import { getSiteContent } from "@/lib/cms/get-content";
import Reveal from "./Reveal";
import RichLine from "./RichLine";

export default async function Closing({
  line,
  eyebrow,
  ask,
}: {
  line?: ReactNode;
  eyebrow?: string;
  ask?: string;
}) {
  const { site } = await getSiteContent();
  const resolvedLine = line ?? <RichLine text={site.closingLine || "Good things happen when the right people *get together.*"} />;
  const resolvedEyebrow = eyebrow || site.closingEyebrow || "Last page";
  const resolvedAsk = ask || site.closingAsk || "Have an idea? Let's make something happen.";

  return (
    <section className="closing" aria-labelledby="closing-title">
      <div className="wrap">
        <p className="label label--light">{resolvedEyebrow}</p>
        <h2 id="closing-title" className="closing__title">
          {resolvedLine}
        </h2>
        <Reveal className="closing__row" delay={150}>
          <p className="closing__ask">{resolvedAsk}</p>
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
