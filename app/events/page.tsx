import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Closing from "@/components/Closing";
import RichLine from "@/components/RichLine";
import { EventEntry } from "@/components/Entries";
import { defaultPages } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

export async function generateMetadata(): Promise<Metadata> {
  const { pages } = await getSiteContent();
  const p = pages?.events ?? defaultPages.events;
  return { title: p.seoTitle, description: p.seoDescription };
}

export default async function Events() {
  const { events, moreInitiatives, pages } = await getSiteContent();
  const p = pages?.events ?? defaultPages.events;
  const ex = (p.extra ?? {}) as Record<string, unknown>;
  const str = (k: string, fb = "") => (typeof ex[k] === "string" ? (ex[k] as string) : fb);

  return (
    <>
      <PageHeader
        tone="dark"
        eyebrow={p.eyebrow}
        title={<RichLine text={p.title} />}
        lede={p.lede}
      />

      <section className="showcase showcase--dark showcase--page" aria-label="Events">
        <div className="wrap">
          {events.map((e, i) => (
            <div key={e.slug}>
              {e.group && e.group !== events[i - 1]?.group && (
                <p className="divider-type" aria-hidden="true">
                  {e.group}
                </p>
              )}
              <EventEntry event={e} index={i} />
            </div>
          ))}
        </div>
      </section>

      <section className="experiments experiments--paper" aria-labelledby="more-title">
        <div className="wrap">
          <p className="label">{str("moreEyebrow", "Also on the record")}</p>
          <h2 id="more-title" className="display-l">
            <RichLine text={str("moreTitle", "More campus *programmes.*")} />
          </h2>
          <ul className="more-list">
            {moreInitiatives.map((m) => (
              <li key={m.name}>
                <div>
                  <span className="more-list__name">{m.name}</span>
                  <p className="more-list__summary">{m.summary}</p>
                </div>
                <span className="more-list__meta">
                  {m.role} · {m.date}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Closing line={p.closingLine ? <RichLine text={p.closingLine} /> : undefined} />
    </>
  );
}
