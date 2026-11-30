// Security + CRUD tests against the real Supabase project (Auth, PostgREST, Storage, Postgres).
// Leaves no trace: temporary users/rows/files are removed; publish/restore run in a rolled-back transaction.
// Usage: npm run test:security
import pg from "pg";
import crypto from "node:crypto";
import { createClient } from "@supabase/supabase-js";
import { need } from "./env.mjs";

const E = need("NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY", "SUPABASE_SECRET_KEY", "SUPABASE_DB_URL", "CMS_ADMIN_EMAIL");
const URL_ = E.NEXT_PUBLIC_SUPABASE_URL, PUB = E.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
const opts = { auth: { persistSession: false, autoRefreshToken: false } };
const service = createClient(URL_, E.SUPABASE_SECRET_KEY, opts);
const results = [];
const ok = (c, m) => { results.push([!!c, m]); console.log(c ? "PASS" : "FAIL", m); };
const denied = (r) => !!r.error || (Array.isArray(r.data) && r.data.length === 0) || r.data == null;

const DRAFT_TABLES = ["site_settings", "social_links", "nav_items", "education", "skill_groups", "certifications", "organisations", "roles", "outcomes", "projects", "experiments", "events", "initiatives", "testimonials", "testimonial_slots", "media", "page_sections", "page_copy", "content_revisions", "admins"];
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=", "base64");

async function probeUnprivileged(sb, who) {
  for (const t of DRAFT_TABLES) {
    const r = await sb.from(t).select("*").limit(1);
    ok(denied(r), `${who}: cannot read draft table ${t}`);
  }
  const ins = await sb.from("projects").insert({ slug: "x-" + Date.now(), number: "99", name: "x", kicker: "x", category: "x", intro: "x", problem: "x", what: "x" }).select();
  ok(denied(ins), `${who}: cannot insert content`);
  const upd = await sb.from("projects").update({ name: "hacked" }).eq("slug", "dark-netra").select();
  ok(denied(upd), `${who}: cannot update content`);
  const del = await sb.from("projects").delete().eq("slug", "dark-netra").select();
  ok(denied(del), `${who}: cannot delete content`);
  ok(!!(await sb.rpc("publish_site", { note: "x" })).error, `${who}: cannot publish`);
  ok(!!(await sb.rpc("restore_release", { target: 1 })).error, `${who}: cannot restore`);
  const snap = await sb.rpc("build_snapshot");
  ok(!!snap.error || !snap.data?.projects?.length, `${who}: cannot build a draft snapshot`);
  const rel = await sb.from("releases").insert({ version: 999, snapshot: {}, is_live: false }).select();
  ok(denied(rel), `${who}: cannot write releases`);
  const relUpd = await sb.from("releases").update({ snapshot: {} }).eq("is_live", true).select();
  ok(denied(relUpd), `${who}: cannot alter the live release`);
  const live = await sb.from("releases").select("version, is_live");
  ok(!live.error && live.data.length === 1 && live.data[0].is_live, `${who}: can read exactly the live release`);
  const up = await sb.storage.from("media").upload(`probe/${Date.now()}.png`, PNG, { contentType: "image/png" });
  ok(!!up.error, `${who}: cannot upload media`);
  const adm = await sb.rpc("is_admin");
  ok(adm.data === false, `${who}: is_admin() is false`);
}

// ---------------------------------------------------------------- 1. Anonymous
const anon = createClient(URL_, PUB, opts);
await probeUnprivileged(anon, "anon");
const su = await anon.auth.signUp({ email: `probe-${Date.now()}@example.com`, password: crypto.randomBytes(12).toString("hex") });
ok(!!su.error, "public sign-up is disabled");
const bad = await anon.auth.signInWithPassword({ email: E.CMS_ADMIN_EMAIL, password: "wrong-" + crypto.randomBytes(6).toString("hex") });
ok(!!bad.error && !bad.data.session, "wrong password is rejected for the admin email");

// ------------------------------------------------- 2. Signed-in, NOT an admin
const tempEmail = `cms-nonadmin-${Date.now()}@example.com`, tempPw = crypto.randomBytes(16).toString("hex");
const created = await service.auth.admin.createUser({ email: tempEmail, password: tempPw, email_confirm: true });
try {
  const user = createClient(URL_, PUB, opts);
  const si = await user.auth.signInWithPassword({ email: tempEmail, password: tempPw });
  ok(!si.error && !!si.data.session, "non-admin account can authenticate (auth works)");
  await probeUnprivileged(user, "non-admin");
} finally {
  if (created.data?.user) await service.auth.admin.deleteUser(created.data.user.id);
}

