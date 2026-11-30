import type { Metadata } from "next";
import PageHeader from "@/components/PageHeader";
import Closing from "@/components/Closing";
import { EventEntry } from "@/components/Entries";
import { events, moreInitiatives } from "@/content/events";

export const metadata: Metadata = {
  title: "Events & Initiatives",
  description:
    "Events, programmes and partnerships Aadit Ajay has coordinated or contributed to — including Elevate 2026, Amuse 2026, Beyond:80 and the Inside Series.",
};

export default function Events() {
  return (
    <>
      <PageHeader
        tone="dark"
        eyebrow="Events & initiatives"
        title={
          <>
            People, places, and <em>things brought together.</em>
          </>
        }
        lede="A journal of programmes, partnerships and gatherings — with my actual role in each, not just the organisation's."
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
          <p className="label">Also on the record</p>
          <h2 id="more-title" className="display-l">
            More campus <em>programmes.</em>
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

      <Closing line={<>Planning something that needs <em>people in a room?</em></>} />
    </>
  );
}
