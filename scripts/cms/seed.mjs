// One-off import: content/*.ts → Supabase draft tables → release v1, then verifies
// that v1 equals the file content exactly (testimonials excepted: imported hidden).
// Usage: node --import ./scripts/cms/register-ts.mjs scripts/cms/seed.mjs [--force]
//   --force  wipes the CMS draft tables first (releases/history are kept).
import pg from "pg";
import { isDeepStrictEqual } from "node:util";
import { need, redact } from "./env.mjs";
const { filesContent } = await import("../../lib/cms/files-source.ts");

const { SUPABASE_DB_URL, CMS_ADMIN_EMAIL } = need("SUPABASE_DB_URL", "CMS_ADMIN_EMAIL");
const FORCE = process.argv.includes("--force");
const C = filesContent;
const review = (...vals) => vals.some((v) => typeof v === "string" && /placeholder/i.test(v));
const c = new pg.Client({ connectionString: SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });

async function ins(table, rows) {
  for (const [i, row] of rows.entries()) {
    const cols = Object.keys(row);
    const vals = cols.map((k) => (row[k] !== null && typeof row[k] === "object" && !Array.isArray(row[k]) ? JSON.stringify(row[k]) : Array.isArray(row[k]) && row[k].length && typeof row[k][0] === "object" ? JSON.stringify(row[k]) : row[k]));
    const sql = `insert into public.${table} (${cols.join(",")}, sort_order) values (${cols.map((_, j) => "$" + (j + 1)).join(",")}, $${cols.length + 1}) returning id`;
    row.__id = (await c.query(sql, [...vals, i])).rows[0].id;
  }
  return rows;
}

try {
  await c.connect();
  const admin = (await c.query("select a.user_id from public.admins a join auth.users u on u.id=a.user_id where lower(u.email)=lower($1)", [CMS_ADMIN_EMAIL])).rows[0];
  if (!admin) throw new Error("CMS_ADMIN_EMAIL is not in public.admins — run migrate.mjs first");
  const existing = (await c.query("select count(*)::int n from public.site_settings")).rows[0].n;
  if (existing && !FORCE) { console.log("Content already imported (site_settings exists). Use --force to re-import."); process.exit(0); }

  await c.query("begin");
  // Act as the admin user so RLS, updated_by and the audit trail behave exactly as in the dashboard.
  await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: admin.user_id, role: "authenticated" })]);
  await c.query("set local role authenticated");
  if (FORCE) for (const t of ["roles", "organisations", "site_settings", "social_links", "nav_items", "education", "skill_groups", "certifications", "outcomes", "projects", "experiments", "events", "initiatives", "testimonials", "testimonial_slots"]) await c.query(`delete from public.${t}`);

  const s = C.site;
  await ins("site_settings", [{ name: s.name, url: s.url, email: s.email, location: s.location, roles: s.roles, tagline: s.tagline, description: s.description, resume_url: s.resumeUrl, portrait_url: s.portraitUrl, placeholder_url: C.placeholder }]);
  await ins("social_links", s.socials.map((x) => ({ label: x.label, href: x.href, handle: x.handle })));
  await ins("nav_items", C.nav.map((x) => ({ href: x.href, label: x.label })));
  await ins("education", C.education.map((x) => ({ institution: x.institution, degree: x.degree, detail: x.detail, years: x.years })));
  await ins("skill_groups", C.skills.map((x) => ({ group_name: x.group, items: x.items })));
  await ins("certifications", C.certifications.map((x) => ({ name: x.name, issuer: x.by })));
  const orgs = await ins("organisations", C.organisations.map((o) => ({ slug: o.id, ref: o.ref, name: o.name, short: o.short, category: o.category, since: o.since, until: o.until ?? null, status: o.status, description: o.description, involvement: o.involvement, initiatives: o.initiatives ?? null, annotation: o.annotation ?? null })));
  for (const o of orgs) {
    const rs = C.roles[o.slug] ?? [];
    await ins("roles", rs.map((r) => ({ organisation_id: o.__id, title: r.title, unit: r.unit ?? null, location: r.location ?? null, start_label: r.start, end_label: r.end, status: r.status, note: r.note ?? null, points: r.points ?? null })));
  }
  await ins("outcomes", C.outcomes.map((x) => ({ figure: x.figure, label: x.label, context: x.context })));
  await ins("projects", C.projects.map((p) => ({ slug: p.slug, number: p.number, name: p.name, kicker: p.kicker, category: p.category, intro: p.intro, problem: p.problem, what: p.what, contribution: p.contribution, stack: p.stack, highlights: p.highlights ?? null, image: p.image, github: p.github, live: p.live, pending: p.pending ?? null, featured: !!p.featured, needs_review: review(p.contribution, p.github, p.live) })));
  await ins("experiments", C.experiments.map((x) => ({ slug: x.slug, image: x.image, name: x.name, note: x.note, stack: x.stack, status: x.status })));
  await ins("events", C.events.map((e) => ({ slug: e.slug, group_label: e.group ?? null, title: e.title, subtitle: e.subtitle ?? null, date_label: e.date, location: e.location, organisation: e.organisation, role: e.role, about: e.about, contribution: e.contribution, facts: e.facts ?? null, image: e.image, featured: !!e.featured, needs_review: review(e.date, e.location, e.role, e.contribution) })));
  await ins("initiatives", C.moreInitiatives.map((m) => ({ name: m.name, role: m.role, date_label: m.date, summary: m.summary, needs_review: review(m.role) })));
  // Testimonials: preserved but HIDDEN until real quotes exist (decision 6).
  await ins("testimonials", C.testimonials.map((t) => ({ quote: t.quote, name: t.name, designation: t.designation, organisation: t.organisation, context: t.context, photo: t.photo ?? null, is_visible: false, needs_review: true })));
  await ins("testimonial_slots", C.testimonialSlots.map((label) => ({ label })));

  const v = (await c.query("select public.publish_site('Initial import from content files') v")).rows[0].v;
  await c.query("commit");
  console.log(`Imported content and published release v${v}.`);

  // Verify: live snapshot ≡ file content (with testimonials hidden).
  const snap = (await c.query("select snapshot from public.releases where version=$1", [v])).rows[0].snapshot;
  const expected = JSON.parse(JSON.stringify({ ...C, testimonials: [] }));
  const diffs = [];
  for (const k of Object.keys(expected)) if (!isDeepStrictEqual(snap[k], expected[k])) diffs.push(k);
  for (const k of Object.keys(snap)) if (!(k in expected)) diffs.push("extra:" + k);
  if (diffs.length) {
    console.error("MISMATCH in:", diffs.join(", "));
    for (const k of diffs.slice(0, 3)) console.error(k, "\n expected:", JSON.stringify(expected[k])?.slice(0, 600), "\n got:     ", JSON.stringify(snap[k])?.slice(0, 600));
    process.exitCode = 1;
  } else console.log("Verified: release matches content files exactly (all", Object.keys(expected).length, "sections; testimonials hidden as decided).");
  const counts = (await c.query("select (select count(*) from public.testimonials)::int t, (select count(*) from public.content_revisions)::int a")).rows[0];
  console.log(`Testimonials preserved in drafts: ${counts.t} (hidden). Audit entries: ${counts.a}.`);
} catch (e) {
  await c.query("rollback").catch(() => {});
  console.error("Seed failed:", redact(e.message)); process.exitCode = 1;
} finally { await c.end().catch(() => {}); }