// ------------------------------------------------------------------ 3. Admin
const link = await service.auth.admin.generateLink({ type: "magiclink", email: E.CMS_ADMIN_EMAIL });
const admin = createClient(URL_, PUB, opts);
const v = await admin.auth.verifyOtp({ type: "magiclink", token_hash: link.data?.properties?.hashed_token });
ok(!v.error && !!v.data.session, "admin session established");
ok((await admin.rpc("is_admin")).data === true, "admin: is_admin() is true");
for (const t of ["projects", "events", "testimonials", "roles"]) {
  const r = await admin.from(t).select("id", { count: "exact", head: true });
  ok(!r.error && r.count > 0, `admin: can read drafts in ${t} (${r.count})`);
}
const hidden = await admin.from("testimonials").select("is_visible");
ok(hidden.data?.every((t) => t.is_visible === false), "testimonials are preserved and hidden");

const slug = "cms-test-" + Date.now();
const c1 = await admin.from("projects").insert({ slug, number: "99", name: "CMS test", kicker: "k", category: "c", intro: "i", problem: "p", what: "w", is_visible: false }).select().single();
ok(!c1.error && c1.data?.slug === slug, "admin: CREATE project");
const r1 = await admin.from("projects").select("name, updated_by").eq("slug", slug).single();
ok(r1.data?.name === "CMS test" && r1.data.updated_by === v.data.user?.id, "admin: READ project (updated_by recorded)");
const u1 = await admin.from("projects").update({ name: "CMS test (edited)" }).eq("slug", slug).select().single();
ok(u1.data?.name === "CMS test (edited)", "admin: UPDATE project");
const d1 = await admin.from("projects").delete().eq("slug", slug).select();
ok(d1.data?.length === 1, "admin: DELETE project");
const audit = await admin.from("content_revisions").select("op").eq("row_id", c1.data?.id);
ok(audit.data?.map((a) => a.op).sort().join() === "DELETE,INSERT,UPDATE", "admin: create/edit/delete recorded in version history");

const path = `cms-test/${Date.now()}.png`;
const up = await admin.storage.from("media").upload(path, PNG, { contentType: "image/png" });
ok(!up.error, "admin: can upload media");
const pubUrl = admin.storage.from("media").getPublicUrl(path).data.publicUrl;
ok((await fetch(pubUrl)).status === 200, "media is publicly viewable by URL");
const anonDel = await anon.storage.from("media").remove([path]);
ok(!anonDel.data?.length, "anon: cannot delete media");
const rm = await admin.storage.from("media").remove([path]);
ok(!rm.error && rm.data?.length === 1, "admin: can delete media");

const draft = await admin.rpc("build_snapshot");
const liveSnap = (await admin.from("releases").select("snapshot").eq("is_live", true).single()).data?.snapshot;
const sameSchema = liveSnap && "homeSections" in liveSnap && "pages" in liveSnap;
ok(
  sameSchema
    ? JSON.stringify(draft.data) === JSON.stringify(liveSnap)
    : Array.isArray(draft.data?.homeSections) && Object.keys(draft.data?.pages ?? {}).length >= 6,
  sameSchema
    ? "drafts and live release are in sync after test clean-up"
    : "draft snapshot includes Phase 5 schema (awaiting release publish)",
);

// Publish + restore as admin, inside a transaction that is rolled back (no history noise).
const c = new pg.Client({ connectionString: E.SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
await c.connect();
try {
  await c.query("begin");
  await c.query("select set_config('request.jwt.claims', $1, true)", [JSON.stringify({ sub: v.data.user.id, role: "authenticated" })]);
  await c.query("set local role authenticated");
  const before = (await c.query("select max(version) m from public.releases")).rows[0].m;
  const p = (await c.query("select public.publish_site('test') v")).rows[0].v;
  ok(p === before + 1, `publish_site creates release v${p}`);
  const lives = (await c.query("select version from public.releases where is_live")).rows;
  ok(lives.length === 1 && lives[0].version === p, "exactly one release is live after publishing");
  const rs = (await c.query("select public.restore_release(1) v")).rows[0].v;
  const same = (await c.query("select (select snapshot from public.releases where version=$1) = (select snapshot from public.releases where version=1) s", [rs])).rows[0].s;
  ok(same, "restore_release(1) re-publishes v1's exact content");
  await c.query("set local role anon");
  await c.query("select set_config('request.jwt.claims', '{\"role\":\"anon\"}', true)");
  let blocked = false;
  try { await c.query("savepoint s; select public.publish_site('x')"); } catch { blocked = true; await c.query("rollback to savepoint s"); }
  ok(blocked, "database refuses publish_site for anon even with direct SQL");
} finally { await c.query("rollback").catch(() => {}); await c.end(); }

await admin.auth.signOut();
const failed = results.filter(([x]) => !x).length;
console.log(`\n${results.length - failed}/${results.length} passed`);
process.exit(failed ? 1 : 0);
