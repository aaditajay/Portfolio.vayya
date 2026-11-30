import { organisations, roles, type Role } from "@/content/experience";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
/** "Feb 2026" -> sortable number; unknown dates sort last. */
const when = (d: string | null) => {
  if (!d) return 0;
  const [m, y] = d.split(" ");
  return Number(y) * 12 + MONTHS.indexOf(m);
};

const ROLE_ORDER = [
  "Project Management Intern",
  "District Lead",
  "Chairman",
  "Campus Lead",
  "Python Development Intern",
  "Strategic Lead",
  "Digital Marketing Intern",
  "Campus Co-Lead",
  "Membership Development Coordinator",
];

type Row = Role & { org: string };

/** Designation-first list of every role in the curated order. */
export default function ExperienceList() {
  const rows: Row[] = organisations.flatMap((o) => (roles[o.id] ?? []).map((r) => ({ ...r, org: o.name })));
  rows.sort((a, b) => {
    const ia = ROLE_ORDER.indexOf(a.title);
    const ib = ROLE_ORDER.indexOf(b.title);
    if (ia !== -1 || ib !== -1) {
      if (ia === -1) return 1;
      if (ib === -1) return -1;
      return ia - ib;
    }
    if (a.status !== b.status) return a.status === "current" ? -1 : 1;
    return when(b.start) - when(a.start);
  });

  return (
    <ol className="xp">
      {rows.map((r) => (
        <li key={r.title + r.org} className={`xp__row ${r.status === "current" ? "is-current" : ""}`}>
          <div className="xp__role">
            <h3 className="xp__title">{r.title}</h3>
            <p className="xp__org">
              {r.org}
              {r.unit ? ` · ${r.unit}` : ""}
            </p>
          </div>
          <p className="xp__dates">
            {r.start ?? "—"} – {r.end ?? (r.status === "current" ? "Present" : "—")}
          </p>
          <span className="xp__status">{r.status === "current" ? "Current" : "Past"}</span>
        </li>
      ))}
    </ol>
  );
}
