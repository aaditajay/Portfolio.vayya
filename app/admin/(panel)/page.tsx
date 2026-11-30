import type { Metadata } from "next";
import Link from "next/link";
import { isDeepStrictEqual } from "node:util";
import { requireAdmin } from "@/lib/supabase/server";
import { cmsSource } from "@/lib/cms/get-content";
import { PublishForm, RestoreButton } from "../PublishControls";
import { AdminPageHeader, StatTile, StatusPill } from "@/components/admin/ui";

export const metadata: Metadata = { title: "Overview" };

const TABLES = [
  ["projects", "Projects", "/admin/projects"],
  ["events", "Events", "/admin/events"],
  ["organisations", "Organisations", "/admin/experience"],
  ["roles", "Roles", "/admin/experience"],
  ["testimonials", "Testimonials", "/admin/testimonials"],
  ["initiatives", "Campus programmes", "/admin/testimonials"],
  ["outcomes", "Outcomes", "/admin/experience"],
  ["education", "Education", "/admin/profile"],
  ["skill_groups", "Skill groups", "/admin/profile"],
  ["certifications", "Certifications", "/admin/profile"],
] as const;

export default async function AdminHome() {
  const { sb } = await requireAdmin();

  const [releases, draft, revisions, mediaCount, ...counts] = await Promise.all([
    sb.from("releases").select("version, is_live, note, published_at").order("version", { ascending: false }).limit(10),
    sb.rpc("build_snapshot"),
    sb.from("content_revisions").select("id, table_name, op, at").order("id", { ascending: false }).limit(8),
    sb.from("media").select("*", { count: "exact", head: true }),
    ...TABLES.map(([t]) =>
      Promise.all([
        sb.from(t).select("*", { count: "exact", head: true }),
        sb.from(t).select("*", { count: "exact", head: true }).eq("is_visible", false),
        sb.from(t).select("*", { count: "exact", head: true }).eq("needs_review", true),
      ]),
    ),
  ]);

  const live = releases.data?.find((r) => r.is_live);
  const liveSnap = live ? (await sb.from("releases").select("snapshot").eq("version", live.version).single()).data?.snapshot : null;
  const unpublished = draft.data && liveSnap ? !isDeepStrictEqual(draft.data, liveSnap) : !!draft.data;
  const error = releases.error?.message || draft.error?.message;

  const totals = counts.reduce(
    (acc, group) => {
      const [all, hidden, review] = group as Array<{ count: number | null }>;
      acc.total += all.count ?? 0;
      acc.hidden += hidden.count ?? 0;
      acc.review += review.count ?? 0;
      return acc;
    },
    { total: 0, hidden: 0, review: 0 },
  );

  return (
    <>
      <AdminPageHeader
        eyebrow="Overview"
        title="Portfolio CMS"
        description={`Editorial control room for aaditajay.vercel.app · Public source is ${cmsSource()}.`}
        actions={
          <StatusPill tone={unpublished ? "warn" : "sage"}>
            {unpublished ? "Unpublished changes" : "Up to date"}
          </StatusPill>
        }
      />

      {error && <p className="adm-error">Couldn&rsquo;t load CMS data: {error}</p>}

      <section className="adm-grid-4" aria-label="Key metrics">
        <StatTile
          label="Live release"
          value={live ? `v${live.version}` : "None"}
          hint={live ? new Date(live.published_at).toLocaleDateString("en-IN", { dateStyle: "medium" }) : "Publish to go live"}
        />
        <StatTile
          label="Total entries"
          value={totals.total}
          hint={`${totals.total - totals.hidden} visible · ${totals.hidden} hidden`}
        />
        <StatTile
          label="Needs review"
          value={totals.review}
          hint="Placeholder / draft items"
        />
        <StatTile
          label="Media library"
          value={mediaCount.count ?? 0}
          hint="Files in Storage index"
        />
      </section>

      <section className="adm-card adm-card--accent" aria-labelledby="pub-head">
        <div className="adm-row adm-row--between">
          <div>
            <h2 id="pub-head">Live release {live ? `v${live.version}` : "— none yet"}</h2>
            <p className="adm-muted">
              {live
                ? `Published ${new Date(live.published_at).toLocaleString("en-IN")}${live.note ? ` · ${live.note}` : ""}`
                : "Nothing is published yet."}
            </p>
          </div>
          <span className={`adm-pill ${unpublished ? "adm-pill--warn" : ""}`}>
            {unpublished ? "Unpublished changes" : "Up to date"}
          </span>
        </div>
        <PublishForm />
      </section>

      <section className="adm-card" aria-labelledby="quick-head">
        <div className="adm-row adm-row--between">
          <h2 id="quick-head">Quick access</h2>
          <span className="adm-muted adm-mono" style={{ fontSize: "0.72rem" }}>
            Phases 2–5 roll out editors per section
          </span>
        </div>
        <div className="adm-quick-grid">
          <Link href="/admin/projects" className="adm-quick">
            <span className="adm-quick__title">Projects &amp; Concepts</span>
            <span className="adm-quick__meta">Edit work, stack tags, links →</span>
          </Link>
          <Link href="/admin/events" className="adm-quick">
            <span className="adm-quick__title">Events &amp; Initiatives</span>
            <span className="adm-quick__meta">Edit dates, roles, summaries →</span>
          </Link>
          <Link href="/admin/experience" className="adm-quick">
            <span className="adm-quick__title">Experience &amp; Dossier</span>
            <span className="adm-quick__meta">Organisations, roles, outcomes →</span>
          </Link>
          <Link href="/admin/media" className="adm-quick">
            <span className="adm-quick__title">Media Library</span>
            <span className="adm-quick__meta">Upload &amp; reuse images →</span>
          </Link>
        </div>
      </section>

      <div className="adm-grid-2">
        <section className="adm-card" aria-labelledby="collections-head">
          <h2 id="collections-head">Content inventory</h2>
          <table className="adm-table">
            <thead>
              <tr>
                <th>Collection</th>
                <th>Total</th>
                <th>Hidden</th>
                <th>Review</th>
              </tr>
            </thead>
            <tbody>
              {TABLES.map(([, label, href], i) => {
                const [all, hidden, review] = counts[i] as Array<{ count: number | null }>;
                return (
                  <tr key={label}>
                    <td>
                      <Link href={href} className="adm-link">
                        {label}
                      </Link>
                    </td>
                    <td className="adm-mono">{all.count ?? "—"}</td>
                    <td className="adm-mono">{hidden.count ?? "—"}</td>
                    <td className="adm-mono">{review.count ?? "—"}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>

        <section className="adm-card" aria-labelledby="recent-head">
          <h2 id="recent-head">Recent draft activity</h2>
          {revisions.data && revisions.data.length > 0 ? (
            <ul className="adm-list">
              {revisions.data.map((rev) => (
                <li key={rev.id}>
                  <span>
                    <strong className="adm-mono" style={{ fontSize: "0.78rem" }}>{rev.table_name}</strong>{" "}
                    <span className="adm-muted">· {rev.op}</span>
                  </span>
                  <span className="adm-muted adm-mono" style={{ fontSize: "0.74rem" }}>
                    {new Date(rev.at).toLocaleString("en-IN", { dateStyle: "short", timeStyle: "short" })}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="adm-muted">No recorded draft edits yet.</p>
          )}
        </section>
      </div>

      <section className="adm-card" aria-labelledby="history-head">
        <div className="adm-row adm-row--between">
          <h2 id="history-head">Release history</h2>
          <Link href="/admin/publishing" className="adm-link">
            Preview &amp; publishing →
          </Link>
        </div>
        <ul className="adm-list">
          {(releases.data ?? []).map((r) => (
            <li key={r.version}>
              <span>
                <strong>v{r.version}</strong> · {new Date(r.published_at).toLocaleString("en-IN")}
                {r.note ? ` · ${r.note}` : ""}
              </span>
              {r.is_live ? <span className="adm-pill">Live</span> : <RestoreButton version={r.version} />}
            </li>
          ))}
        </ul>
      </section>
    </>
  );
}
