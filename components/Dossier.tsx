"use client";

import { useEffect, useState } from "react";
import type { Organisation, Role } from "@/lib/cms/types";
import { Pending, Stamp } from "./bits";

function RoleDates({ role }: { role: Role }) {
  return (
    <>
      {role.start ?? <Pending>Start date</Pending>}
      <span aria-hidden="true"> — </span>
      <span className="sr-only"> to </span>
      {role.end ?? (role.status === "current" ? "Present" : <Pending>End date</Pending>)}
    </>
  );
}

/**
 * Index + stacked, expandable organisation records.
 * Only one record is open at a time. Overlapping roles stay grouped under
 * their organisation, each with its own dates.
 */
export default function Dossier({
  headingLevel = 3,
  organisations,
  roles,
  defaultOpen,
}: {
  headingLevel?: 2 | 3;
  organisations: Organisation[];
  roles: Record<string, Role[]>;
  defaultOpen?: string | null;
}) {
  const [openId, setOpenId] = useState<string | null>(defaultOpen === undefined ? organisations[0]?.id ?? null : defaultOpen);
  const H = `h${headingLevel}` as "h2" | "h3";

  // Open the record named in the URL hash, e.g. /experience#mulearn-sbc
  useEffect(() => {
    const fromHash = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (organisations.some((o) => o.id === id)) {
        setOpenId(id);
        requestAnimationFrame(() => document.getElementById(id)?.scrollIntoView({ block: "start" }));
      }
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    return () => window.removeEventListener("hashchange", fromHash);
  }, [organisations]);

  const jumpTo = (id: string) => {
    setOpenId(id);
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    requestAnimationFrame(() =>
      document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" })
    );
    document.getElementById(`${id}-toggle`)?.focus({ preventScroll: true });
  };

  return (
    <div className="dossier">
      <div className="dossier__index" role="navigation" aria-label="Dossier index">
        <div className="index__head" aria-hidden="true">
          <span>No.</span>
          <span>Organisation</span>
          <span className="hide-md">Category</span>
          <span className="hide-md">Roles</span>
          <span className="hide-sm">Since</span>
          <span>Status</span>
        </div>
        <ol className="index__list">
          {organisations.map((org, i) => {
            const count = roles[org.id]?.length ?? 0;
            return (
              <li key={org.id}>
                <button type="button" className="index__row" onClick={() => jumpTo(org.id)}>
                  <span className="index__num">{String(i + 1).padStart(2, "0")}</span>
                  <span className="index__name">
                    {org.name}
                    <span className="index__short">{org.short}</span>
                  </span>
                  <span className="hide-md">{org.category}</span>
                  <span className="hide-md">
                    {count} {count === 1 ? "role" : "roles"}
                  </span>
                  <span className="hide-sm">{org.since ?? <Pending />}</span>
                  <span>
                    <Stamp status={org.status} />
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      </div>

      <div className="dossier__records">
        {organisations.map((org) => {
          const isOpen = openId === org.id;
          const orgRoles = roles[org.id] ?? [];
          const sorted = [...orgRoles.filter((r) => r.status === "current"), ...orgRoles.filter((r) => r.status !== "current")];
          return (
            <article key={org.id} id={org.id} className={`record ${isOpen ? "is-open" : ""}`}>
              <H className="record__heading">
                <button
                  type="button"
                  id={`${org.id}-toggle`}
                  className="record__head"
                  aria-expanded={isOpen}
                  aria-controls={`${org.id}-body`}
                  onClick={() => setOpenId(isOpen ? null : org.id)}
                >
                  <span className="record__ref">{org.ref}</span>
                  <span className="record__name">{org.name}</span>
                  <span className="record__meta">
                    <span>{org.category}</span>
                    <span>
                      {org.since ?? <Pending>Since</Pending>} — {org.until ?? "Present"}
                    </span>
                    <span>
                      {orgRoles.length} {orgRoles.length === 1 ? "role" : "roles"}
                    </span>
                  </span>
                  <span className="record__stamp">
                    <Stamp status={org.status} />
                  </span>
                  <span className="record__toggle" aria-hidden="true" />
                </button>
              </H>

              <div id={`${org.id}-body`} className="record__body" inert={!isOpen} aria-labelledby={`${org.id}-toggle`} role="region">
                <div className="record__clip">
                  <div className="record__inner">
                    <div className="record__summary">
                      <p className="label">File summary</p>
                      <p className="record__desc">{org.description}</p>
                      <p className="label">Involvement</p>
                      <p className="record__involvement">{org.involvement}</p>
                      {org.annotation && <p className="handnote">{org.annotation}</p>}
                    </div>

                    <div className="record__detail">
                      <p className="label">Positions held</p>
                      <ul className="roles">
                        {sorted.map((role) => (
                          <li key={role.title + (role.unit ?? "")} className={`role role--${role.status}`}>
                            <div className="role__main">
                              <p className="role__title">{role.title}</p>
                              {(role.unit || role.location) && (
                                <p className="role__unit">{[role.unit, role.location].filter(Boolean).join(" · ")}</p>
                              )}
                              {role.note && <p className="role__note">{role.note}</p>}
                            </div>
                            <p className="role__dates">
                              <RoleDates role={role} />
                            </p>
                            <Stamp status={role.status} />
                            {role.points && role.points.length > 0 && (
                              <ul className="ticks role__points">
                                {role.points.map((pt) => (
                                  <li key={pt}>{pt}</li>
                                ))}
                              </ul>
                            )}
                          </li>
                        ))}
                      </ul>

                      {org.initiatives && (
                        <>
                          <p className="label">Initiatives on file</p>
                          <ul className="tags">
                            {org.initiatives.map((t) => (
                              <li key={t}>{t}</li>
                            ))}
                          </ul>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
