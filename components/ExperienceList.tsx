import type { Role } from "@/lib/cms/types";
import { defaultUiCopy } from "@/lib/cms/files-source";
import { getSiteContent } from "@/lib/cms/get-content";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Feb 2026" -> sortable number; unknown dates sort last. */
const when = (d: string | null) => {
  if (!d) return 0;
  const [m, y] = d.split(" ");
  return Number(y) * 12 + MONTHS.indexOf(m);
};

type Row = Role & { org: string };

/** Designation-first list of every role in the CMS-curated order. */
export default async function ExperienceList({ limit }: { limit?: number | null }) {
  const { organisations, roles, site } = await getSiteContent();
  const ui = { ...defaultUiCopy, ...(site.uiCopy ?? {}) };
  const order = site.roleOrder ?? [];
  const rows: Row[] = organisations.flatMap((o) => (roles[o.id] ?? []).map((r) => ({ ...r, org: o.name })));
  rows.sort((a, b) => {
    const ia = order.indexOf(a.title);
    const ib = order.indexOf(b.title);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    if (a.status !== b.status) return a.status === "current" ? -1 : 1;
    return when(b.start) - when(a.start);
  });

  const shown = typeof limit === "number" && limit > 0 ? rows.slice(0, limit) : rows;

  return (
    <ol className="xp">
      {shown.map((r) => (
        <li key={r.title + r.org} className={`xp__row ${r.status === "current" ? "is-current" : ""}`}>
          <div className="xp__role">
            <h3 className="xp__title">{r.title}</h3>
            <p className="xp__org">
              {r.org}
              {r.unit ? ` · ${r.unit}` : ""}
            </p>
          </div>
          <p className="xp__dates">
            {r.start ?? ui.xpTbd} – {r.end ?? (r.status === "current" ? ui.xpPresent : ui.xpTbd)}
          </p>
          <span className="xp__status">{r.status === "current" ? ui.xpCurrent : ui.xpPast}</span>
        </li>
      ))}
    </ol>
  );
}
