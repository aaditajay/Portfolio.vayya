// Applies supabase/migrations/*.sql in order (once each) and grants admin to CMS_ADMIN_EMAIL.
// Usage: node scripts/cms/migrate.mjs
import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { need, redact } from "./env.mjs";
const { SUPABASE_DB_URL, CMS_ADMIN_EMAIL } = need("SUPABASE_DB_URL", "CMS_ADMIN_EMAIL");
const c = new pg.Client({ connectionString: SUPABASE_DB_URL, ssl: { rejectUnauthorized: false } });
try {
  await c.connect();
  await c.query("create schema if not exists cms_meta; create table if not exists cms_meta.migrations (name text primary key, applied_at timestamptz default now())");
  const dir = "supabase/migrations";
  for (const f of fs.readdirSync(dir).filter((f) => f.endsWith(".sql")).sort()) {
    const done = await c.query("select 1 from cms_meta.migrations where name=$1", [f]);
    if (done.rowCount) { console.log("skip ", f); continue; }
    await c.query("begin");
    await c.query(fs.readFileSync(path.join(dir, f), "utf8"));
    await c.query("insert into cms_meta.migrations(name) values ($1)", [f]);
    await c.query("commit");
    console.log("apply", f);
  }
  const r = await c.query("insert into public.admins(user_id) select id from auth.users where lower(email)=lower($1) on conflict do nothing returning user_id", [CMS_ADMIN_EMAIL]);
  const n = await c.query("select count(*)::int n from public.admins");
  console.log(r.rowCount ? "admin granted to CMS_ADMIN_EMAIL" : "admin already present", `(admins: ${n.rows[0].n})`);
  if (!n.rows[0].n) { console.error("No admin user found for CMS_ADMIN_EMAIL — create it in Supabase Auth first."); process.exitCode = 1; }
} catch (e) {
  await c.query("rollback").catch(() => {});
  console.error("Migration failed:", redact(e.message)); process.exitCode = 1;
} finally { await c.end().catch(() => {}); }
